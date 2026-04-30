import { CONFIG } from './config.js';

export class EncryptionService {
    constructor() {
        this.algorithm = CONFIG.encryption.algorithm;
        this.keySize = CONFIG.encryption.keySize;
        this.iterations = CONFIG.encryption.iterations;
    }

    async generateKeyFromPassword(password) {
        const encoder = new TextEncoder();
        const passwordKey = await crypto.subtle.importKey(
            'raw',
            encoder.encode(password),
            { name: 'PBKDF2' },
            false,
            ['deriveBits', 'deriveKey']
        );
        
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const key = await crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: this.iterations,
                hash: 'SHA-256'
            },
            passwordKey,
            { name: 'AES-GCM', length: this.keySize },
            true,
            ['encrypt', 'decrypt']
        );
        
        const exportedKey = await crypto.subtle.exportKey('raw', key);
        
        return {
            key: exportedKey,
            salt: salt
        };
    }

    async generateKey() {
        const key = await crypto.subtle.generateKey(
            { name: 'AES-GCM', length: this.keySize },
            true,
            ['encrypt', 'decrypt']
        );
        
        const exportedKey = await crypto.subtle.exportKey('raw', key);
        
        return {
            key: exportedKey
        };
    }

    async encrypt(data, keyData) {
        const key = await crypto.subtle.importKey(
            'raw',
            keyData.key,
            { name: 'AES-GCM' },
            false,
            ['encrypt']
        );
        
        const iv = crypto.getRandomValues(new Uint8Array(12));
        
        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(JSON.stringify(data));
        
        const encrypted = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv: iv },
            key,
            dataBuffer
        );
        
        return {
            encrypted: new Uint8Array(encrypted),
            iv: iv
        };
    }

    async decrypt(encryptedData, keyData) {
        const key = await crypto.subtle.importKey(
            'raw',
            keyData.key,
            { name: 'AES-GCM' },
            false,
            ['decrypt']
        );
        
        const decrypted = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: encryptedData.iv },
            key,
            encryptedData.encrypted
        );
        
        const decoder = new TextDecoder();
        const decoded = decoder.decode(decrypted);
        
        return JSON.parse(decoded);
    }

    arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    base64ToArrayBuffer(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }

    serializeEncryptedData(encryptedData, keyData) {
        return {
            encrypted: this.arrayBufferToBase64(encryptedData.encrypted),
            iv: this.arrayBufferToBase64(encryptedData.iv),
            key: keyData ? this.arrayBufferToBase64(keyData.key) : null,
            salt: keyData && keyData.salt ? this.arrayBufferToBase64(keyData.salt) : null
        };
    }

    deserializeEncryptedData(serializedData) {
        return {
            encryptedData: {
                encrypted: this.base64ToArrayBuffer(serializedData.encrypted),
                iv: this.base64ToArrayBuffer(serializedData.iv)
            },
            keyData: serializedData.key ? {
                key: this.base64ToArrayBuffer(serializedData.key),
                salt: serializedData.salt ? this.base64ToArrayBuffer(serializedData.salt) : null
            } : null
        };
    }

    async hashString(str) {
        const encoder = new TextEncoder();
        const data = encoder.encode(str);
        const hash = await crypto.subtle.digest('SHA-256', data);
        return this.arrayBufferToBase64(hash);
    }

    isWebCryptoAvailable() {
        return typeof crypto !== 'undefined' && 
               typeof crypto.subtle !== 'undefined';
    }
}

export async function encryptLetter(letterData) {
    const encryption = new EncryptionService();
    
    if (!encryption.isWebCryptoAvailable()) {
        console.warn('Web Crypto API 不可用，使用模拟加密');
        return letterData;
    }
    
    try {
        const keyData = await encryption.generateKey();
        const encryptedData = await encryption.encrypt(letterData, keyData);
        const serialized = encryption.serializeEncryptedData(encryptedData, keyData);
        
        return {
            encrypted: true,
            data: serialized,
            createdAt: new Date().toISOString()
        };
    } catch (error) {
        console.error('加密失败:', error);
        return letterData;
    }
}

export async function decryptLetter(encryptedLetter) {
    if (!encryptedLetter || !encryptedLetter.encrypted) {
        return encryptedLetter;
    }
    
    const encryption = new EncryptionService();
    
    if (!encryption.isWebCryptoAvailable()) {
        console.warn('Web Crypto API 不可用，无法解密');
        return null;
    }
    
    try {
        const deserialized = encryption.deserializeEncryptedData(encryptedLetter.data);
        const decrypted = await encryption.decrypt(
            deserialized.encryptedData,
            deserialized.keyData
        );
        
        return decrypted;
    } catch (error) {
        console.error('解密失败:', error);
        return null;
    }
}

export function generateSimpleId() {
    return 'TLH-' + Date.now().toString(36).toUpperCase() + 
           '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
}

export default {
    EncryptionService,
    encryptLetter,
    decryptLetter,
    generateSimpleId
};
