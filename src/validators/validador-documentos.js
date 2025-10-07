const ValidadorNIF = require('./validador-nif');
const ValidadorBI = require('./validador-bi');
const ValidadorBase = require('./validador-base');

/**
 * Classe para validação completa (NIF + BI)
 * Combina as funcionalidades das classes especializadas
 */
class ValidadorCompleto extends ValidadorBase {
    constructor() {
        super();
        this.tipoDocumento = 'COMPLETO';
    }

    /**
     * Valida tanto NIF quanto BI na mesma sessão
     * @param {string} nif - Número de Identificação Fiscal
     * @param {string} bi - Número do Bilhete de Identidade
     * @param {object} options - Opções de configuração
     */
    async validar(nif, bi, options = {}) {
        if (!nif && !bi) {
            throw new Error('Pelo menos um documento (NIF ou BI) é obrigatório!');
        }

        try {
            console.log('🚀 Iniciando validação completa de documentos');
            console.log(`NIF: ${nif || 'Não fornecido'}`);
            console.log(`BI: ${bi || 'Não fornecido'}`);
            
            // Inicializar navegador
            await this.inicializar(options);
            
            // Acessar site
            await this.acessarSite();
            
            let resultadoNIF = null;
            let resultadoBI = null;
            
            // Validar NIF se fornecido
            if (nif) {
                console.log('\n=== VALIDANDO NIF ===');
                resultadoNIF = await this.validarNIFInterno(nif);
            }
            
            // Validar BI se fornecido
            if (bi) {
                console.log('\n=== VALIDANDO BI ===');
                resultadoBI = await this.validarBIInterno(bi);
            }
            
            // Extrair dados finais da página
            const dadosGerais = await this.extrairDadosGerais();
            
            // Montar resultado final
            const resultado = {
                tipo: this.tipoDocumento,
                nif: resultadoNIF,
                bi: resultadoBI,
                dadosPagina: dadosGerais,
                sucesso: (resultadoNIF?.sucesso || false) || (resultadoBI?.sucesso || false),
                timestamp: new Date().toISOString()
            };
            
            console.log('🎉 Validação completa concluída!');
            
            // Exibir resultado resumido
            this.exibirResumo(resultado);
            
            return resultado;
            
        } catch (error) {
            console.error('❌ Erro durante a validação completa:', error.message);
            
            return {
                tipo: this.tipoDocumento,
                nif: nif ? { numeroInserido: nif, sucesso: false, erro: error.message } : null,
                bi: bi ? { numeroInserido: bi, sucesso: false, erro: error.message } : null,
                sucesso: false,
                erro: error.message,
                timestamp: new Date().toISOString()
            };
            
        } finally {
            await this.fechar();
        }
    }

    /**
     * Valida apenas NIF
     * @param {string} nif - Número de Identificação Fiscal
     * @param {object} options - Opções de configuração
     */
    async validarNIF(nif, options = {}) {
        try {
            await this.inicializar(options);
            await this.acessarSite();
            const resultado = await this.validarNIFInterno(nif);
            
            return {
                tipo: 'NIF',
                numeroInserido: nif,
                sucesso: resultado.sucesso,
                dados: resultado.dados,
                dadosServidor: resultado.dadosServidor,
                mensagem: resultado.mensagem,
                timestamp: new Date().toISOString()
            };
            
        } catch (error) {
            console.error('❌ Erro durante a validação NIF:', error.message);
            
            return {
                tipo: 'NIF',
                numeroInserido: nif,
                sucesso: false,
                erro: error.message,
                timestamp: new Date().toISOString()
            };
            
        } finally {
            await this.fechar();
        }
    }

