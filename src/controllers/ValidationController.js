/**
 * Controller de Validação
 * 
 * Gerencia todas as operações de validação de documentos
 */

const ValidationService = require('../services/ValidationService');
const logger = require('../utils/logger');

class ValidationController {
    
    /**
     * Status da API
     */
    static async getStatus(req, res) {
        try {
            const status = {
                status: 'online',
                timestamp: new Date().toISOString(),
                version: '2.0.0',
                services: {
                    nif: 'disponível',
                    bi: 'disponível',
                    completo: 'disponível',
                    multiplos: 'disponível'
                }
            };
            
            res.json(status);
        } catch (error) {
            logger.error('Erro ao obter status:', error);
            res.status(500).json({
                error: 'Erro interno do servidor',
                message: 'Não foi possível obter o status da API'
            });
        }
    }

    /**
     * Validar NIF individual
     */
    static async validateNIF(req, res) {
        const startTime = Date.now();
        const { nif, options } = req.body;
        const clientIP = req.ip || req.connection.remoteAddress;
        
        logger.info(`NIF - IP: ${clientIP} - Body: ${JSON.stringify(req.body)}`);
        
        try {
            console.log(`🔍 Iniciando validação NIF: ${nif}`);
            
            const resultado = await ValidationService.validateNIF(nif, options);
            const duration = Date.now() - startTime;
            
            console.log(`✅ NIF ${nif} validado - Sucesso: ${resultado.sucesso}`);
            
            const response = {
                sucesso: resultado.sucesso,
                dados: {
                    nif: nif,
                    valido: resultado.sucesso,
                    nome: resultado.dados?.nome || null,
                    dadosServidor: resultado.dados || null
                },
                mensagem: resultado.mensagem,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            };

            res.json(response);
            
        } catch (error) {
            const duration = Date.now() - startTime;
            logger.error(`Erro na validação NIF ${nif}:`, error);
            
            console.log(`❌ NIF ${nif} - Erro: ${error.message}`);
            
            res.status(500).json({
                sucesso: false,
                dados: {
                    nif: nif,
                    valido: false
                },
                mensagem: 'Erro interno na validação do NIF',
                erro: error.message,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            });
        }
    }

    /**
     * Validar BI individual
     */
    static async validateBI(req, res) {
        const startTime = Date.now();
        const { bi, options } = req.body;
        const clientIP = req.ip || req.connection.remoteAddress;
        
        logger.info(`BI - IP: ${clientIP} - Body: ${JSON.stringify(req.body)}`);
        
        try {
            console.log(`🔍 Iniciando validação BI: ${bi}`);
            
            const resultado = await ValidationService.validateBI(bi, options);
            const duration = Date.now() - startTime;
            
            console.log(`✅ BI ${bi} validado - Sucesso: ${resultado.sucesso}`);
            
            const response = {
                sucesso: resultado.sucesso,
                dados: {
                    bi: bi,
                    valido: resultado.sucesso,
                    nome: resultado.dados?.nome || null,
                    nif: resultado.dados?.nif || null,
                    data_nasc: resultado.dados?.data_nasc || null,
                    genero: resultado.dados?.genero || null,
                    pai_nome_completo: resultado.dados?.pai_nome_completo || null,
                    mae_nome_completo: resultado.dados?.mae_nome_completo || null,
                    estado_civil: resultado.dados?.estado_civil || null,
                    dadosServidor: resultado.dados || null
                },
                mensagem: resultado.mensagem,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            };

            res.json(response);
            
        } catch (error) {
            const duration = Date.now() - startTime;
            logger.error(`Erro na validação BI ${bi}:`, error);
            
            console.log(`❌ BI ${bi} - Erro: ${error.message}`);
            
            res.status(500).json({
                sucesso: false,
                dados: {
                    bi: bi,
                    valido: false
                },
                mensagem: 'Erro interno na validação do BI',
                erro: error.message,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            });
        }
    }

    /**
     * Validação completa (NIF + BI)
     */
    static async validateComplete(req, res) {
        const startTime = Date.now();
        const { nif, bi, options } = req.body;
        const clientIP = req.ip || req.connection.remoteAddress;
        
        logger.info(`COMPLETO - IP: ${clientIP} - Body: ${JSON.stringify(req.body)}`);
        
        try {
            console.log(`🔍 Iniciando validação completa - NIF: ${nif}, BI: ${bi}`);
            
            const resultado = await ValidationService.validateComplete(nif, bi, options);
            const duration = Date.now() - startTime;
            
            console.log(`✅ Validação completa - Sucesso: ${resultado.sucesso}`);
            
            const response = {
                sucesso: resultado.sucesso,
                dados: {
                    nif: {
                        numero: nif,
                        valido: resultado.nif?.sucesso || false,
                        nome: resultado.nif?.dados?.nome || null,
                        dadosServidor: resultado.nif?.dados || null
                    },
                    bi: {
                        numero: bi,
                        valido: resultado.bi?.sucesso || false,
                        nome: resultado.bi?.dados?.nome || null,
                        nif: resultado.bi?.dados?.nif || null,
                        data_nasc: resultado.bi?.dados?.data_nasc || null,
                        genero: resultado.bi?.dados?.genero || null,
                        pai_nome_completo: resultado.bi?.dados?.pai_nome_completo || null,
                        mae_nome_completo: resultado.bi?.dados?.mae_nome_completo || null,
                        estado_civil: resultado.bi?.dados?.estado_civil || null,
                        dadosServidor: resultado.bi?.dados || null
                    }
                },
                mensagem: resultado.mensagem,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            };

            res.json(response);
            
        } catch (error) {
            const duration = Date.now() - startTime;
            logger.error(`Erro na validação completa NIF: ${nif}, BI: ${bi}:`, error);
            
            console.log(`❌ Validação completa - Erro: ${error.message}`);
            
            res.status(500).json({
                sucesso: false,
                dados: {
                    nif: { numero: nif, valido: false },
                    bi: { numero: bi, valido: false }
                },
                mensagem: 'Erro interno na validação completa',
                erro: error.message,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            });
        }
    }

