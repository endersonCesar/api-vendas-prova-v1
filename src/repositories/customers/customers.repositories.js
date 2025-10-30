const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { logInfo, logError } = require('../../config/logger');
const serializeCustomer = (obj) => {
    if (Array.isArray(obj)) {
        return obj.map(serializeCustomer);
    }
    if (obj !== null && typeof obj === 'object') {
        if (obj.s !== undefined && obj.e !== undefined && obj.d !== undefined) {
            const digits = obj.d.join('');
            const numDigits = digits.length;
            const exponent = obj.e + 1;

            let result;
            if (exponent >= numDigits) {
                result = parseFloat(digits + '0'.repeat(exponent - numDigits));
            } else if (exponent > 0) {
                result = parseFloat(digits.slice(0, exponent) + '.' + digits.slice(exponent));
            } else {
                result = parseFloat('0.' + '0'.repeat(-exponent) + digits);
            }

            return obj.s === 1 ? result : -result;
        }

        return Object.fromEntries(
            Object.entries(obj).map(([key, value]) => {
                if (typeof value === 'bigint') {
                    return [key, value.toString()];
                }
                if (value instanceof Date) {
                    return [key, value.toISOString().split('T')[0]];
                }
                if (typeof value === 'object' && value !== null) {
                    return [key, serializeCustomer(value)];
                }
                return [key, value];
            })
        );
    }
    return obj;
};

exports.create = async (payload) => {
    try {
        logInfo('Criando cliente', { service: 'CUSTOMER_REPOSITORY', payload });
        const { name, email, document } = payload;

        const customer = await prisma.customers.create({
            data: {
                name,
                email,
                document
            }
        });

        return {
            validado: true,
            dados: serializeCustomer([customer]),
            erro: {}
        };
    } catch (erro) {

        logError('Erro ao criar cliente', { service: 'CUSTOMER_REPOSITORY', payload: erro });

        if (erro.code === 'P2002') {
            const field = erro.meta?.target?.includes('email') ? 'E-mail' : 'Documento';
            return {
                validado: false,
                erro: { mensagem: `${field} já existe` }
            };
        }

        return {
            validado: false,
            erro: { mensagem: 'Erro ao criar cliente' }
        };
    } finally {
        await prisma.$disconnect();
    }
};

exports.findAll = async (payload = {}) => {
    try {
        logInfo('Buscando clientes com filtros', { service: 'CUSTOMER_REPOSITORY', payload });
        const { id, name, email, document } = payload;

        const where = {};

        if (id) {
            where.id = BigInt(id);
        }

        if (name) {
            where.name = {
                contains: name,
                mode: 'insensitive'
            };
        }

        if (email) {
            where.email = {
                contains: email,
                mode: 'insensitive'
            };
        }

        if (document) {
            where.document = {
                contains: document,
                mode: 'insensitive'
            };
        }

        const customers = await prisma.customers.findMany({
            where
        });

        return {
            validado: true,
            dados: serializeCustomer(customers),
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao buscar clientes', { service: 'CUSTOMER_REPOSITORY', payload: erro });
        return {
            validado: false,
            dados: [],
            erro: { mensagem: 'Erro ao buscar clientes' }
        };
    } finally {
        await prisma.$disconnect();
    }
};

exports.update = async (id, payload) => {
    try {
        logInfo('Atualizando cliente', { service: 'CUSTOMER_REPOSITORY', payload: { id, ...payload } });
        const { name, email, document } = payload;

        const data = {};

        if (name !== undefined) data.name = name;
        if (email !== undefined) data.email = email;
        if (document !== undefined) data.document = document;

        const customer = await prisma.customers.update({
            where: { id: BigInt(id) },
            data
        });

        return {
            validado: true,
            dados: serializeCustomer([customer]),
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao atualizar cliente', { service: 'CUSTOMER_REPOSITORY', payload: erro });
        if (erro.code === 'P2002') {
            const field = erro.meta?.target?.includes('email') ? 'E-mail' : 'Documento';
            return {
                validado: false,
                erro: { mensagem: `${field} já existe` }
            };
        }

        if (erro.code === 'P2025') {
            return {
                validado: false,
                erro: { mensagem: 'Cliente não encontrado' }
            };
        }

        return {
            validado: false,
            erro: { mensagem: 'Erro ao atualizar cliente' }
        };
    } finally {
        await prisma.$disconnect();
    }
};

exports.delete = async (payload) => {
    try {
        const { id } = payload;
        logInfo('Deletando cliente', { service: 'CUSTOMER_REPOSITORY', payload: { id } });

        await prisma.customers.delete({
            where: { id: BigInt(id) }
        });

        return {
            validado: true,
            dados: [{ id, message: 'Cliente deletado com sucesso' }],
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao deletar cliente', { service: 'CUSTOMER_REPOSITORY', payload: erro });


        if (erro.code === 'P2025') {
            return {
                validado: false,
                erro: { mensagem: 'Cliente não encontrado' }
            };
        }

        if (erro.code === 'P2003') {
            return {
                validado: false,
                erro: { mensagem: 'Cliente não pode ser deletado pois possui pedidos associados' }
            };
        }

        return {
            validado: false,
            erro: { mensagem: 'Erro ao deletar cliente' }
        };
    } finally {
        await prisma.$disconnect();
    }
};
