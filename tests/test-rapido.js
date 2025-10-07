// Cliente simples para testar a API
const axios = require('axios');

const api = axios.create({
    baseURL: 'http://localhost:3000',
    timeout: 60000
});

async function testarAPI() {
    try {
        console.log('🚀 TESTANDO API DE VALIDAÇÃO SEPE');
        console.log('='.repeat(50));
        
        // 1. Testar status
        console.log('1️⃣ Testando status...');
        const status = await api.get('/api/status');
        console.log('✅ API Online -', status.data.status);
        
        // 2. Testar validação NIF
        console.log('\n2️⃣ Testando validação NIF...');
        const nifResult = await api.post('/api/validar/nif', {
            nif: '5001221345',
            options: { headless: true, timeout: 30000 }
        });
        
        console.log('✅ NIF Resultado:');
        console.log('  - Número:', nifResult.data.dados.nif);
        console.log('  - Válido:', nifResult.data.dados.valido);
        console.log('  - Nome:', nifResult.data.dados.nome);
        
        // 3. Testar validação BI
        console.log('\n3️⃣ Testando validação BI...');
        const biResult = await api.post('/api/validar/bi', {
            bi: '005861404BA043',
            options: { headless: true, timeout: 30000 }
        });
        
        console.log('✅ BI Resultado:');
        console.log('  - Número:', biResult.data.dados.bi);
        console.log('  - Válido:', biResult.data.dados.valido);
        
        if (biResult.data.dados.dadosServidor) {
            console.log('  📊 Dados do Servidor:');
            console.log('    - Nome:', biResult.data.dados.dadosServidor.nome);
            console.log('    - NIF:', biResult.data.dados.dadosServidor.nif);
            console.log('    - Data Nascimento:', biResult.data.dados.dadosServidor.data_nasc);
            console.log('    - Gênero:', biResult.data.dados.dadosServidor.genero);
            console.log('    - Pai:', biResult.data.dados.dadosServidor.pai_nome_completo);
            console.log('    - Mãe:', biResult.data.dados.dadosServidor.mae_nome_completo);
            console.log('    - Estado Civil:', biResult.data.dados.dadosServidor.estado_civil);
            console.log('    - Naturalidade:', biResult.data.dados.dadosServidor.naturalidade);
        } else {
            console.log('  ⚠️ Dados do servidor não disponíveis');
        }
        
        console.log('\n🎉 TODOS OS TESTES PASSARAM!');
        console.log('='.repeat(50));
        
    } catch (error) {
        console.error('❌ Erro:', error.response?.data || error.message);
    }
}

// Executar teste
testarAPI();