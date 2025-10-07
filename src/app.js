/**
 * API de Validação SEPE - Aplicação Principal
 * 
 * Sistema de validação de documentos (NIF e BI) usando Playwright
 * para interagir com o site do SEPE Angola
 * 
 * @author Sistema de Validação SEPE
 * @version 2.0.0
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

// Importar rotas
const validationRoutes = require('./routes/validationRoutes');

// Criar aplicação Express
const app = express();

// ==================================================
// MIDDLEWARES DE SEGURANÇA
// ==================================================

// Helmet para segurança
app.use(helmet({
    contentSecurityPolicy: false // Desabilitado para permitir inline styles na documentação
}));

// CORS
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://127.0.0.1:3000'],
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // Limite de 100 requests por IP
    message: {
        error: 'Muitas requisições do mesmo IP, tente novamente em 15 minutos.',
        code: 429
    },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use(limiter);

// Logging
app.use(morgan('combined', {
    skip: (req, res) => res.statusCode < 400 // Só loga erros em produção
}));

// ==================================================
// MIDDLEWARES DE PARSING
// ==================================================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==================================================
// DOCUMENTAÇÃO DA API
// ==================================================

app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="pt">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>API de Validação SEPE</title>
            <style>
                body { 
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                    max-width: 1200px; 
                    margin: 0 auto; 
                    padding: 20px; 
                    background: #f5f5f5;
                    color: #333;
                }
                .header { 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    color: white; 
                    padding: 30px; 
                    border-radius: 10px; 
                    text-align: center; 
                    margin-bottom: 30px;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                }
                .endpoint { 
                    background: white; 
                    margin: 15px 0; 
                    padding: 20px; 
                    border-radius: 8px; 
                    border-left: 4px solid #667eea;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                .method { 
                    background: #28a745; 
                    color: white; 
                    padding: 5px 10px; 
                    border-radius: 4px; 
                    font-weight: bold; 
                    display: inline-block; 
                    margin-right: 10px;
                }
                .status { 
                    background: #17a2b8; 
                    color: white; 
                    padding: 10px 15px; 
                    border-radius: 6px; 
                    display: inline-block; 
                    margin: 10px 0;
                }
                pre { 
                    background: #f8f9fa; 
                    padding: 15px; 
                    border-radius: 6px; 
                    overflow-x: auto; 
                    border: 1px solid #e9ecef;
                }
                .feature {
                    background: white;
                    padding: 20px;
                    margin: 15px 0;
                    border-radius: 8px;
                    border-left: 4px solid #28a745;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🚀 API de Validação SEPE v2.0</h1>
                <p>Sistema profissional de validação de documentos (NIF e BI) do governo de Angola</p>
                <div class="status">🌐 Sistema Online e Operacional</div>
            </div>

            <div class="feature">
                <h2>📋 Endpoints Disponíveis</h2>
                
                <div class="endpoint">
                    <span class="method">GET</span>
                    <strong>/api/status</strong> - Status da API
                </div>
                
                <div class="endpoint">
                    <span class="method">POST</span>
                    <strong>/api/validar/nif</strong> - Validar NIF
                    <pre>{"nif": "5402132186"}</pre>
                </div>
                
                <div class="endpoint">
                    <span class="method">POST</span>
                    <strong>/api/validar/bi</strong> - Validar BI
                    <pre>{"bi": "007076077LA049"}</pre>
                </div>
                
                <div class="endpoint">
                    <span class="method">POST</span>
                    <strong>/api/validar/completo</strong> - Validar NIF + BI
                    <pre>{"nif": "5402132186", "bi": "007076077LA049"}</pre>
                </div>
                
                <div class="endpoint">
                    <span class="method">POST</span>
                    <strong>/api/validar/multiplos/nif</strong> - Validar múltiplos NIFs
                    <pre>{"nifs": ["5402132186", "123456789"]}</pre>
                </div>
                
                <div class="endpoint">
                    <span class="method">POST</span>
                    <strong>/api/validar/multiplos/bi</strong> - Validar múltiplos BIs
                    <pre>{"bis": ["007076077LA049", "123456789LA123"]}</pre>
                </div>
            </div>

            <div class="feature">
                <h2>🛡️ Funcionalidades</h2>
                <ul>
                    <li>✅ Validação em tempo real com o site oficial SEPE</li>
                    <li>🔒 Sistema de segurança com rate limiting</li>
                    <li>📊 Logs detalhados para auditoria</li>
                    <li>🚀 Processamento assíncrono e otimizado</li>
                    <li>🔄 Validação múltipla em lote</li>
                    <li>📱 API RESTful compatível com qualquer cliente</li>
                </ul>
            </div>

            <div class="feature">
                <h2>📞 Informações</h2>
                <p><strong>Versão:</strong> 2.0.0</p>
                <p><strong>Status:</strong> Produção</p>
                <p><strong>Documentação:</strong> <a href="/api/status">Status da API</a></p>
            </div>
        </body>
        </html>
    `);
});

// ==================================================
// ROTAS DA API
// ==================================================

app.use('/api', validationRoutes);

// ==================================================
// TRATAMENTO DE ERROS 404
// ==================================================

app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint não encontrado',
        message: `A rota ${req.method} ${req.originalUrl} não existe`,
        availableEndpoints: [
            'GET /api/status',
            'POST /api/validar/nif',
            'POST /api/validar/bi',
            'POST /api/validar/completo',
            'POST /api/validar/multiplos/nif',
            'POST /api/validar/multiplos/bi'
        ]
    });
});

// ==================================================
// TRATAMENTO GLOBAL DE ERROS
// ==================================================

app.use((err, req, res, next) => {
    console.error('❌ Erro não tratado:', err);
    
    res.status(err.status || 500).json({
        error: 'Erro interno do servidor',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Algo deu errado',
        timestamp: new Date().toISOString()
    });
});

module.exports = app;