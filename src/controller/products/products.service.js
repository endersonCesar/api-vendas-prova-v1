const { create, findAll, update, delete: deleteProduct } = require('../../repositories/products/product.repositories');
const { OPERACAO_RESPONSE } = require('../../enums/enums');
const { logInfo, logError } = require('../../config/logger');
exports.create = async (payload) => {
    const { dados, validado: dadosCadastrados, erro } = await create(payload);
    logInfo('Requisição de criação de produto recebida', {
        service: 'PRODUCT_SERVICE',
        payload: { dadosCadastrados, erro }
    });
    if (!dadosCadastrados) {
        logError('Falha ao cadastrar produto', { service: 'PRODUCT_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao cadastrar produto",
            data: null
        };
    }
    logInfo('Produto cadastrado com sucesso', { service: 'PRODUCT_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: "Produto cadastrado com sucesso",
        data: dados
    };
}

exports.search = async (payload) => {
    const { dados, validado: dadosBuscados, erro } = await findAll(payload);
    logInfo(' Resultado da busca', {
        service: 'PRODUCT_SERVICE',
        payload: { dadosBuscados, erro }
    });
    if (!dadosBuscados) {
        logError('Falha ao buscar produto', { service: 'PRODUCT_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao buscar produto",
            data: null
        };
    }
    logInfo('Busca de produto realizada com sucesso', { service: 'PRODUCT_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: null,
        data: dados
    };
}

exports.update = async (id, payload) => {
    const { dados, validado: dadosAtualizados, erro } = await update(id, payload);
    logInfo('Resultado da edição', {
        service: 'PRODUCT_SERVICE',
        payload: { dadosAtualizados, erro }
    });
    if (!dadosAtualizados) {
        logError('Falha ao editar produto', { service: 'PRODUCT_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao editar produto",
            data: null
        };
    }
    logInfo('Produto editado com sucesso', { service: 'PRODUCT_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: null,
        data: dados
    };
}

exports.delete = async (payload) => {
    const { dados, validado: dadosDeletados, erro } = await deleteProduct(payload);
    logInfo('Resultado da deleção', {
        service: 'PRODUCT_SERVICE',
        payload: { dadosDeletados, erro }
    });
    if (!dadosDeletados) {
        logError('Falha ao deletar produto', { service: 'PRODUCT_SERVICE', payload: erro });
        return {
            cod_retorno: OPERACAO_RESPONSE.FALHA,
            mensagem: erro.mensagem || "Erro ao deletar produto",
            data: null
        };
    }
    logInfo('Produto deletado com sucesso', { service: 'PRODUCT_SERVICE', payload: dados });
    return {
        cod_retorno: OPERACAO_RESPONSE.SUCESSO,
        mensagem: null,
        data: dados
    };
}