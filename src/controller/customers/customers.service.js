const { create, findAll, update, delete: deleteClient } = require('../../repositories/customers/customers.repositories');
const { OPERACAO_RESPONSE } = require('../../enums/enums');
const { logInfo, logError } = require('../../config/logger');
const { log } = require('winston');
exports.create = async (payload) => {
    const { dados, validado: dadosCadastrados, erro } = await create(payload);
    logInfo('Requisição de criação de cliente recebida', {
        service: 'CUSTOMER_SERVICE',
        payload: { dadosCadastrados, erro }
    });

    if (!dadosCadastrados) {
        logError('Falha ao cadastrar cliente', { service: 'CUSTOMER_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao cadastrar cliente",
            data: null
        };
    }
    logInfo('Cliente cadastrado com sucesso', { service: 'CUSTOMER_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: null,
        data: dados
    };
}

exports.search = async (payload) => {
    const { dados, validado: dadosBuscados, erro } = await findAll(payload);

    logInfo(' Resultado da busca', {
        service: 'CUSTOMER_SERVICE',
        payload: { dadosBuscados, erro }
    });
    if (!dadosBuscados) {
        logError('Falha ao buscar cliente', { service: 'CUSTOMER_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao buscar cliente",
            data: null
        };
    }
    logInfo('Busca de cliente realizada com sucesso', { service: 'CUSTOMER_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: null,
        data: dados
    };
}

exports.update = async (id, payload) => {
    const { dados, validado: dadosAtualizados, erro } = await update(id, payload);
    logInfo(' Resultado da edicao', {
        service: 'CUSTOMER_SERVICE',
        payload: { dadosAtualizados, erro }
    });
    if (!dadosAtualizados) {
        logError('Falha ao editar cliente', { service: 'CUSTOMER_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao editar cliente",
            data: null
        };
    }
    logInfo('Cliente editado com sucesso', { service: 'CUSTOMER_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: null,
        data: dados
    };
}

exports.delete = async (payload) => {
    const { dados, validado: dadosDeletados, erro } = await deleteClient(payload);
    logInfo('Resultado da deleção', {
        service: 'CUSTOMER_SERVICE',
        payload: { dadosDeletados, erro }
    });
    if (!dadosDeletados) {
        logError('Falha ao deletar cliente', { service: 'CUSTOMER_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao deletar cliente",
            data: null
        };
    }
    logInfo('Cliente deletado com sucesso', { service: 'CUSTOMER_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: null,
        data: dados
    };
}