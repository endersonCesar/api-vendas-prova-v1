# Sistema de Logs Estruturados com Winston

## Configuração

O sistema de logs está configurado em `/src/config/logger.js` e utiliza o Winston para logs estruturados.

## Níveis de Log

- **error**: Erros críticos
- **warn**: Avisos
- **info**: Informações gerais
- **http**: Requisições HTTP
- **debug**: Debug (desenvolvimento)

## Arquivos de Log

Os logs são salvos em `/logs/`:
- `error.log` - Apenas erros
- `combined.log` - Todos os logs
- `http.log` - Requisições HTTP
- Console (desenvolvimento)

## Como Usar

### Importar o logger

```javascript
const { logInfo, logError, logWarn, logDebug } = require('./config/logger');
```

### Exemplos de uso

#### Log de informação
```javascript
logInfo('Produto criado com sucesso', { 
    service: 'PRODUCT_CONTROLLER',
    productId: product.id,
    sku: product.sku
});
```

#### Log de erro
```javascript
logError('Erro ao criar produto', error, { 
    service: 'PRODUCT_REPOSITORY',
    payload: payload
});
```

#### Log de aviso
```javascript
logWarn('Estoque baixo detectado', { 
    service: 'PRODUCT_SERVICE',
    productId: product.id,
    stockQty: product.stock_qty
});
```

#### Log de debug
```javascript
logDebug('Validando payload', { 
    service: 'PRODUCT_SERVICE',
    payload: payload
});
```

## Middleware HTTP Logger

O middleware `httpLogger` registra automaticamente todas as requisições HTTP:

```javascript
const { httpLogger } = require('./config/logger');
app.use(httpLogger);
```

### Informações registradas:
- Método HTTP
- URL
- Status code
- Duração da requisição
- IP do cliente
- User-Agent
- Idempotency-Key (se presente)

## Formato dos Logs

### JSON (arquivos)
```json
{
  "timestamp": "2025-10-29 15:30:45",
  "level": "info",
  "message": "Produto criado com sucesso",
  "service": "PRODUCT_CONTROLLER",
  "productId": "123",
  "sku": "SKU0001"
}
```

### Console (desenvolvimento)
```
2025-10-29 15:30:45 [info] [PRODUCT_CONTROLLER]: Produto criado com sucesso {"productId":"123","sku":"SKU0001"}
```

## Configuração de Nível de Log

Defina a variável de ambiente `LOG_LEVEL` no arquivo `.env`:

```
LOG_LEVEL=debug  # Para desenvolvimento
LOG_LEVEL=info   # Para produção
```

## Rotação de Logs

Os logs são automaticamente rotacionados quando atingem 5MB. São mantidos até 5 arquivos de cada tipo.

## Boas Práticas

1. **Sempre inclua o campo `service`** para identificar a origem do log
2. **Use metadados estruturados** ao invés de interpolar valores na mensagem
3. **Não logue informações sensíveis** (senhas, tokens, dados pessoais)
4. **Use o nível apropriado**: error para erros, info para eventos importantes, debug para desenvolvimento
5. **Seja descritivo nas mensagens** mas conciso

### ✅ BOM
```javascript
logInfo('Pedido criado com sucesso', {
    service: 'ORDER_CONTROLLER',
    orderId: order.id,
    customerId: order.customer_id,
    totalAmount: order.total_amount
});
```

### ❌ RUIM
```javascript
console.log(`Pedido ${order.id} criado para cliente ${order.customer_id} com total ${order.total_amount}`);
```
