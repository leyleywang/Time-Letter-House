export const CONFIG = {
    appName: '时光信笺',
    version: '1.0.0',
    
    encryption: {
        algorithm: 'AES-GCM',
        keySize: 256,
        iterations: 100000
    },
    
    storage: {
        prefix: 'tlh_',
        lettersKey: 'letters',
        maxLetters: 100
    },
    
    validation: {
        maxContentLength: 5000,
        minContentLength: 10,
        maxSubjectLength: 100,
        maxRecipientNameLength: 50
    },
    
    defaults: {
        letterTemplate: 'vintage',
        envelopeTemplate: 'classic',
        stampTemplate: 'heart',
        waxSealTemplate: 'rose',
        deliveryTime: '1year',
        deliveryHour: 9,
        deliveryMinute: 0
    },
    
    timeOptions: [
        { key: '1min', label: '1分钟', description: '测试用', minutes: 1 },
        { key: '1hour', label: '1小时', description: '短期待望', hours: 1 },
        { key: '1day', label: '1天后', description: '明天的信', days: 1 },
        { key: '1month', label: '1个月', description: '下月收到', months: 1 },
        { key: '1year', label: '1年后', description: '年度来信', years: 1 },
        { key: '5years', label: '5年后', description: '时光礼物', years: 5 }
    ]
};

export default CONFIG;
