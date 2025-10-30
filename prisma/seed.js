const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Iniciando seed do banco de dados...');

    console.log('Limpando dados existentes...');
    await prisma.order_items.deleteMany();
    await prisma.orders.deleteMany();
    await prisma.products.deleteMany();
    await prisma.customers.deleteMany();

    console.log('Criando 10 clientes...');
    const customers = [];
    for (let i = 1; i <= 10; i++) {
        const customer = await prisma.customers.create({
            data: {
                name: `Cliente ${i}`,
                email: `cliente${i}@email.com`,
                document: String(10000000000 + i).padStart(11, '0')
            }
        });
        customers.push(customer);
        console.log(`Cliente criado: ${customer.name}`);
    }

    console.log('Criando 20 produtos...');
    const products = [];
    const categories = ['Eletrônicos', 'Roupas', 'Alimentos', 'Livros', 'Brinquedos'];

    for (let i = 1; i <= 20; i++) {
        const category = categories[Math.floor(Math.random() * categories.length)];
        const price = (Math.random() * 500 + 10).toFixed(2);
        const stockQty = Math.floor(Math.random() * 100) + 10;

        const product = await prisma.products.create({
            data: {
                name: `${category} - Produto ${i}`,
                sku: `SKU${String(i).padStart(4, '0')}`,
                price: parseFloat(price),
                stock_qty: stockQty,
                is_active: true
            }
        });
        products.push(product);
        console.log(`Produto criado: ${product.name} (${product.sku}) - R$ ${price} - Estoque: ${stockQty}`);
    }

    console.log(' Criando 5 pedidos de exemplo...');
    const statuses = ['pending', 'processing', 'completed', 'cancelled'];

    for (let i = 0; i < 5; i++) {
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const status = statuses[Math.floor(Math.random() * statuses.length)];


        const numItems = Math.floor(Math.random() * 3) + 1;
        const selectedProducts = [];
        for (let j = 0; j < numItems; j++) {
            selectedProducts.push(products[Math.floor(Math.random() * products.length)]);
        }

        let totalAmount = 0;
        const orderItems = selectedProducts.map(product => {
            const quantity = Math.floor(Math.random() * 3) + 1;
            const unitPrice = parseFloat(product.price.toString());
            totalAmount += unitPrice * quantity;

            return {
                product_id: product.id,
                unit_price: unitPrice,
                quantity: quantity
            };
        });

        const order = await prisma.orders.create({
            data: {
                customer_id: customer.id,
                total_amount: Math.round(totalAmount * 100),
                status: status,
                order_items: {
                    create: orderItems
                }
            },
            include: {
                order_items: true
            }
        });

        console.log(`Pedido #${order.id} criado para ${customer.name} - Total: R$ ${totalAmount.toFixed(2)} - Status: ${status} - Itens: ${order.order_items.length}`);
    }

    console.log('\nSeed concluído com sucesso!');
    console.log(`Resumo:`);
    console.log(`   - ${customers.length} clientes criados`);
    console.log(`   - ${products.length} produtos criados`);
    console.log(`   - 5 pedidos de exemplo criados`);
}

main()
    .catch((e) => {
        console.error('Erro ao executar seed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