    /**
     * Validar múltiplos NIFs
     */
    static async validateMultipleNIF(req, res) {
        const startTime = Date.now();
        const { nifs, options } = req.body;
        const clientIP = req.ip || req.connection.remoteAddress;
        
        logger.info(`MULTIPLOS_NIF - IP: ${clientIP} - Body: ${JSON.stringify(req.body)}`);
        
        try {
            console.log(`🔍 Iniciando validação múltipla de ${nifs.length} NIFs`);
            
            const resultado = await ValidationService.validateMultipleNIF(nifs, options);
            const duration = Date.now() - startTime;
            
            const validos = resultado.resultados.filter(r => r.sucesso).length;
            console.log(`✅ Validação múltipla NIFs - ${validos}/${nifs.length} válidos`);
            
            const response = {
                sucesso: true,
                dados: {
                    total: nifs.length,
                    validos: validos,
                    invalidos: nifs.length - validos,
                    resultados: resultado.resultados.map(r => ({
                        nif: r.nif,
                        valido: r.sucesso,
                        nome: r.dados?.nome || null,
                        mensagem: r.mensagem,
                        dadosServidor: r.dados || null
                    }))
                },
                mensagem: `Validação de ${nifs.length} NIFs concluída`,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            };

            res.json(response);
            
        } catch (error) {
            const duration = Date.now() - startTime;
            logger.error(`Erro na validação múltipla NIFs:`, error);
            
            console.log(`❌ Validação múltipla NIFs - Erro: ${error.message}`);
            
            res.status(500).json({
                sucesso: false,
                dados: {
                    total: nifs.length,
                    processados: 0
                },
                mensagem: 'Erro interno na validação múltipla de NIFs',
                erro: error.message,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            });
        }
    }

    /**
     * Validar múltiplos BIs
     */
    static async validateMultipleBI(req, res) {
        const startTime = Date.now();
        const { bis, options } = req.body;
        const clientIP = req.ip || req.connection.remoteAddress;
        
        logger.info(`MULTIPLOS_BI - IP: ${clientIP} - Body: ${JSON.stringify(req.body)}`);
        
        try {
            console.log(`🔍 Iniciando validação múltipla de ${bis.length} BIs`);
            
            const resultado = await ValidationService.validateMultipleBI(bis, options);
            const duration = Date.now() - startTime;
            
            const validos = resultado.resultados.filter(r => r.sucesso).length;
            console.log(`✅ Validação múltipla BIs - ${validos}/${bis.length} válidos`);
            
            const response = {
                sucesso: true,
                dados: {
                    total: bis.length,
                    validos: validos,
                    invalidos: bis.length - validos,
                    resultados: resultado.resultados.map(r => ({
                        bi: r.bi,
                        valido: r.sucesso,
                        nome: r.dados?.nome || null,
                        nif: r.dados?.nif || null,
                        data_nasc: r.dados?.data_nasc || null,
                        genero: r.dados?.genero || null,
                        pai_nome_completo: r.dados?.pai_nome_completo || null,
                        mae_nome_completo: r.dados?.mae_nome_completo || null,
                        estado_civil: r.dados?.estado_civil || null,
                        mensagem: r.mensagem,
                        dadosServidor: r.dados || null
                    }))
                },
                mensagem: `Validação de ${bis.length} BIs concluída`,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            };

            res.json(response);
            
        } catch (error) {
            const duration = Date.now() - startTime;
            logger.error(`Erro na validação múltipla BIs:`, error);
            
            console.log(`❌ Validação múltipla BIs - Erro: ${error.message}`);
            
            res.status(500).json({
                sucesso: false,
                dados: {
                    total: bis.length,
                    processados: 0
                },
                mensagem: 'Erro interno na validação múltipla de BIs',
                erro: error.message,
                timestamp: new Date().toISOString(),
                tempoProcessamento: `${duration}ms`
            });
        }
    }
}

module.exports = ValidationController;