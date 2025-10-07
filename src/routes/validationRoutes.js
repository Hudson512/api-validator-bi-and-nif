/**
 * Rotas de Validação - API SEPE
 * 
 * Define todas as rotas relacionadas à validação de documentos
 */

const express = require('express');
const ValidationController = require('../controllers/ValidationController');
const validationMiddleware = require('../middleware/validationMiddleware');

const router = express.Router();

// ==================================================
// STATUS DA API
// ==================================================

router.get('/status', ValidationController.getStatus);

// ==================================================
// VALIDAÇÃO INDIVIDUAL
// ==================================================

// Validar NIF
router.post('/validar/nif', 
    validationMiddleware.validateNIF,
    ValidationController.validateNIF
);

// Validar BI
router.post('/validar/bi', 
    validationMiddleware.validateBI,
    ValidationController.validateBI
);

// Validação completa (NIF + BI)
router.post('/validar/completo', 
    validationMiddleware.validateComplete,
    ValidationController.validateComplete
);

// ==================================================
// VALIDAÇÃO MÚLTIPLA
// ==================================================

// Validar múltiplos NIFs
router.post('/validar/multiplos/nif', 
    validationMiddleware.validateMultipleNIF,
    ValidationController.validateMultipleNIF
);

// Validar múltiplos BIs
router.post('/validar/multiplos/bi', 
    validationMiddleware.validateMultipleBI,
    ValidationController.validateMultipleBI
);

module.exports = router;