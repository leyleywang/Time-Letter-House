export const letterTemplates = [
    { id: 'vintage', name: '复古信纸', icon: '📜', description: '经典复古风格' },
    { id: 'aged', name: '岁月留痕', icon: '📖', description: '泛黄的旧时光' },
    { id: 'romantic', name: '浪漫樱花', icon: '🌸', description: '温柔浪漫风格' },
    { id: 'fresh', name: '清新绿意', icon: '🌿', description: '清新自然风格' },
    { id: 'calm', name: '宁静海蓝', icon: '🌊', description: '宁静治愈风格' },
    { id: 'dreamy', name: '梦幻紫韵', icon: '✨', description: '梦幻神秘风格' },
    { id: 'minimal', name: '简约纯白', icon: '📝', description: '简约现代风格' },
    { id: 'warm', name: '温暖暖阳', icon: '☀️', description: '温暖治愈风格' }
];

export const envelopeTemplates = [
    { id: 'classic', name: '经典棕', icon: '💌', description: '传统棕色信封' },
    { id: 'cream', name: '奶白色', icon: '📨', description: '柔和奶白' },
    { id: 'blue', name: '海蓝色', icon: '🌊', description: '清新蓝色' },
    { id: 'pink', name: '樱花粉', icon: '💗', description: '浪漫粉色' },
    { id: 'green', name: '薄荷绿', icon: '🍀', description: '清新绿色' }
];

export const stampTemplates = [
    { id: 'heart', name: '爱心邮票', icon: '❤️', description: '传递爱意' },
    { id: 'star', name: '星星邮票', icon: '⭐', description: '闪耀星光' },
    { id: 'flower', name: '樱花邮票', icon: '🌸', description: '春日浪漫' },
    { id: 'leaf', name: '绿叶邮票', icon: '🍃', description: '自然清新' },
    { id: 'moon', name: '明月邮票', icon: '🌙', description: '静谧月光' },
    { id: 'cloud', name: '云朵邮票', icon: '☁️', description: '轻盈飘逸' },
    { id: 'sun', name: '阳光邮票', icon: '☀️', description: '温暖明亮' },
    { id: 'rainbow', name: '彩虹邮票', icon: '🌈', description: '七彩希望' }
];

export const waxSealTemplates = [
    { id: 'rose', name: '玫瑰印章', icon: '🌹', description: '浪漫玫瑰' },
    { id: 'love', name: '爱心印章', icon: '💕', description: '爱意满满' },
    { id: 'gold', name: '金色印章', icon: '✉️', description: '尊贵金色' },
    { id: 'emerald', name: '翡翠印章', icon: '🌿', description: '生机翠绿' },
    { id: 'sapphire', name: '蓝宝石', icon: '💎', description: '珍贵蓝宝' },
    { id: 'family', name: '家庭印章', icon: '👨‍👩‍👧', description: '温暖家庭' },
    { id: 'friendship', name: '友谊印章', icon: '🤝', description: '珍贵友情' },
    { id: 'dream', name: '梦想印章', icon: '✨', description: '追逐梦想' }
];

export function getLetterTemplate(id) {
    return letterTemplates.find(t => t.id === id) || letterTemplates[0];
}

export function getEnvelopeTemplate(id) {
    return envelopeTemplates.find(t => t.id === id) || envelopeTemplates[0];
}

export function getStampTemplate(id) {
    return stampTemplates.find(t => t.id === id) || stampTemplates[0];
}

export function getWaxSealTemplate(id) {
    return waxSealTemplates.find(t => t.id === id) || waxSealTemplates[0];
}

export default {
    letterTemplates,
    envelopeTemplates,
    stampTemplates,
    waxSealTemplates,
    getLetterTemplate,
    getEnvelopeTemplate,
    getStampTemplate,
    getWaxSealTemplate
};
