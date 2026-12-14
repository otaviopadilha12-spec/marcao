// URLs e métodos de leitores
const router = require('express').Router();
const c = require('./leitores.controller');

router.get('/', c.listar);
router.get('/:id', c.buscar);
router.post('/', c.criar);
router.put('/:id', c.atualizar);
router.delete('/:id', c.remover);

module.exports = router;
