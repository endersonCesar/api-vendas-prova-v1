const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { logInfo, logError } = require('../../config/logger');
const serializeProduct = (obj) => {
    if (Array.isArray(obj)) {
        return obj.map(serializeProduct);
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
                    return [key, serializeProduct(value)];
                }
                return [key, value];
            })
        );
    }
    return obj;
};

exports.create = async (payload) => {
    try {
        logInfo('Criando produto', { service: 'PRODUCT_REPOSITORY', payload });
        const { name, sku, price, stockQty, isActive } = payload;

        const product = await prisma.products.create({
            data: {
                name,
                sku,
                price,
                stock_qty: stockQty,
                is_active: isActive ?? true
            }
        });

        return {
            validado: true,
            dados: serializeProduct([product]),
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao criar produto', { service: 'PRODUCT_REPOSITORY', payload: erro });
        if (erro.code === 'P2002' && erro.meta?.target?.includes('sku')) {
            return {
                validado: false,
                erro: { mensagem: 'SKU já existe' }
            };
        }

        return {
            validado: false,
            erro: { mensagem: 'Erro ao criar produto' }
        };
    } finally {
        await prisma.$disconnect();
    }
};

exports.findAll = async (payload = {}) => {
    try {
        logInfo('Buscando produtos com filtros', { service: 'PRODUCT_REPOSITORY', payload });
        const { id, name, sku, isActive } = payload;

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

        if (sku) {
            where.sku = {
                contains: sku,
                mode: 'insensitive'
            };
        }

        if (isActive !== undefined) {
            where.is_active = isActive;
        }

        const products = await prisma.products.findMany({
            where
        });

        return {
            validado: true,
            dados: serializeProduct(products),
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao buscar produtos', { service: 'PRODUCT_REPOSITORY', payload: erro });
        return {
            validado: false,
            dados: [],
            erro: { mensagem: 'Erro ao buscar produtos' }
        };
    } finally {
        await prisma.$disconnect();
    }
};

exports.update = async (id, payload) => {
    try {
        logInfo('Atualizando produto', { service: 'PRODUCT_REPOSITORY', payload });
        const { name, sku, price, stockQty, isActive } = payload;

        const data = {};

        if (name !== undefined) data.name = name;
        if (sku !== undefined) data.sku = sku;
        if (price !== undefined) data.price = price;
        if (stockQty !== undefined) data.stock_qty = stockQty;
        if (isActive !== undefined) data.is_active = isActive;

        const product = await prisma.products.update({
            where: { id: BigInt(id) },
            data
        });

        return {
            validado: true,
            dados: serializeProduct([product]),
            erro: {}
        };
    } catch (erro) {

        logError('Erro ao atualizar produto', { service: 'PRODUCT_REPOSITORY', payload: erro });
        if (erro.code === 'P2002' && erro.meta?.target?.includes('sku')) {
            return {
                validado: false,
                erro: { mensagem: 'SKU já existe' }
            };
        }
        if (erro.code === 'P2025') {
            return {
                validado: false,
                erro: { mensagem: 'Produto não encontrado' }
            };
        }

        return {
            validado: false,
            erro: { mensagem: 'Erro ao atualizar produto' }
        };
    } finally {
        await prisma.$disconnect();
    }
};

exports.delete = async (payload) => {
    try {
        const { id } = payload;
        logInfo('Deletando produto (lógico)', { service: 'PRODUCT_REPOSITORY', payload: { id } });

        const product = await prisma.products.update({
            where: { id: BigInt(id) },
            data: { is_active: false }
        });

        return {
            validado: true,
            dados: serializeProduct([product]),
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao deletar produto', { service: 'PRODUCT_REPOSITORY', payload: erro });

        return {
            validado: false,
            erro: erro.code === 'P2025' ? { mensagem: 'Produto não encontrado' } : { mensagem: 'Erro ao deletar produto' }
        };

    } finally {
        await prisma.$disconnect();
    }
};
