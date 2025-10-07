const ValidadorBase = require('./validador-base');

/**
 * Classe especializada para validação de NIF (Número de Identificação Fiscal)
 */
class ValidadorNIF extends ValidadorBase {
    constructor() {
        super();
        this.tipoDocumento = 'NIF';
    }

    /**
     * Preenche o campo NIF
     * @param {string} nif - Número de Identificação Fiscal
     */
    async preencherNIF(nif) {
        console.log(`📝 Preenchendo NIF: ${nif}`);
        
        // Aguardar o campo estar disponível
        await this.aguardarElemento('#nif');
        
        // Limpar e preencher o campo
        await this.page.fill('#nif', '');
        await this.page.fill('#nif', nif);
        
        console.log('✅ Campo NIF preenchido');
    }

    /**
     * Executa a validação do NIF
     */
    async executarValidacao() {
        console.log('🔍 Executando validação do NIF...');
        
        // Promise para aguardar a resposta da API
        const responsePromise = this.page.waitForResponse(
            response => response.url().includes('/actions/nif.ajcall.php'),
            { timeout: 15000 }
        );
        
        // Clicar no botão validar
        await this.page.click('a.btn.btn-default[onclick="validarNIF();"]');
        
        try {
            // Aguardar a resposta da validação
            const response = await responsePromise;
            const responseData = await response.json();
            
            console.log('✅ Validação NIF executada!');
            return responseData;
            
        } catch (error) {
            console.error('❌ Timeout ou erro na validação NIF:', error.message);
            return null;
        }
    }

    /**
     * Aguarda o preenchimento automático dos dados após validação
     * @param {number} timeout - Timeout em ms
     */
    async aguardarPreenchimentoAutomatico(timeout = 10000) {
        console.log('⏳ Aguardando preenchimento automático do nome...');
        
        try {
            // Aguardar o campo nome ser preenchido (indicativo de sucesso)
            await this.aguardarFuncao(
                () => document.querySelector('#nome').value !== '',
                timeout
            );
            
            console.log('✅ Nome preenchido automaticamente');
            return true;
            
        } catch (error) {
            console.log('⚠️ Nome não foi preenchido automaticamente:', error.message);
            return false;
        }
    }

    /**
     * Extrai dados específicos da validação NIF
     */
    async extrairDadosNIF() {
        return await this.page.evaluate(() => {
            const statusElement = document.querySelector('#nif_tipo_nif_info');
            const cor = statusElement ? window.getComputedStyle(statusElement).color : '';
            
            return {
                nif: document.querySelector('#nif')?.value || '',
                nome: document.querySelector('#nome')?.value || '',
                statusValidacao: statusElement?.textContent?.trim() || '',
                corStatus: cor,
                sucesso: cor.includes('green') || cor.includes('rgb(0, 128, 0)'),
                erro: cor.includes('red') || cor.includes('rgb(255, 0, 0)'),
                indisponivel: cor.includes('orange') || cor.includes('rgb(255, 165, 0)')
            };
        });
    }

