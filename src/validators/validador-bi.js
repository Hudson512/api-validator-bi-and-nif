const ValidadorBase = require('./validador-base');

/**
 * Classe especializada para validação de BI (Bilhete de Identidade)
 */
class ValidadorBI extends ValidadorBase {
    constructor() {
        super();
        this.tipoDocumento = 'BI';
    }

    /**
     * Preenche o campo BI
     * @param {string} bi - Número do Bilhete de Identidade
     */
    async preencherBI(bi) {
        console.log(`📝 Preenchendo BI: ${bi}`);
        
        // Aguardar o campo estar disponível e visível
        await this.aguardarElemento('#bi');
        
        // Limpar e preencher o campo
        await this.page.fill('#bi', '');
        await this.page.fill('#bi', bi);
        
        console.log('✅ Campo BI preenchido');
    }

    /**
     * Executa a validação do BI
     */
    async executarValidacao() {
        console.log('🔍 Executando validação do BI...');
        
        // Variável para armazenar dados da resposta
        let dadosResposta = null;
        
        // Configurar interceptação mais robusta
        const responseHandler = async (response) => {
            if (response.url().includes('/actions/bi.ajcall.php')) {
                try {
                    dadosResposta = await response.json();
                    console.log('📡 Dados capturados da API BI:', JSON.stringify(dadosResposta, null, 2));
                } catch (error) {
                    console.log('⚠️ Erro ao processar resposta BI, tentando text():', error.message);
                    try {
                        const textResponse = await response.text();
                        console.log('📡 Resposta BI como texto:', textResponse);
                        if (textResponse) {
                            dadosResposta = JSON.parse(textResponse);
                        }
                    } catch (parseError) {
                        console.log('❌ Não foi possível processar resposta BI');
                    }
                }
            }
        };
        
        // Adicionar listener temporário
        this.page.on('response', responseHandler);
        
        try {
            // Clicar no botão validar BI
            await this.page.click('a.btn.btn-default[onclick="validarBI();"]');
            
            // Aguardar um tempo para a resposta chegar
            await this.page.waitForTimeout(3000);
            
            // Aguardar até ter dados ou timeout
            let tentativas = 0;
            while (!dadosResposta && tentativas < 10) {
                await this.page.waitForTimeout(1000);
                tentativas++;
            }
            
            console.log('✅ Validação BI executada!');
            return dadosResposta;
            
        } catch (error) {
            console.error('❌ Erro na validação BI:', error.message);
            return null;
        } finally {
            // Remover listener temporário
            this.page.off('response', responseHandler);
        }
    }

    /**
     * Aguarda a mudança no status da validação
     * @param {number} timeout - Timeout em ms
     */
    async aguardarMudancaStatus(timeout = 10000) {
        console.log('⏳ Aguardando mudança no status da validação...');
        
        try {
            // Aguardar mudança no status (diferente de "A validar documento..." e "Valide o seu BI")
            await this.aguardarFuncao(
                () => {
                    const statusElement = document.querySelector('#bi_tipo_bi_info');
                    if (!statusElement) return false;
                    
                    const texto = statusElement.textContent.trim();
                    return texto !== 'A validar documento...' && 
                           texto !== 'Valide o seu BI' &&
                           texto !== '';
                },
                timeout
            );
            
            console.log('✅ Status da validação atualizado');
            return true;
            
        } catch (error) {
            console.log('⚠️ Timeout aguardando mudança no status:', error.message);
            return false;
        }
    }

    /**
     * Extrai dados específicos da validação BI
     */
    async extrairDadosBI() {
        return await this.page.evaluate(() => {
            const statusElement = document.querySelector('#bi_tipo_bi_info');
            const cor = statusElement ? window.getComputedStyle(statusElement).color : '';
            
            return {
                bi: document.querySelector('#bi')?.value || '',
                statusValidacao: statusElement?.textContent?.trim() || '',
                corStatus: cor,
                sucesso: cor.includes('green') || cor.includes('rgb(0, 128, 0)'),
                erro: cor.includes('red') || cor.includes('rgb(255, 0, 0)'),
                indisponivel: cor.includes('orange') || cor.includes('rgb(255, 165, 0)')
            };
        });
    }

    /**
     * Verifica se o campo BI está visível (pode estar oculto inicialmente)
     */
    async garantirVisibilidadeBI() {
        try {
            // Verificar se o campo BI está visível
            const biVisivel = await this.page.isVisible('#bi');
            
            if (!biVisivel) {
                console.log('📋 Campo BI não está visível, tentando torná-lo visível...');
                
                // Verificar se há checkbox de cidadão estrangeiro que precisa ser desmarcado
                const checkbox = await this.page.locator('#cidadao_estrangeiro');
                if (await checkbox.isVisible()) {
                    const isChecked = await checkbox.isChecked();
                    if (isChecked) {
                        await checkbox.uncheck();
                        console.log('✅ Checkbox de cidadão estrangeiro desmarcado');
                    }
                }
                
                // Aguardar o campo BI ficar visível
                await this.aguardarElemento('#bi', 5000);
            }
            
            console.log('✅ Campo BI está visível');
            return true;
            
        } catch (error) {
            console.log('⚠️ Problema com visibilidade do campo BI:', error.message);
            return false;
        }
    }

