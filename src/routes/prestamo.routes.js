const express = require('express');
const prestamoController = require('../controllers/prestamo.controller');

const router = express.Router();

router.get('/', prestamoController.getAll);
router.get('/:id', prestamoController.getById);
router.post('/', prestamoController.create);
router.put('/:id', prestamoController.update);
router.delete('/:id', prestamoController.remove);

module.exports = router;
