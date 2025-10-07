/**
 * Configurações da Aplicação
 */

module.exports = {
    // Configurações do servidor
    server: {
        port: process.env.PORT || 3000,
        host: process.env.HOST || 'localhost',
        environment: process.env.NODE_ENV || 'development'
    },
    
    // Configurações de segurança
    security: {
        rateLimitWindowMs: 15 * 60 * 1000, // 15 minutos
        rateLimitMax: 100, // Máximo de requests por IP
        corsOrigins: process.env.ALLOWED_ORIGINS?.split(',') || [
            'http://localhost:3000',
            'http://127.0.0.1:3000'
        ]
    },
    
    // Configurações do Playwright
    playwright: {
        defaultOptions: {
            headless: true,
            timeout: 30000,
            slowMo: 0,
            viewport: { width: 1280, height: 720 }
        },
        
        // Configurações específicas para validação
        validation: {
            nifTimeout: 30000,
            biTimeout: 30000,
            completeTimeout: 40000,
            multipleDelay: 2000, // Delay entre validações múltiplas
            maxRetries: 3
        }
    },
    
    // URLs do SEPE
    sepe: {
        baseUrl: 'https://www.sepe.gov.ao/utentes/novo/',
        endpoints: {
            nif: '/actions/nif.ajcall.php',
            bi: '/actions/bi.ajcall.php'
        }
    },
    
    // Configurações de logging
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        logDirectory: 'logs',
        maxFileSize: '10MB',
        maxFiles: 5
    },
    
    // Limites da aplicação
    limits: {
        maxMultipleValidations: 50,
        requestSizeLimit: '10mb',
        maxConcurrentRequests: 10
    }
};