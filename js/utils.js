import { CONFIG } from './config.js';

export function formatDate(date, format = 'full') {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hour = d.getHours();
    const minute = d.getMinutes();
    
    const period = hour >= 12 ? '下午' : '上午';
    const displayHour = hour > 12 ? hour - 12 : hour;
    
    switch (format) {
        case 'date':
            return `${year}年${month}月${day}日`;
        case 'time':
            return `${period}${displayHour}:${minute.toString().padStart(2, '0')}`;
        case 'full':
        default:
            return `${year}年${month}月${day}日 ${period}${displayHour}:${minute.toString().padStart(2, '0')}`;
    }
}

export function calculateDeliveryTime(option, customDate = null) {
    const now = new Date();
    
    switch (option) {
        case '1min':
            return new Date(now.getTime() + 60 * 1000);
        case '1hour':
            return new Date(now.getTime() + 60 * 60 * 1000);
        case '1day':
            return new Date(now.getTime() + 24 * 60 * 60 * 1000);
        case '1month':
            const oneMonthLater = new Date(now);
            oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
            return oneMonthLater;
        case '1year':
            const oneYearLater = new Date(now);
            oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
            return oneYearLater;
        case '5years':
            const fiveYearsLater = new Date(now);
            fiveYearsLater.setFullYear(fiveYearsLater.getFullYear() + 5);
            return fiveYearsLater;
        case 'custom':
            if (customDate) {
                return new Date(customDate);
            }
            return null;
        default:
            const defaultLater = new Date(now);
            defaultLater.setFullYear(defaultLater.getFullYear() + 1);
            return defaultLater;
    }
}

export function generateLetterId() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `TLH-${timestamp}-${random}`;
}

export function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

export function validateLetter(letterData) {
    const errors = [];
    
    if (!letterData.recipientEmail || !isValidEmail(letterData.recipientEmail)) {
        errors.push('请输入有效的收信人邮箱');
    }
    
    if (!letterData.recipientName || letterData.recipientName.trim().length === 0) {
        errors.push('请输入收信人称呼');
    }
    
    if (letterData.recipientName.length > CONFIG.validation.maxRecipientNameLength) {
        errors.push(`收信人称呼不能超过${CONFIG.validation.maxRecipientNameLength}个字符`);
    }
    
    if (letterData.subject && letterData.subject.length > CONFIG.validation.maxSubjectLength) {
        errors.push(`信件主题不能超过${CONFIG.validation.maxSubjectLength}个字符`);
    }
    
    if (!letterData.content || letterData.content.trim().length < CONFIG.validation.minContentLength) {
        errors.push(`信件内容至少需要${CONFIG.validation.minContentLength}个字符`);
    }
    
    if (letterData.content.length > CONFIG.validation.maxContentLength) {
        errors.push(`信件内容不能超过${CONFIG.validation.maxContentLength}个字符`);
    }
    
    if (!letterData.deliveryTime || !(letterData.deliveryTime instanceof Date) || isNaN(letterData.deliveryTime.getTime())) {
        errors.push('请选择有效的送达时间');
    }
    
    if (letterData.deliveryTime && letterData.deliveryTime <= new Date()) {
        errors.push('送达时间必须晚于当前时间');
    }
    
    return {
        valid: errors.length === 0,
        errors
    };
}

export function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

export function formatContentForDisplay(content) {
    if (!content) return '';
    return escapeHtml(content).replace(/\n/g, '<br>');
}

export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

export function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

export function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

export function mergeDeep(target, source) {
    const output = Object.assign({}, target);
    if (isObject(target) && isObject(source)) {
        Object.keys(source).forEach(key => {
            if (isObject(source[key])) {
                if (!(key in target)) {
                    Object.assign(output, { [key]: source[key] });
                } else {
                    output[key] = mergeDeep(target[key], source[key]);
                }
            } else {
                Object.assign(output, { [key]: source[key] });
            }
        });
    }
    return output;
}

function isObject(item) {
    return (item && typeof item === 'object' && !Array.isArray(item));
}

export function localStorageAvailable() {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

export function getTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function getTomorrowDateString() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    const styles = `
        .toast {
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 15px 25px;
            border-radius: 10px;
            font-size: 0.95rem;
            z-index: 9999;
            animation: fadeIn 0.3s ease;
            max-width: 90%;
            text-align: center;
        }
        .toast-info {
            background: #e3f2fd;
            color: #1565c0;
            border: 1px solid #bbdefb;
        }
        .toast-success {
            background: #e8f5e9;
            color: #2e7d32;
            border: 1px solid #c8e6c9;
        }
        .toast-error {
            background: #ffebee;
            color: #c62828;
            border: 1px solid #ffcdd2;
        }
        .toast-warning {
            background: #fff3e0;
            color: #e65100;
            border: 1px solid #ffe0b2;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateX(-50%) translateY(-10px); }
            to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
    `;
    
    const styleId = 'toast-styles';
    if (!document.getElementById(styleId)) {
        const styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.textContent = styles;
        document.head.appendChild(styleEl);
    }
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

export default {
    formatDate,
    calculateDeliveryTime,
    generateLetterId,
    isValidEmail,
    validateLetter,
    escapeHtml,
    formatContentForDisplay,
    debounce,
    throttle,
    deepClone,
    mergeDeep,
    localStorageAvailable,
    getTodayDateString,
    getTomorrowDateString,
    showToast
};
