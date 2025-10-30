
const { OPERACAO_RESPONSE } = require('../../enums/enums');
const customersService = require('./customers.service');
const { logInfo } = require('../../config/logger');
const validaResponse = (sucesso) => {
    return sucesso.cod_retorno === OPERACAO_RESPONSE.SUCESSO ? 200 : 500
};
exports.create = async (req, res) => {
    const payload = req.body;
    logInfo('Requisição de criação de cliente recebida', {
        service: 'CUSTOMER_CONTROLLER',
        payload
    });

    const sucesso = await customersService.create(payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};
exports.search = async (req, res) => {
    const payload = req.query;
    logInfo('Requisição de busca de cliente recebida', {
        service: 'CUSTOMER_CONTROLLER',
        payload
    });
    const sucesso = await customersService.search(payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};

exports.update = async (req, res) => {
    const { id } = req.params;
    const payload = req.body;

    logInfo('Requisição de edição de cliente recebida', {
        service: 'CUSTOMER_CONTROLLER',
        payload
    });

    const sucesso = await customersService.update(id, payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};
exports.delete = async (req, res) => {
    const payload = req.params;
    logInfo('Requisição de deleção de cliente recebida', {
        service: 'CUSTOMER_CONTROLLER',
        payload
    });
    const sucesso = await customersService.delete(payload);
    return res.status(validaResponse(sucesso)).send(sucesso)
};