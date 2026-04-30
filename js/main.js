import { CONFIG } from './config.js';
import { 
    letterTemplates, 
    envelopeTemplates, 
    stampTemplates, 
    waxSealTemplates 
} from './templates.js';
import { 
    formatDate, 
    calculateDeliveryTime, 
    generateLetterId,
    validateLetter,
    formatContentForDisplay,
    getTodayDateString,
    showToast,
    debounce
} from './utils.js';
import { letterStorage } from './storage.js';

const AppState = {
    currentStep: 1,
    letterData: {
        recipientEmail: '',
        recipientName: '',
        subject: '',
        content: '',
        anonymous: false,
        letterTemplate: CONFIG.defaults.letterTemplate,
        envelopeTemplate: CONFIG.defaults.envelopeTemplate,
        stampTemplate: CONFIG.defaults.stampTemplate,
        waxSealTemplate: CONFIG.defaults.waxSealTemplate,
        deliveryOption: CONFIG.defaults.deliveryTime,
        customDate: null,
        deliveryTime: null
    }
};

const elements = {
    stepContents: document.querySelectorAll('.step-content'),
    steps: document.querySelectorAll('.step'),
    letterContent: document.getElementById('letter-content'),
    charCount: document.getElementById('char-count'),
    recipientEmail: document.getElementById('recipient-email'),
    recipientName: document.getElementById('recipient-name'),
    letterSubject: document.getElementById('letter-subject'),
    anonymousSend: document.getElementById('anonymous-send'),
    letterTemplatesContainer: document.getElementById('letter-templates'),
    envelopeTemplatesContainer: document.getElementById('envelope-templates'),
    stampTemplatesContainer: document.getElementById('stamp-templates'),
    waxSealTemplatesContainer: document.getElementById('wax-seal-templates'),
    timeOptions: document.querySelectorAll('.time-option'),
    customDateSection: document.getElementById('custom-date-section'),
    customDate: document.getElementById('custom-date'),
    customTime: document.getElementById('custom-time'),
    previewDate: document.getElementById('preview-date'),
    envelopePreview: document.getElementById('envelope-preview'),
    stampPreview: document.getElementById('stamp-preview'),
    waxSealPreview: document.getElementById('wax-seal-preview'),
    letterPreviewContent: document.getElementById('letter-preview-content'),
    previewRecipientName: document.getElementById('preview-recipient-name'),
    previewRecipientEmail: document.getElementById('preview-recipient-email'),
    previewSendDate: document.getElementById('preview-send-date'),
    previewLetterBody: document.getElementById('preview-letter-body'),
    previewSender: document.getElementById('preview-sender'),
    infoDeliveryTime: document.getElementById('info-delivery-time'),
    infoAnonymous: document.getElementById('info-anonymous'),
    successModal: document.getElementById('success-modal'),
    modalRecipient: document.getElementById('modal-recipient'),
    modalDeliveryTime: document.getElementById('modal-delivery-time'),
    modalLetterId: document.getElementById('modal-letter-id'),
    writeAnother: document.getElementById('write-another'),
    closeModal: document.getElementById('close-modal'),
    toStep2: document.getElementById('to-step2'),
    toStep3: document.getElementById('to-step3'),
    toStep4: document.getElementById('to-step4'),
    backStep1: document.getElementById('back-step1'),
    backStep2: document.getElementById('back-step2'),
    backStep3: document.getElementById('back-step3'),
    sendLetter: document.getElementById('send-letter')
};

function init() {
    setupEventListeners();
    renderTemplates();
    setDefaultDates();
    updateDeliveryPreview();
    updateStepIndicator();
}

function setupEventListeners() {
    elements.toStep2.addEventListener('click', () => goToStep(2));
    elements.toStep3.addEventListener('click', () => goToStep(3));
    elements.toStep4.addEventListener('click', () => goToStep(4));
    
    elements.backStep1.addEventListener('click', () => goToStep(1));
    elements.backStep2.addEventListener('click', () => goToStep(2));
    elements.backStep3.addEventListener('click', () => goToStep(3));
    
    elements.letterContent.addEventListener('input', debounce(handleContentInput, 100));
    elements.recipientEmail.addEventListener('input', (e) => {
        AppState.letterData.recipientEmail = e.target.value;
    });
    elements.recipientName.addEventListener('input', (e) => {
        AppState.letterData.recipientName = e.target.value;
    });
    elements.letterSubject.addEventListener('input', (e) => {
        AppState.letterData.subject = e.target.value;
    });
    elements.anonymousSend.addEventListener('change', (e) => {
        AppState.letterData.anonymous = e.target.checked;
    });
    
    elements.timeOptions.forEach(option => {
        option.addEventListener('click', () => handleTimeOptionClick(option));
    });
    
    elements.customDate.addEventListener('change', updateCustomDeliveryTime);
    elements.customTime.addEventListener('change', updateCustomDeliveryTime);
    
    elements.sendLetter.addEventListener('click', handleSendLetter);
    elements.writeAnother.addEventListener('click', handleWriteAnother);
    elements.closeModal.addEventListener('click', () => {
        elements.successModal.classList.remove('active');
    });
    
    elements.successModal.addEventListener('click', (e) => {
        if (e.target === elements.successModal) {
            elements.successModal.classList.remove('active');
        }
    });
}

