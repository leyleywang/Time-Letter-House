import { CONFIG } from './config.js';
import { encryptLetter, decryptLetter } from './encryption.js';
import { localStorageAvailable, generateLetterId } from './utils.js';

export class LetterStorage {
    constructor() {
        this.prefix = CONFIG.storage.prefix;
        this.lettersKey = this.prefix + CONFIG.storage.lettersKey;
        this.maxLetters = CONFIG.storage.maxLetters;
        this.available = localStorageAvailable();
    }

    getLetters() {
        if (!this.available) {
            console.warn('localStorage 不可用');
            return [];
        }
        
        try {
            const stored = localStorage.getItem(this.lettersKey);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('读取信件列表失败:', error);
            return [];
        }
    }

    saveLetters(letters) {
        if (!this.available) {
            console.warn('localStorage 不可用');
            return false;
        }
        
        try {
            if (letters.length > this.maxLetters) {
                letters = letters.slice(-this.maxLetters);
            }
            localStorage.setItem(this.lettersKey, JSON.stringify(letters));
            return true;
        } catch (error) {
            console.error('保存信件列表失败:', error);
            return false;
        }
    }

    async saveLetter(letterData) {
        const letterId = letterData.id || generateLetterId();
        
        const letter = {
            id: letterId,
            ...letterData,
            createdAt: letterData.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: 'pending'
        };
        
        const encrypted = await encryptLetter(letter);
        
        const letters = this.getLetters();
        
        const existingIndex = letters.findIndex(l => l.id === letterId);
        if (existingIndex >= 0) {
            letters[existingIndex] = encrypted;
        } else {
            letters.push(encrypted);
        }
        
        const saved = this.saveLetters(letters);
        
        return {
            success: saved,
            letterId: letterId,
            letter: letter
        };
    }

    async getLetter(letterId) {
        const letters = this.getLetters();
        const encrypted = letters.find(l => {
            if (l.id === letterId) return true;
            if (l.encrypted && l.data) {
                try {
                    const data = typeof l.data === 'string' ? JSON.parse(atob(l.data.encrypted)) : l.data;
                    return data.id === letterId;
                } catch {
                    return false;
                }
            }
            return false;
        });
        
        if (!encrypted) {
            return null;
        }
        
        const decrypted = await decryptLetter(encrypted);
        return decrypted || encrypted;
    }

    async updateLetter(letterId, updates) {
        const letters = this.getLetters();
        const index = letters.findIndex(l => {
            if (l.id === letterId) return true;
            if (l.encrypted && l.data) {
                try {
                    const data = typeof l.data === 'string' ? JSON.parse(atob(l.data.encrypted)) : l.data;
                    return data.id === letterId;
                } catch {
                    return false;
                }
            }
            return false;
        });
        
        if (index < 0) {
            return { success: false, error: '信件不存在' };
        }
        
        const current = await this.getLetter(letterId);
        if (!current) {
            return { success: false, error: '无法读取信件' };
        }
        
        const updated = {
            ...current,
            ...updates,
            updatedAt: new Date().toISOString()
        };
        
        const encrypted = await encryptLetter(updated);
        letters[index] = encrypted;
        
        const saved = this.saveLetters(letters);
        
        return {
            success: saved,
            letter: updated
        };
    }

    deleteLetter(letterId) {
        const letters = this.getLetters();
        const filtered = letters.filter(l => {
            if (l.id === letterId) return false;
            if (l.encrypted && l.data) {
                try {
                    const data = typeof l.data === 'string' ? JSON.parse(atob(l.data.encrypted)) : l.data;
                    return data.id !== letterId;
                } catch {
                    return true;
                }
            }
            return true;
        });
        
        return this.saveLetters(filtered);
    }

    async getAllLetters() {
        const letters = this.getLetters();
        const result = [];
        
        for (const encrypted of letters) {
            try {
                const decrypted = await decryptLetter(encrypted);
                if (decrypted) {
                    result.push(decrypted);
                } else {
                    result.push(encrypted);
                }
            } catch (error) {
                console.error('解密信件失败:', error);
                result.push(encrypted);
            }
        }
        
        return result.sort((a, b) => {
            const dateA = new Date(a.createdAt || 0);
            const dateB = new Date(b.createdAt || 0);
            return dateB - dateA;
        });
    }

    getLettersToSend() {
        const now = new Date();
        const letters = this.getLetters();
        
        return letters.filter(letter => {
            const deliveryTime = letter.deliveryTime || (letter.encrypted ? null : letter.deliveryTime);
            
            if (!deliveryTime) return false;
            
            const deliveryDate = new Date(deliveryTime);
            return deliveryDate <= now && letter.status !== 'sent';
        });
    }

    markAsSent(letterId) {
        return this.updateLetter(letterId, {
            status: 'sent',
            sentAt: new Date().toISOString()
        });
    }

    clearAll() {
        if (!this.available) {
            console.warn('localStorage 不可用');
            return false;
        }
        
        try {
            localStorage.removeItem(this.lettersKey);
            return true;
        } catch (error) {
            console.error('清除数据失败:', error);
            return false;
        }
    }

    getStorageInfo() {
        if (!this.available) {
            return { available: false };
        }
        
        const letters = this.getLetters();
        
        let totalSize = 0;
        try {
            const stored = localStorage.getItem(this.lettersKey);
            if (stored) {
                totalSize = new Blob([stored]).size;
            }
        } catch (error) {
            console.error('计算存储大小失败:', error);
        }
        
        return {
            available: true,
            letterCount: letters.length,
            maxLetters: this.maxLetters,
            totalSize: totalSize,
            totalSizeKB: (totalSize / 1024).toFixed(2)
        };
    }
}

export const letterStorage = new LetterStorage();

export default {
    LetterStorage,
    letterStorage
};
