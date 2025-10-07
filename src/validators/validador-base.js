const { chromium } = require('playwright');

/**
 * Classe base para validação de documentos no SEPE
 * Contém funcionalidades comuns para NIF e BI
 */
class ValidadorBase {
    constructor() {
        this.browser = null;
        this.page = null;
        this.baseUrl = 'https://www.sepe.gov.ao/utentes/novo/';
        this.defaultTimeout = 30000;
    }

    /**
     * Inicializa o navegador e a página
     * @param {object} options - Opções de configuração do browser
     */
    async inicializar(options = {}) {
        const {
            headless = false,
            slowMo = 1000,
            timeout = this.defaultTimeout
        } = options;

        console.log('Inicializando navegador...');
        
        this.browser = await chromium.launch({ 
            headless,
            slowMo,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        this.page = await this.browser.newPage();
        this.page.setDefaultTimeout(timeout);
        
        // Configurar interceptação de respostas
        this.configurarInterceptacao();
        
        console.log('Navegador inicializado com sucesso!');
    }

    /**
     * Configura interceptação de respostas da API
     */
    configurarInterceptacao() {
        this.page.on('response', async response => {
            if (response.url().includes('/actions/nif.ajcall.php')) {
                try {
                    const responseData = await response.json();
                    console.log('📡 Resposta da API NIF:', JSON.stringify(responseData, null, 2));
                } catch (error) {
                    console.log('❌ Erro ao capturar resposta NIF:', error.message);
                }
            }
            
            if (response.url().includes('/actions/bi.ajcall.php')) {
                try {
                    const responseData = await response.json();
                    console.log('📡 Resposta da API BI:', JSON.stringify(responseData, null, 2));
                } catch (error) {
                    console.log('❌ Erro ao capturar resposta BI:', error.message);
                }
            }
        });
    }

    /**
     * Acessa o site do SEPE
     */
    async acessarSite() {
        console.log('🌐 Acessando o site SEPE...');
        
        await this.page.goto(this.baseUrl, {
            waitUntil: 'networkidle'
        });
        
        // Aguardar o formulário carregar
        await this.page.waitForSelector('#nif', { state: 'visible' });
        
        console.log('✅ Site carregado com sucesso!');
    }

    /**
     * Extrai dados gerais da página
     */
    async extrairDadosGerais() {
        return await this.page.evaluate(() => {
            return {
                nif: document.querySelector('#nif')?.value || '',
                bi: document.querySelector('#bi')?.value || '',
                nome: document.querySelector('#nome')?.value || '',
                statusValidacaoNIF: document.querySelector('#nif_tipo_nif_info')?.textContent?.trim() || '',
                statusValidacaoBI: document.querySelector('#bi_tipo_bi_info')?.textContent?.trim() || '',
                timestamp: new Date().toISOString()
            };
        });
    }

    /**
     * Tira screenshot da página
     * @param {string} nomeArquivo - Nome do arquivo de screenshot
     */
    async tirarScreenshot(nomeArquivo) {
        if (this.page) {
            await this.page.screenshot({ 
                path: nomeArquivo,
                fullPage: true 
            });
            console.log(`📸 Screenshot salvo: ${nomeArquivo}`);
        }
    }

    /**
     * Fecha o navegador
     */
    async fechar() {
        if (this.browser) {
            await this.browser.close();
            console.log('🔒 Navegador fechado.');
        }
    }

    /**
     * Aguarda um elemento ficar visível
     * @param {string} selector - Seletor do elemento
     * @param {number} timeout - Timeout em ms
     */
    async aguardarElemento(selector, timeout = this.defaultTimeout) {
        await this.page.waitForSelector(selector, { 
            state: 'visible', 
            timeout 
        });
    }

    /**
     * Aguarda uma função ser verdadeira
     * @param {Function} funcao - Função a ser avaliada
     * @param {number} timeout - Timeout em ms
     */
    async aguardarFuncao(funcao, timeout = this.defaultTimeout) {
        await this.page.waitForFunction(funcao, { timeout });
    }
}

module.exports = ValidadorBase;