function renderTemplates() {
    renderTemplateGroup(elements.letterTemplatesContainer, letterTemplates, 'letter', 'letterTemplate');
    renderTemplateGroup(elements.envelopeTemplatesContainer, envelopeTemplates, 'envelope', 'envelopeTemplate');
    renderTemplateGroup(elements.stampTemplatesContainer, stampTemplates, 'stamp', 'stampTemplate');
    renderTemplateGroup(elements.waxSealTemplatesContainer, waxSealTemplates, 'wax-seal', 'waxSealTemplate');
}

function renderTemplateGroup(container, templates, type, stateKey) {
    if (!container) return;
    
    container.innerHTML = '';
    
    templates.forEach((template, index) => {
        const item = document.createElement('div');
        item.className = 'template-item animate-stagger';
        item.dataset.type = type;
        item.dataset.template = template.id;
        item.style.animationDelay = `${index * 0.05}s`;
        
        if (AppState.letterData[stateKey] === template.id) {
            item.classList.add('active');
        }
        
        item.innerHTML = `
            <div class="template-preview">${template.icon}</div>
            <div class="template-name">${template.name}</div>
        `;
        
        item.addEventListener('click', () => {
            selectTemplate(container, item, type, stateKey, template.id);
        });
        
        container.appendChild(item);
    });
}

function selectTemplate(container, item, type, stateKey, templateId) {
    const items = container.querySelectorAll('.template-item');
    items.forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    
    AppState.letterData[stateKey] = templateId;
    updatePreviewTemplates();
}

function updatePreviewTemplates() {
    elements.envelopePreview.dataset.template = AppState.letterData.envelopeTemplate;
    elements.stampPreview.dataset.template = AppState.letterData.stampTemplate;
    elements.waxSealPreview.dataset.template = AppState.letterData.waxSealTemplate;
    elements.letterPreviewContent.dataset.template = AppState.letterData.letterTemplate;
}

function setDefaultDates() {
    const today = getTodayDateString();
    elements.customDate.min = today;
    elements.customDate.value = today;
}

function handleContentInput(e) {
    const content = e.target.value;
    AppState.letterData.content = content;
    
    const count = content.length;
    elements.charCount.textContent = count;
    
    if (count > CONFIG.validation.maxContentLength) {
        elements.charCount.style.color = 'var(--error-color)';
    } else {
        elements.charCount.style.color = '';
    }
}

function handleTimeOptionClick(option) {
    const timeOption = option.dataset.time;
    
    elements.timeOptions.forEach(opt => opt.classList.remove('active'));
    option.classList.add('active');
    
    AppState.letterData.deliveryOption = timeOption;
    
    if (timeOption === 'custom') {
        elements.customDateSection.style.display = 'block';
        updateCustomDeliveryTime();
    } else {
        elements.customDateSection.style.display = 'none';
        AppState.letterData.deliveryTime = calculateDeliveryTime(timeOption);
    }
    
    updateDeliveryPreview();
}

function updateCustomDeliveryTime() {
    const date = elements.customDate.value;
    const time = elements.customTime.value;
    
    if (date && time) {
        const customDateTime = new Date(`${date}T${time}`);
        AppState.letterData.customDate = customDateTime;
        AppState.letterData.deliveryTime = customDateTime;
        updateDeliveryPreview();
    }
}

function updateDeliveryPreview() {
    if (!AppState.letterData.deliveryTime) {
        AppState.letterData.deliveryTime = calculateDeliveryTime(AppState.letterData.deliveryOption);
    }
    
    const formatted = formatDate(AppState.letterData.deliveryTime);
    elements.previewDate.textContent = formatted;
}

