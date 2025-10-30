const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { logInfo, logError } = require('../../config/logger');
const serializeOrder = (obj) => {
    if (Array.isArray(obj)) {
        return obj.map(serializeOrder);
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
                    return [key, serializeOrder(value)];
                }
                return [key, value];
            })
        );
    }
    return obj;
};

const idempotencyCache = new Map();

exports.create = async (payload, idempotencyKey) => {
    try {
        logInfo('Criando pedido', { service: 'ORDER_REPOSITORY', payload, idempotencyKey });

        if (idempotencyKey) {
            const existingOrder = idempotencyCache.get(idempotencyKey);
            if (existingOrder) {
                logInfo('Pedido já existe (idempotência)', { service: 'ORDER_REPOSITORY', payload: existingOrder });
                return {
                    validado: true,
                    dados: serializeOrder([existingOrder]),
                    erro: {},
                    isDuplicate: true
                };
            }
        }

        const { customerId, items, status = 'pending' } = payload;

        if (!items || items.length === 0) {
            return {
                validado: false,
                erro: { mensagem: 'Pedido deve conter ao menos um item' }
            };
        }

        const result = await prisma.$transaction(async (tx) => {
            const productIds = items.map(item => BigInt(item.productId));
            const products = await tx.products.findMany({
                where: {
                    id: { in: productIds },
                    is_active: true
                }
            });


            if (products.length !== items.length) {
                throw new Error('Um ou mais produtos não foram encontrados ou estão inativos');
            }
            let totalAmount = 0;
            const itemsToCreate = [];

            for (const item of items) {
                const product = products.find(p => p.id === BigInt(item.productId));

                if (!product) {
                    throw new Error(`Produto ${item.productId} não encontrado`);
                }
                if (product.stock_qty < item.quantity) {
                    throw new Error(`Estoque insuficiente para o produto ${product.name}. Disponível: ${product.stock_qty}, Solicitado: ${item.quantity}`);
                }

                const unitPrice = parseFloat(product.price.toString());
                const lineTotal = unitPrice * item.quantity;
                totalAmount += lineTotal;

                itemsToCreate.push({
                    product_id: BigInt(item.productId),
                    unit_price: unitPrice,
                    quantity: item.quantity

                });


                await tx.products.update({
                    where: { id: BigInt(item.productId) },
                    data: {
                        stock_qty: {
                            decrement: item.quantity
                        }
                    }
                });
            }

            const order = await tx.orders.create({
                data: {
                    customer_id: BigInt(customerId),
                    total_amount: Math.round(totalAmount * 100),
                    status: status
                }
            });
            const orderItems = await tx.order_items.createMany({
                data: itemsToCreate.map(item => ({
                    ...item,
                    order_id: order.id
                }))
            });

            const fullOrder = await tx.orders.findUnique({
                where: { id: order.id },
                include: {
                    order_items: {
                        include: {
                            products: true
                        }
                    },
                    customers: true
                }
            });

            if (idempotencyKey) {
                idempotencyCache.set(idempotencyKey, fullOrder);
                setTimeout(() => idempotencyCache.delete(idempotencyKey), 24 * 60 * 60 * 1000);
            }

            return fullOrder;
        });

        return {
            validado: true,
            dados: serializeOrder([result]),
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao criar pedido', { service: 'ORDER_REPOSITORY', payload: erro });
        if (erro.code === 'P2025' || erro.message?.includes('não encontrado')) {
            return {
                validado: false,
                erro: { mensagem: erro.message || 'Cliente não encontrado' }
            };
        }
        if (erro.message?.includes('Estoque insuficiente') || erro.message?.includes('não foram encontrados')) {
            return {
                validado: false,
                erro: { mensagem: erro.message }
            };
        }

        return {
            validado: false,
            erro: { mensagem: 'Erro ao criar pedido' }
        };
    } finally {
        await prisma.$disconnect();
    }
};

exports.findAll = async (payload = {}) => {
    try {
        logInfo('Buscando pedidos com filtros', { service: 'ORDER_REPOSITORY', payload });
        const { id, customerId, status } = payload;

        const where = {};

        if (id) {
            where.id = BigInt(id);
        }

        if (customerId) {
            where.customer_id = BigInt(customerId);
        }

        if (status) {
            where.status = status;
        }

        const orders = await prisma.orders.findMany({
            where,
            include: {
                order_items: {
                    include: {
                        products: true
                    }
                },
                customers: true
            },
            orderBy: {
                created_at: 'desc'
            }
        });

        return {
            validado: true,
            dados: serializeOrder(orders),
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao buscar pedidos', { service: 'ORDER_REPOSITORY', payload: erro });
        return {
            validado: false,
            dados: [],
            erro: { mensagem: 'Erro ao buscar pedidos' }
        };
    } finally {
        await prisma.$disconnect();
    }
};

exports.update = async (id, payload) => {
    try {
        logInfo('Atualizando pedido', { service: 'ORDER_REPOSITORY', id, payload });
        const { status } = payload;

        const data = {};

        if (status !== undefined) data.status = status;

        const order = await prisma.orders.update({
            where: { id: BigInt(id) },
            data,
            include: {
                order_items: {
                    include: {
                        products: true
                    }
                },
                customers: true
            }
        });

        return {
            validado: true,
            dados: serializeOrder([order]),
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao atualizar pedido', { service: 'ORDER_REPOSITORY', payload: erro });
        return {
            validado: false,
            erro: erro.code === 'P2025' ? { mensagem: 'Pedido não encontrado' } : { mensagem: 'Erro ao atualizar pedido' }
        };
    } finally {
        await prisma.$disconnect();
    }
};

exports.delete = async (payload) => {
    try {
        const { id } = payload;
        logInfo('Deletando pedido', { service: 'ORDER_REPOSITORY', id });
        await prisma.$transaction(async (tx) => {
            await tx.order_items.deleteMany({
                where: { order_id: BigInt(id) }
            });

            await tx.orders.delete({
                where: { id: BigInt(id) }
            });
        });

        return {
            validado: true,
            dados: [{ id, message: 'Pedido deletado com sucesso' }],
            erro: {}
        };
    } catch (erro) {
        logError('Erro ao deletar pedido', { service: 'ORDER_REPOSITORY', payload: erro });

        return {
            validado: false,
            erro: erro.code === 'P2025' ? { mensagem: 'Pedido não encontrado' } : { mensagem: 'Erro ao deletar pedido' }
        };

    } finally {
        await prisma.$disconnect();
    }
};
