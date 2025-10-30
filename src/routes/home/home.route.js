const express = require('express');
const router = express.Router();
const versao = 'v1.0.00';

router.get('/status', (req, res) => {
    res.status(200).send({
        message: 'api-vendas',
        version: versao,
        status: 'ok',
    });
});


module.exports = router;