    /**
     * Valida um BI completo
     * @param {string} bi - Número do Bilhete de Identidade
     * @param {object} options - Opções de configuração
     */
    async validar(bi, options = {}) {
        if (!bi) {
            throw new Error('BI é obrigatório!');
        }

        try {
            console.log(`🚀 Iniciando validação do BI: ${bi}`);
            
            // Inicializar navegador
            await this.inicializar(options);
            
            // Acessar site
            await this.acessarSite();
            
            // Garantir que o campo BI está visível
            await this.garantirVisibilidadeBI();
            
            // Preencher BI
            await this.preencherBI(bi);
            
            // Executar validação
            const responseData = await this.executarValidacao();
            
            // Aguardar mudança no status
            await this.aguardarMudancaStatus();
            
            // Aguardar um pouco mais para garantir processamento
            await this.page.waitForTimeout(2000);
            
            // Extrair dados
            const dadosBI = await this.extrairDadosBI();
            const dadosGerais = await this.extrairDadosGerais();
            
            // Montar resultado
            const resultado = {
                tipo: this.tipoDocumento,
                numeroInserido: bi,
                sucesso: dadosBI.sucesso,
                dadosServidor: responseData?.data || null,
                dadosExtraidos: dadosBI,
                dadosPagina: dadosGerais,
                timestamp: new Date().toISOString()
            };
            
            console.log('🎉 Validação BI concluída com sucesso!');
            
            // Exibir resultado resumido
            this.exibirResumo(resultado);
            
            return resultado;
            
        } catch (error) {
            console.error('❌ Erro durante a validação BI:', error.message);
            
            return {
                tipo: this.tipoDocumento,
                numeroInserido: bi,
                sucesso: false,
                erro: error.message,
                timestamp: new Date().toISOString()
            };
            
        } finally {
            await this.fechar();
        }
    }

    /**
     * Exibe um resumo do resultado da validação
     * @param {object} resultado - Resultado da validação
     */
    exibirResumo(resultado) {
        console.log('\n📋 RESUMO DA VALIDAÇÃO BI');
        console.log('='.repeat(40));
        console.log(`BI: ${resultado.numeroInserido}`);
        console.log(`Status: ${resultado.sucesso ? '✅ VÁLIDO' : '❌ INVÁLIDO'}`);
        
        if (resultado.dadosExtraidos?.statusValidacao) {
            console.log(`Mensagem: ${resultado.dadosExtraidos.statusValidacao}`);
        }
        
        console.log(`Data/Hora: ${new Date(resultado.timestamp).toLocaleString('pt-BR')}`);
    }

    /**
     * Valida múltiplos BIs
     * @param {Array<string>} bis - Array de BIs
     * @param {object} options - Opções de configuração
     */
    async validarMultiplos(bis, options = {}) {
        const resultados = [];
        
        console.log(`🔄 Iniciando validação de ${bis.length} BI(s)...`);
        
        for (let i = 0; i < bis.length; i++) {
            const bi = bis[i];
            console.log(`\n📋 Validando ${i + 1}/${bis.length}: ${bi}`);
            
            try {
                const resultado = await this.validar(bi, options);
                resultados.push(resultado);
            } catch (error) {
                console.error(`❌ Erro ao validar BI ${bi}:`, error.message);
                resultados.push({
                    tipo: this.tipoDocumento,
                    numeroInserido: bi,
                    sucesso: false,
                    erro: error.message,
                    timestamp: new Date().toISOString()
                });
            }
            
            // Pausa entre validações
            if (i < bis.length - 1) {
                console.log('⏱️ Aguardando antes da próxima validação...');
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }
        
        this.exibirResumoMultiplo(resultados);
        return resultados;
    }

    /**
     * Exibe resumo de validações múltiplas
     * @param {Array} resultados - Array de resultados
     */
    exibirResumoMultiplo(resultados) {
        console.log('\n📊 RESUMO DAS VALIDAÇÕES BI');
        console.log('='.repeat(50));
        
        resultados.forEach((resultado, index) => {
            console.log(`\n${index + 1}. BI: ${resultado.numeroInserido}`);
            console.log(`   Status: ${resultado.sucesso ? '✅ VÁLIDO' : '❌ INVÁLIDO'}`);
            
            if (resultado.dadosExtraidos?.statusValidacao) {
                console.log(`   Mensagem: ${resultado.dadosExtraidos.statusValidacao}`);
            }
        });
        
        const validos = resultados.filter(r => r.sucesso).length;
        console.log(`\n📈 Total: ${resultados.length} | Válidos: ${validos} | Inválidos: ${resultados.length - validos}`);
    }
}

module.exports = ValidadorBI;