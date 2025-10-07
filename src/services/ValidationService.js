/**
 * Serviço de Validação
 * 
 * Gerencia a lógica de negócio para validação de documentos
 */

const { ValidadorCompleto, validarNIF, validarBI, validarCompleto, validarMultiplosNIFs, validarMultiplosBIs } = require('../validators/validador-documentos');

class ValidationService {
    
    /**
     * Validar NIF individual
     */
    static async validateNIF(nif, options = {}) {
        try {
            const resultado = await validarNIF(nif, options);
            
            // Garantir que temos os dados do servidor (da API) que contém o nome
            const dadosCompletos = resultado.dadosServidor || resultado.dados || {};
            
            return {
                sucesso: resultado.sucesso,
                dados: dadosCompletos,
                mensagem: resultado.mensagem || (resultado.sucesso ? 'Documento validado com sucesso' : 'Erro na validação')
            };
            
        } catch (error) {
            console.error(`Erro no service de validação NIF ${nif}:`, error);
            throw error;
        }
    }
    
    /**
     * Validar BI individual
     */
    static async validateBI(bi, options = {}) {
        try {
            const resultado = await validarBI(bi, options);
            
            // Garantir que temos os dados do servidor (da API) que contém os dados completos
            const dadosCompletos = resultado.dadosServidor || resultado.dados || {};
            
            return {
                sucesso: resultado.sucesso,
                dados: dadosCompletos,
                mensagem: resultado.mensagem || (resultado.sucesso ? 'Documento validado com sucesso' : 'Erro na validação')
            };
            
        } catch (error) {
            console.error(`Erro no service de validação BI ${bi}:`, error);
            throw error;
        }
    }
    
    /**
     * Validação completa (NIF + BI)
     */
    static async validateComplete(nif, bi, options = {}) {
        try {
            const resultado = await validarCompleto(nif, bi, options);
            
            return {
                sucesso: resultado.sucesso,
                nif: {
                    sucesso: resultado.nif?.sucesso || false,
                    dados: resultado.nif?.dadosServidor || null,
                    mensagem: resultado.nif?.mensagem || 'Erro na validação'
                },
                bi: {
                    sucesso: resultado.bi?.sucesso || false,
                    dados: resultado.bi?.dadosServidor || null,
                    mensagem: resultado.bi?.mensagem || 'Erro na validação'
                },
                mensagem: resultado.mensagem
            };
            
        } catch (error) {
            console.error(`Erro no service de validação completa NIF: ${nif}, BI: ${bi}:`, error);
            throw error;
        }
    }
    
    /**
     * Validar múltiplos NIFs
     */
    static async validateMultipleNIF(nifs, options = {}) {
        try {
            const resultado = await validarMultiplosNIFs(nifs, options);
            
            return {
                sucesso: true,
                resultados: resultado.resultados,
                resumo: resultado.resumo
            };
            
        } catch (error) {
            console.error('Erro na validação múltipla de NIFs:', error);
            throw error;
        }
    }
    
    /**
     * Validar múltiplos BIs
     */
    static async validateMultipleBI(bis, options = {}) {
        try {
            const resultado = await validarMultiplosBIs(bis, options);
            
            return {
                sucesso: true,
                resultados: resultado.resultados,
                resumo: resultado.resumo
            };
            
        } catch (error) {
            console.error('Erro na validação múltipla de BIs:', error);
            throw error;
        }
    }
}

module.exports = ValidationService;