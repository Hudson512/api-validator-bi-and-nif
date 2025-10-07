/**
 * Middleware de Validação
 * 
 * Valida os dados de entrada das requisições
 */

const Joi = require('joi');

// Esquemas de validação
const schemas = {
    nif: Joi.object({
        nif: Joi.string()
            .pattern(/^\d{9,10}$/)
            .required()
            .messages({
                'string.pattern.base': 'NIF deve conter apenas 9 ou 10 dígitos',
                'any.required': 'NIF é obrigatório'
            }),
        options: Joi.object({
            headless: Joi.boolean().default(true),
            timeout: Joi.number().min(10000).max(120000).default(30000)
        }).default({})
    }),

    bi: Joi.object({
        bi: Joi.string()
            .pattern(/^\d{9}[A-Z]{2}\d{3}$/)
            .required()
            .messages({
                'string.pattern.base': 'BI deve seguir o formato: 9 dígitos + 2 letras + 3 dígitos (ex: 007076077LA049)',
                'any.required': 'BI é obrigatório'
            }),
        options: Joi.object({
            headless: Joi.boolean().default(true),
            timeout: Joi.number().min(10000).max(120000).default(30000)
        }).default({})
    }),

    complete: Joi.object({
        nif: Joi.string()
            .pattern(/^\d{9,10}$/)
            .required()
            .messages({
                'string.pattern.base': 'NIF deve conter apenas 9 ou 10 dígitos',
                'any.required': 'NIF é obrigatório'
            }),
        bi: Joi.string()
            .pattern(/^\d{9}[A-Z]{2}\d{3}$/)
            .required()
            .messages({
                'string.pattern.base': 'BI deve seguir o formato: 9 dígitos + 2 letras + 3 dígitos (ex: 007076077LA049)',
                'any.required': 'BI é obrigatório'
            }),
        options: Joi.object({
            headless: Joi.boolean().default(true),
            timeout: Joi.number().min(10000).max(120000).default(40000)
        }).default({})
    }),

    multipleNIF: Joi.object({
        nifs: Joi.array()
            .items(Joi.string().pattern(/^\d{9,10}$/))
            .min(1)
            .max(50)
            .required()
            .messages({
                'array.min': 'Deve fornecer pelo menos 1 NIF',
                'array.max': 'Máximo de 50 NIFs por requisição',
                'any.required': 'Lista de NIFs é obrigatória'
            }),
        options: Joi.object({
            headless: Joi.boolean().default(true),
            timeout: Joi.number().min(10000).max(120000).default(30000),
            delay: Joi.number().min(1000).max(10000).default(2000)
        }).default({})
    }),

    multipleBI: Joi.object({
        bis: Joi.array()
            .items(Joi.string().pattern(/^\d{9}[A-Z]{2}\d{3}$/))
            .min(1)
            .max(50)
            .required()
            .messages({
                'array.min': 'Deve fornecer pelo menos 1 BI',
                'array.max': 'Máximo de 50 BIs por requisição',
                'any.required': 'Lista de BIs é obrigatória'
            }),
        options: Joi.object({
            headless: Joi.boolean().default(true),
            timeout: Joi.number().min(10000).max(120000).default(30000),
            delay: Joi.number().min(1000).max(10000).default(2000)
        }).default({})
    })
};

// Função auxiliar para validar
const validate = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body);
        
        if (error) {
            return res.status(400).json({
                error: 'Dados inválidos',
                details: error.details.map(detail => ({
                    field: detail.path.join('.'),
                    message: detail.message
                }))
            });
        }
        
        req.body = value;
        next();
    };
};

module.exports = {
    validateNIF: validate(schemas.nif),
    validateBI: validate(schemas.bi),
    validateComplete: validate(schemas.complete),
    validateMultipleNIF: validate(schemas.multipleNIF),
    validateMultipleBI: validate(schemas.multipleBI)
};