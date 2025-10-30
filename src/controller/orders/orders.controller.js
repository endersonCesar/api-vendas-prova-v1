
const { OPERACAO_RESPONSE } = require('../../enums/enums');
const ordersService = require('./orders.service');
const { logInfo } = require('../../config/logger');
const validaResponse = (sucesso) => {
    return sucesso.cod_retorno === OPERACAO_RESPONSE.SUCESSO ? 200 : 500
};
exports.create = async (req, res) => {

    const payload = req.body;

    logInfo('Requisição de criação de pedido recebida', {
        service: 'ORDER_CONTROLLER',
        payload
    });

    const idempotencyKey = req.headers['idempotency-key'];

    if (!idempotencyKey) {
        return res.status(400).send({
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: "Header 'Idempotency-Key' é obrigatório",
            data: null
        });
    }

    const sucesso = await ordersService.create(payload, idempotencyKey);
    return res.status(validaResponse(sucesso)).send(sucesso)
};
exports.search = async (req, res) => {

    const payload = req.query;
    logInfo('Filtros recebidos:', {
        service: 'ORDER_CONTROLLER',
        payload
    });
    const sucesso = await ordersService.search(payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};

exports.update = async (req, res) => {
    const { id } = req.params;
    const payload = req.body;
    logInfo('Requisição de edição de pedido recebida', {
        service: 'ORDER_CONTROLLER',
        payload
    });
    const sucesso = await ordersService.update(id, payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};
exports.delete = async (req, res) => {
    const payload = req.params;
    logInfo('Requisição de deleção de pedido recebida', {
        service: 'ORDER_CONTROLLER',
        payload
    });
    const sucesso = await ordersService.delete(payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};