    /**
     * Valida um NIF completo
     * @param {string} nif - Número de Identificação Fiscal
     * @param {object} options - Opções de configuração
     */
    async validar(nif, options = {}) {
        if (!nif) {
            throw new Error('NIF é obrigatório!');
        }

        try {
            console.log(`🚀 Iniciando validação do NIF: ${nif}`);
            
            // Inicializar navegador
            await this.inicializar(options);
            
            // Acessar site
            await this.acessarSite();
            
            // Preencher NIF
            await this.preencherNIF(nif);
            
            // Executar validação e capturar dados
            const responseData = await this.executarValidacao();
            
            // Aguardar preenchimento automático
            await this.aguardarPreenchimentoAutomatico();
            
            // Extrair dados
            const dadosNIF = await this.extrairDadosNIF();
            const dadosGerais = await this.extrairDadosGerais();
            
            // Se não conseguimos capturar a resposta da API diretamente,
            // mas o nome foi preenchido, vamos extrair os dados do DOM
            let dadosServidor = responseData?.data || null;
            
            if (!dadosServidor && dadosNIF.sucesso) {
                // Extrair dados do DOM preenchido automaticamente
                const nome = await this.page.evaluate(() => {
                    const nomeField = document.querySelector('#nome');
                    return nomeField ? nomeField.value : null;
                });
                
                if (nome) {
                    dadosServidor = {
                        numero: nif,
                        nome: nome
                    };
                    console.log('📡 Dados extraídos do DOM:', JSON.stringify(dadosServidor, null, 2));
                }
            }
            
            // Montar resultado
            const resultado = {
                tipo: this.tipoDocumento,
                numeroInserido: nif,
                sucesso: dadosNIF.sucesso,
                dadosServidor: dadosServidor,
                dadosExtraidos: dadosNIF,
                dadosPagina: dadosGerais,
                timestamp: new Date().toISOString()
            };
            
            console.log('🎉 Validação NIF concluída com sucesso!');
            
            // Exibir resultado resumido
            this.exibirResumo(resultado);
            
            return resultado;
            
        } catch (error) {
            console.error('❌ Erro durante a validação NIF:', error.message);
            
            return {
                tipo: this.tipoDocumento,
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
     * Exibe um resumo do resultado da validação
     * @param {object} resultado - Resultado da validação
     */
    exibirResumo(resultado) {
        console.log('\n📋 RESUMO DA VALIDAÇÃO NIF');
        console.log('='.repeat(40));
        console.log(`NIF: ${resultado.numeroInserido}`);
        console.log(`Status: ${resultado.sucesso ? '✅ VÁLIDO' : '❌ INVÁLIDO'}`);
        
        if (resultado.dadosExtraidos?.nome) {
            console.log(`Nome: ${resultado.dadosExtraidos.nome}`);
        }
        
        if (resultado.dadosExtraidos?.statusValidacao) {
            console.log(`Mensagem: ${resultado.dadosExtraidos.statusValidacao}`);
        }
        
        console.log(`Data/Hora: ${new Date(resultado.timestamp).toLocaleString('pt-BR')}`);
    }

    /**
     * Valida múltiplos NIFs
     * @param {Array<string>} nifs - Array de NIFs
     * @param {object} options - Opções de configuração
     */
    async validarMultiplos(nifs, options = {}) {
        const resultados = [];
        
        console.log(`🔄 Iniciando validação de ${nifs.length} NIF(s)...`);
        
        for (let i = 0; i < nifs.length; i++) {
            const nif = nifs[i];
            console.log(`\n📋 Validando ${i + 1}/${nifs.length}: ${nif}`);
            
            try {
                const resultado = await this.validar(nif, options);
                resultados.push(resultado);
            } catch (error) {
                console.error(`❌ Erro ao validar NIF ${nif}:`, error.message);
                resultados.push({
                    tipo: this.tipoDocumento,
                    numeroInserido: nif,
                    sucesso: false,
                    erro: error.message,
                    timestamp: new Date().toISOString()
                });
            }
            
            // Pausa entre validações
            if (i < nifs.length - 1) {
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
        console.log('\n📊 RESUMO DAS VALIDAÇÕES NIF');
        console.log('='.repeat(50));
        
        resultados.forEach((resultado, index) => {
            console.log(`\n${index + 1}. NIF: ${resultado.numeroInserido}`);
            console.log(`   Status: ${resultado.sucesso ? '✅ VÁLIDO' : '❌ INVÁLIDO'}`);
            
            if (resultado.dadosExtraidos?.nome) {
                console.log(`   Nome: ${resultado.dadosExtraidos.nome}`);
            }
        });
        
        const validos = resultados.filter(r => r.sucesso).length;
        console.log(`\n📈 Total: ${resultados.length} | Válidos: ${validos} | Inválidos: ${resultados.length - validos}`);
    }
}

module.exports = ValidadorNIF;