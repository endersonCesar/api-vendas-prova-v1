# API Vendas - Sistema de E-commerce

Uma API REST completa para gerenciamento de vendas com funcionalidades avançadas de e-commerce, incluindo produtos, clientes e pedidos com transações atômicas, validação de estoque e idempotência.

## 🚀 Características

- **CRUD Completo**: Produtos, Clientes e Pedidos
- **Transações Atômicas**: Criação de pedidos com validação de estoque
- **Idempotência**: Suporte a headers `Idempotency-Key` para evitar duplicação
- **Logs Estruturados**: Sistema de logging com Winston
- **Validação de Estoque**: Verificação automática e decremento de estoque
- **Seed de Dados**: População automática com 20 produtos, 10 clientes e 5 pedidos de exemplo
- **Containerização**: Deploy completo com Docker e Docker Compose

## 🛠️ Tecnologias

- **Node.js** 20+ 
- **Express.js** 5.1.0
- **Prisma ORM** 6.18.0
- **PostgreSQL** 15
- **Winston** (Logging estruturado)
- **Docker** & **Docker Compose**

## 📋 Pré-requisitos

- Docker 20.10+
- Docker Compose 2.0+
- Git

## 🐳 Instalação e Execução com Docker

### 1. Clone o repositório

```bash
git clone <url-do-repositorio>
cd api-vendas
```

### 2. Configurar rede Docker (se necessário)

Se você já possui um container PostgreSQL rodando, conecte-o à rede:

```bash
# Criar rede externa
docker network create vendas-network

# Conectar container PostgreSQL existente (substitua 'vendas-db' pelo nome do seu container)
docker network connect vendas-network vendas-db
```

### 3. Executar a aplicação

```bash
# Construir e iniciar os containers
docker compose up --build -d

# Visualizar logs em tempo real
docker compose logs -f api-vendas
```

### 4. Verificar se está funcionando

A aplicação estará disponível em: `http://localhost:3033`

```bash
# Testar conexão
curl http://localhost:3033/products

# Verificar logs
docker compose logs api-vendas
```

## 📊 Estrutura do Banco de Dados

O sistema utiliza PostgreSQL com as seguintes tabelas:

- **customers**: Clientes com validação de email/documento únicos
- **products**: Produtos com SKU único e controle de estoque
- **orders**: Pedidos com status e relacionamento com clientes
- **order_items**: Itens dos pedidos com quantidade e preços

### Schema Database
```
Schema: vendas
Tabelas:
- customers (id, name, email, document)
- products (id, name, sku, price, stock_quantity, category)
- orders (id, customer_id, total_amount, status, created_at)
- order_items (id, order_id, product_id, quantity, unit_price)
```

## 🔗 Endpoints da API

### Produtos
- `GET /products` - Listar todos os produtos
- `GET /products/:id` - Buscar produto por ID
- `POST /products` - Criar novo produto
- `PUT /products/:id` - Atualizar produto
- `DELETE /products/:id` - Deletar produto (soft delete)

### Clientes
- `GET /customers` - Listar todos os clientes
- `GET /customers/:id` - Buscar cliente por ID
- `POST /customers` - Criar novo cliente
- `PUT /customers/:id` - Atualizar cliente
- `DELETE /customers/:id` - Deletar cliente

### Pedidos
- `GET /orders` - Listar todos os pedidos
- `GET /orders/:id` - Buscar pedido por ID
- `POST /orders` - Criar novo pedido (com validação de estoque e idempotência)

## 💡 Funcionalidades Avançadas

### Idempotência
Use o header `Idempotency-Key` para evitar duplicação de pedidos:

```bash
curl -X POST http://localhost:3033/orders \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: unique-key-123" \
  -d '{
    "customer_id": 1,
    "items": [
      {"product_id": 1, "quantity": 2},
      {"product_id": 2, "quantity": 1}
    ]
  }'
```

### Validação de Estoque
Os pedidos são criados em transações atômicas com:
- Verificação de existência dos produtos
- Validação de estoque disponível
- Decremento automático de estoque
- Rollback em caso de erro

### Logs Estruturados
Todos os logs são estruturados em JSON e salvos em:
- Console (desenvolvimento)
- Arquivo `logs/app.log` (rotação 5MB, 5 arquivos)
- Arquivo `logs/error.log` (apenas erros)

## 🗃️ Dados de Exemplo (Seed)

O sistema popula automaticamente o banco com:
- **20 produtos** de diferentes categorias (Eletrônicos, Roupas, Livros, Alimentos, Brinquedos)
- **10 clientes** com dados fictícios
- **5 pedidos** de exemplo com diferentes status

## 🔧 Comandos Docker Úteis

```bash
# Ver logs da aplicação
docker compose logs -f api-vendas

# Parar containers
docker compose down

# Reconstruir e reiniciar
docker compose up --build -d

# Executar comando dentro do container
docker compose exec api-vendas bash

# Ver status dos containers
docker compose ps

# Limpar volumes (cuidado: remove dados)
docker compose down -v
```

## 🔍 Troubleshooting

### Container não inicia
```bash
# Verificar logs de erro
docker compose logs api-vendas

# Verificar se a rede existe
docker network ls | grep vendas-network
```

### Erro de conexão com banco
```bash
# Verificar se o container PostgreSQL está rodando
docker ps | grep postgres

# Conectar container à rede
docker network connect vendas-network <nome-container-postgres>
```

### Seed não executa
```bash
# Executar seed manualmente
docker compose exec api-vendas npm run seed

# Verificar estrutura do banco
docker compose exec api-vendas npx prisma studio
```

## 📝 Variáveis de Ambiente

O container já está configurado com as variáveis necessárias:

```env
DB_USER=postgres
DB_PASSWORD=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKB
DB_HOST=vendas-db
DB_PORT=5432
DB_NAME=vendas_db
DATABASE_URL=postgresql://postgres:MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKB@vendas-db:5432/vendas_db?schema=vendas
ENVIRONMENT=production
NODE_ENV=production
LOG_LEVEL=info
TZ=America/Campo_Grande
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença ISC.

---

**Desenvolvido com ❤️ usando Node.js, Prisma e Docker**