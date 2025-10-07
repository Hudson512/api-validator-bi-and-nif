/**
 * Servidor Principal da API de Validação SEPE
 * 
 * Ponto de entrada da aplicação
 */

const app = require('./src/app');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

// Inicializar servidor
const server = app.listen(PORT, HOST, () => {
    console.log('\n🚀 API de Validação SEPE iniciada!');
    console.log('==================================================');
    console.log(`🌐 Servidor rodando em: http://${HOST}:${PORT}`);
    console.log(`📚 Documentação: http://${HOST}:${PORT}/`);
    console.log(`📊 Status: http://${HOST}:${PORT}/api/status`);
    console.log('==================================================');
    console.log('📋 Endpoints disponíveis:');
    console.log('  POST /api/validar/nif - Validar NIF');
    console.log('  POST /api/validar/bi - Validar BI');
    console.log('  POST /api/validar/completo - Validar NIF + BI');
    console.log('  POST /api/validar/multiplos/nif - Validar múltiplos NIFs');
    console.log('  POST /api/validar/multiplos/bi - Validar múltiplos BIs');
    console.log('==================================================\n');
});

// Tratamento de sinais do sistema
process.on('SIGINT', () => {
    console.log('\n🔄 Recebido SIGINT, finalizando servidor...');
    server.close(() => {
        console.log('✅ Servidor finalizado com sucesso');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    console.log('\n🔄 Recebido SIGTERM, finalizando servidor...');
    server.close(() => {
        console.log('✅ Servidor finalizado com sucesso');
        process.exit(0);
    });
});

// Tratamento de erros não capturados
process.on('uncaughtException', (err) => {
    console.error('❌ Erro não capturado:', err);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Promise rejeitada não tratada:', reason);
    console.error('Promise:', promise);
    process.exit(1);
});

module.exports = server;