    /**
     * Valida apenas BI
     * @param {string} bi - Número do Bilhete de Identidade
     * @param {object} options - Opções de configuração
     */
    async validarBI(bi, options = {}) {
        try {
            await this.inicializar(options);
            await this.acessarSite();
            const resultado = await this.validarBIInterno(bi);
            
            return {
                tipo: 'BI',
                numeroInserido: bi,
                sucesso: resultado.sucesso,
                dados: resultado.dados,
                dadosServidor: resultado.dadosServidor,
                mensagem: resultado.mensagem,
                timestamp: new Date().toISOString()
            };
            
        } catch (error) {
            console.error('❌ Erro durante a validação BI:', error.message);
            
            return {
                tipo: 'BI',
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
     * Valida NIF internamente (sem abrir/fechar navegador)
     * @param {string} nif - Número de Identificação Fiscal
     */
    async validarNIFInterno(nif) {
        try {
            console.log(`📝 Preenchendo NIF: ${nif}`);
            
            // Aguardar e preencher campo NIF
            await this.aguardarElemento('#nif');
            await this.page.fill('#nif', '');
            await this.page.fill('#nif', nif);
            
            // Promise para aguardar resposta da API
            const responsePromise = this.page.waitForResponse(
                response => response.url().includes('/actions/nif.ajcall.php'),
                { timeout: 15000 }
            );
            
            // Clicar no botão validar
            await this.page.click('a.btn.btn-default[onclick="validarNIF();"]');
            
            // Aguardar resposta
            const response = await responsePromise;
            const responseData = await response.json();
            
            // Aguardar preenchimento automático do nome
            try {
                await this.aguardarFuncao(
                    () => document.querySelector('#nome').value !== '',
                    10000
                );
            } catch (error) {
                console.log('⚠️ Nome não foi preenchido automaticamente');
            }
            
            // Extrair dados específicos do NIF
            const dadosNIF = await this.page.evaluate(() => {
                const statusElement = document.querySelector('#nif_tipo_nif_info');
                const cor = statusElement ? window.getComputedStyle(statusElement).color : '';
                
                return {
                    nif: document.querySelector('#nif')?.value || '',
                    nome: document.querySelector('#nome')?.value || '',
                    statusValidacao: statusElement?.textContent?.trim() || '',
                    sucesso: cor.includes('green') || cor.includes('rgb(0, 128, 0)')
                };
            });
            
            console.log(`✅ NIF validado - Sucesso: ${dadosNIF.sucesso}`);
            
            return {
                numeroInserido: nif,
                sucesso: dadosNIF.sucesso,
                dadosServidor: responseData?.data || null,
                dadosExtraidos: dadosNIF
            };
            
        } catch (error) {
            console.error('❌ Erro na validação interna do NIF:', error.message);
            return {
                numeroInserido: nif,
                sucesso: false,
                erro: error.message
            };
        }
    }

    /**
     * Valida BI internamente (sem abrir/fechar navegador)
     * @param {string} bi - Número do Bilhete de Identidade
     */
    async validarBIInterno(bi) {
        try {
            console.log(`📝 Preenchendo BI: ${bi}`);
            
            // Garantir que o campo BI está visível
            await this.garantirVisibilidadeBI();
            
            // Aguardar e preencher campo BI
            await this.aguardarElemento('#bi');
            await this.page.fill('#bi', '');
            await this.page.fill('#bi', bi);
            
            // Variável para capturar dados da resposta
            let dadosResposta = null;
            
            // Configurar interceptação da resposta
            const responseHandler = async (response) => {
                if (response.url().includes('/actions/bi.ajcall.php')) {
                    try {
                        dadosResposta = await response.json();
                        console.log('📡 Dados BI capturados no ValidadorCompleto:', JSON.stringify(dadosResposta, null, 2));
                    } catch (error) {
                        console.log('⚠️ Erro ao processar resposta BI interno:', error.message);
                        try {
                            const textResponse = await response.text();
                            if (textResponse) {
                                dadosResposta = JSON.parse(textResponse);
                            }
                        } catch (parseError) {
                            console.log('❌ Não foi possível processar resposta BI interno');
                        }
                    }
                }
            };
            
            // Adicionar listener
            this.page.on('response', responseHandler);
            
            try {
                // Clicar no botão validar BI
                await this.page.click('a.btn.btn-default[onclick="validarBI();"]');
                
                // Aguardar um tempo para a resposta
                await this.page.waitForTimeout(3000);
                
                // Aguardar até ter dados ou timeout
                let tentativas = 0;
                while (!dadosResposta && tentativas < 10) {
                    await this.page.waitForTimeout(1000);
                    tentativas++;
                }
                
                // Aguardar mudança no status
                try {
                    await this.aguardarFuncao(
                        () => {
                            const statusElement = document.querySelector('#bi_tipo_bi_info');
                            if (!statusElement) return false;
                            const texto = statusElement.textContent.trim();
                            return texto !== 'A validar documento...' && texto !== 'Valide o seu BI' && texto !== '';
                        },
                        10000
                    );
                } catch (error) {
                    console.log('⚠️ Timeout aguardando mudança no status do BI');
                }
                
            } finally {
                // Remover listener
                this.page.off('response', responseHandler);
            }
            
            // Extrair dados específicos do BI
            const dadosBI = await this.page.evaluate(() => {
                const statusElement = document.querySelector('#bi_tipo_bi_info');
                const cor = statusElement ? window.getComputedStyle(statusElement).color : '';
                
                return {
                    bi: document.querySelector('#bi')?.value || '',
                    statusValidacao: statusElement?.textContent?.trim() || '',
                    sucesso: cor.includes('green') || cor.includes('rgb(0, 128, 0)')
                };
            });
            
            console.log(`✅ BI validado - Sucesso: ${dadosBI.sucesso}`);
            
            return {
                numeroInserido: bi,
                sucesso: dadosBI.sucesso,
                dadosServidor: dadosResposta?.data || null,
                dadosExtraidos: dadosBI
            };
            
        } catch (error) {
            console.error('❌ Erro na validação interna do BI:', error.message);
            return {
                numeroInserido: bi,
                sucesso: false,
                erro: error.message
            };
        }
    }

    /**
     * Garante que o campo BI está visível
     */
    async garantirVisibilidadeBI() {
        try {
            const biVisivel = await this.page.isVisible('#bi');
            
            if (!biVisivel) {
                console.log('📋 Tornando campo BI visível...');
                
                const checkbox = await this.page.locator('#cidadao_estrangeiro');
                if (await checkbox.isVisible()) {
                    const isChecked = await checkbox.isChecked();
                    if (isChecked) {
                        await checkbox.uncheck();
                    }
                }
                
                await this.aguardarElemento('#bi', 5000);
            }
            
            return true;
        } catch (error) {
            console.log('⚠️ Problema com visibilidade do campo BI:', error.message);
            return false;
        }
    }

    /**
     * Exibe resumo da validação completa
     * @param {object} resultado - Resultado da validação
     */
    exibirResumo(resultado) {
        console.log('\n📋 RESUMO DA VALIDAÇÃO COMPLETA');
        console.log('='.repeat(50));
        
        if (resultado.nif) {
            console.log(`\n🔍 NIF: ${resultado.nif.numeroInserido}`);
            console.log(`   Status: ${resultado.nif.sucesso ? '✅ VÁLIDO' : '❌ INVÁLIDO'}`);
            
            if (resultado.nif.dadosExtraidos?.nome) {
                console.log(`   Nome: ${resultado.nif.dadosExtraidos.nome}`);
            }
        }
        
        if (resultado.bi) {
            console.log(`\n🔍 BI: ${resultado.bi.numeroInserido}`);
            console.log(`   Status: ${resultado.bi.sucesso ? '✅ VÁLIDO' : '❌ INVÁLIDO'}`);
        }
        
        console.log(`\n📊 Resultado Geral: ${resultado.sucesso ? '✅ SUCESSO' : '❌ FALHA'}`);
        console.log(`Data/Hora: ${new Date(resultado.timestamp).toLocaleString('pt-BR')}`);
    }
}

// Funções utilitárias para facilitar o uso
async function validarNIF(nif, options = {}) {
    if (!nif) {
        throw new Error('NIF é obrigatório!');
    }
    
    const validador = new ValidadorNIF();
    return await validador.validar(nif, options);
}

async function validarBI(bi, options = {}) {
    if (!bi) {
        throw new Error('BI é obrigatório!');
    }
    
    const validador = new ValidadorBI();
    return await validador.validar(bi, options);
}

async function validarCompleto(nif, bi, options = {}) {
    if (!nif && !bi) {
        throw new Error('Pelo menos um documento (NIF ou BI) é obrigatório!');
    }
    
    const validador = new ValidadorCompleto();
    return await validador.validar(nif, bi, options);
}

async function validarMultiplosNIFs(nifs, options = {}) {
    const validador = new ValidadorNIF();
    return await validador.validarMultiplos(nifs, options);
}

async function validarMultiplosBIs(bis, options = {}) {
    const validador = new ValidadorBI();
    return await validador.validarMultiplos(bis, options);
}

// Exportar classes e funções
module.exports = {
    ValidadorBase,
    ValidadorNIF,
    ValidadorBI,
    ValidadorCompleto,
    validarNIF,
    validarBI,
    validarCompleto,
    validarMultiplosNIFs,
    validarMultiplosBIs
};