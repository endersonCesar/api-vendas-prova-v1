const { create, findAll, update, delete: deleteOrder } = require('../../repositories/orders/orders.repositories');
const { OPERACAO_RESPONSE } = require('../../enums/enums');
const { logInfo, logError } = require('../../config/logger');

exports.create = async (payload, idempotencyKey) => {
    const { dados, validado: dadosCadastrados, erro, isDuplicate } = await create(payload, idempotencyKey);
    console.log('[ORDER SERVICE] - Resultado do cadastro', dadosCadastrados, erro);
    logInfo('Requisição de criação de pedido recebida', {
        service: 'ORDER_SERVICE',
        payload: { dadosCadastrados, erro }
    });
    if (!dadosCadastrados) {
        logError('Falha ao cadastrar pedido', { service: 'ORDER_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao cadastrar pedido",
            data: null
        };
    }
    logInfo('Pedido cadastrado com sucesso', { service: 'ORDER_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: isDuplicate ? "Pedido já foi criado anteriormente (idempotência)" : "Pedido criado com sucesso",
        data: dados
    };
}

exports.search = async (payload) => {
    const { dados, validado: dadosBuscados, erro } = await findAll(payload);
    console.log('[ORDER SERVICE] - Resultado da busca', dadosBuscados, erro);
    logInfo(' Resultado da busca', {
        service: 'ORDER_SERVICE',
        payload: { dadosBuscados, erro }
    });
    if (!dadosBuscados) {
        logError('Falha ao buscar pedido', { service: 'ORDER_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao buscar pedido",
            data: null
        };
    }
    logInfo('Busca de pedido realizada com sucesso', { service: 'ORDER_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: null,
        data: dados
    };
}

exports.update = async (id, payload) => {
    const { dados, validado: dadosAtualizados, erro } = await update(id, payload);
    logInfo(' Resultado da edicao', {
        service: 'ORDER_SERVICE',
        payload: { dadosAtualizados, erro }
    });
    if (!dadosAtualizados) {
        logError('Falha ao editar pedido', { service: 'ORDER_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao editar pedido",
            data: null
        };
    }
    logInfo('Pedido atualizado com sucesso', { service: 'ORDER_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: "Pedido atualizado com sucesso",
        data: dados
    };
}

exports.delete = async (payload) => {
    const { dados, validado: dadosDeletados, erro } = await deleteOrder(payload);
    logInfo('Resultado da deleção', {
        service: 'ORDER_SERVICE',
        payload: { dadosDeletados, erro }
    });

    if (!dadosDeletados) {
        logError('Falha ao deletar pedido', { service: 'ORDER_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao deletar pedido",
            data: null
        };
    }
    logInfo('Pedido deletado com sucesso', { service: 'ORDER_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: "Pedido deletado com sucesso",
        data: dados
    };
}