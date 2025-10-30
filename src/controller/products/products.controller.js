const { OPERACAO_RESPONSE } = require('../../enums/enums');
const produtoctsService = require('./products.service');
const { logInfo } = require('../../config/logger');

const validaResponse = (sucesso) => {
    return sucesso.cod_retorno === OPERACAO_RESPONSE.SUCESSO ? 200 : 500
};

exports.create = async (req, res) => {
    logInfo('Requisição de criação de produto recebida', {
        service: 'PRODUCT_CONTROLLER',
        payload: req.body
    });

    const payload = req.body;
    const sucesso = await produtoctsService.create(payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};
exports.search = async (req, res) => {
    logInfo('Requisição de busca de produto recebida', {
        service: 'PRODUCT_CONTROLLER',
        payload: req.query
    });
    const payload = req.query;
    const sucesso = await produtoctsService.search(payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};

exports.update = async (req, res) => {
    logInfo('Requisição de edição de produto recebida', {
        service: 'PRODUCT_CONTROLLER',
        payload: req.body
    });
    const { id } = req.params;
    const payload = req.body;
    const sucesso = await produtoctsService.update(id, payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};
exports.delete = async (req, res) => {
    logInfo('Requisição de deleção de produto recebida', {
        service: 'PRODUCT_CONTROLLER',
        payload: req.params
    });
    const payload = req.params;
    const sucesso = await produtoctsService.delete(payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};