function goToStep(step) {
    if (step > AppState.currentStep && !validateCurrentStep()) {
        return;
    }
    
    AppState.currentStep = step;
    
    elements.stepContents.forEach(content => content.classList.remove('active'));
    const targetContent = document.getElementById(`step${step}`);
    if (targetContent) {
        targetContent.classList.add('active');
    }
    
    updateStepIndicator();
    
    if (step === 4) {
        populatePreview();
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateStepIndicator() {
    elements.steps.forEach((step, index) => {
        const stepNumber = index + 1;
        if (stepNumber <= AppState.currentStep) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
}

function validateCurrentStep() {
    switch (AppState.currentStep) {
        case 1:
            return validateStep1();
        case 2:
            return true;
        case 3:
            return validateStep3();
        default:
            return true;
    }
}

function validateStep1() {
    const email = elements.recipientEmail.value.trim();
    const name = elements.recipientName.value.trim();
    const content = elements.letterContent.value.trim();
    
    if (!email) {
        showToast('请输入收信人邮箱', 'error');
        elements.recipientEmail.focus();
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showToast('请输入有效的邮箱地址', 'error');
        elements.recipientEmail.focus();
        return false;
    }
    
    if (!name) {
        showToast('请输入收信人称呼', 'error');
        elements.recipientName.focus();
        return false;
    }
    
    if (!content || content.length < CONFIG.validation.minContentLength) {
        showToast(`信件内容至少需要${CONFIG.validation.minContentLength}个字符`, 'error');
        elements.letterContent.focus();
        return false;
    }
    
    if (content.length > CONFIG.validation.maxContentLength) {
        showToast(`信件内容不能超过${CONFIG.validation.maxContentLength}个字符`, 'error');
        return false;
    }
    
    return true;
}

function validateStep3() {
    if (!AppState.letterData.deliveryTime) {
        showToast('请选择送达时间', 'error');
        return false;
    }
    
    const now = new Date();
    if (AppState.letterData.deliveryTime <= now) {
        showToast('送达时间必须晚于当前时间', 'error');
        return false;
    }
    
    return true;
}

function populatePreview() {
    const data = AppState.letterData;
    
    elements.previewRecipientName.textContent = data.recipientName || '收信人';
    elements.previewRecipientEmail.textContent = data.recipientEmail || '';
    elements.previewLetterBody.innerHTML = formatContentForDisplay(data.content);
    elements.previewSendDate.textContent = `写于 ${formatDate(new Date(), 'date')}`;
    elements.previewSender.textContent = data.anonymous ? '—— 匿名' : '—— 现在的我';
    
    const formattedDelivery = formatDate(data.deliveryTime);
    elements.infoDeliveryTime.textContent = formattedDelivery;
    elements.infoAnonymous.textContent = data.anonymous ? '是' : '否';
    
    updatePreviewTemplates();
}

async function handleSendLetter() {
    const letterData = {
        id: generateLetterId(),
        recipientEmail: AppState.letterData.recipientEmail.trim(),
        recipientName: AppState.letterData.recipientName.trim(),
        subject: AppState.letterData.subject.trim(),
        content: AppState.letterData.content,
        anonymous: AppState.letterData.anonymous,
        letterTemplate: AppState.letterData.letterTemplate,
        envelopeTemplate: AppState.letterData.envelopeTemplate,
        stampTemplate: AppState.letterData.stampTemplate,
        waxSealTemplate: AppState.letterData.waxSealTemplate,
        deliveryOption: AppState.letterData.deliveryOption,
        deliveryTime: AppState.letterData.deliveryTime.toISOString()
    };
    
    const validation = validateLetter({
        ...letterData,
        deliveryTime: new Date(letterData.deliveryTime)
    });
    
    if (!validation.valid) {
        showToast(validation.errors[0], 'error');
        return;
    }
    
    elements.sendLetter.disabled = true;
    elements.sendLetter.textContent = '发送中...';
    
    try {
        const result = await letterStorage.saveLetter(letterData);
        
        if (result.success) {
            showSuccessModal(result.letter);
        } else {
            showToast('保存失败，请重试', 'error');
        }
    } catch (error) {
        console.error('发送失败:', error);
        showToast('发送过程中出错，请重试', 'error');
    } finally {
        elements.sendLetter.disabled = false;
        elements.sendLetter.innerHTML = '<span class="btn-icon">✉️</span>发送给未来';
    }
}

function showSuccessModal(letter) {
    elements.modalRecipient.textContent = letter.recipientEmail;
    elements.modalDeliveryTime.textContent = formatDate(new Date(letter.deliveryTime));
    elements.modalLetterId.textContent = letter.id;
    
    elements.successModal.classList.add('active');
}

function handleWriteAnother() {
    resetForm();
    elements.successModal.classList.remove('active');
    goToStep(1);
}

function resetForm() {
    AppState.currentStep = 1;
    AppState.letterData = {
        recipientEmail: '',
        recipientName: '',
        subject: '',
        content: '',
        anonymous: false,
        letterTemplate: CONFIG.defaults.letterTemplate,
        envelopeTemplate: CONFIG.defaults.envelopeTemplate,
        stampTemplate: CONFIG.defaults.stampTemplate,
        waxSealTemplate: CONFIG.defaults.waxSealTemplate,
        deliveryOption: CONFIG.defaults.deliveryTime,
        customDate: null,
        deliveryTime: null
    };
    
    elements.recipientEmail.value = '';
    elements.recipientName.value = '';
    elements.letterSubject.value = '';
    elements.letterContent.value = '';
    elements.anonymousSend.checked = false;
    elements.charCount.textContent = '0';
    
    elements.timeOptions.forEach(opt => {
        opt.classList.remove('active');
        if (opt.dataset.time === CONFIG.defaults.deliveryTime) {
            opt.classList.add('active');
        }
    });
    elements.customDateSection.style.display = 'none';
    
    renderTemplates();
    setDefaultDates();
    updateDeliveryPreview();
    updateStepIndicator();
}

document.addEventListener('DOMContentLoaded', init);

if (document.readyState === 'complete' || document.readyState === 'interactive') {
    init();
}

export default {
    AppState,
    elements,
    goToStep,
    resetForm
};
