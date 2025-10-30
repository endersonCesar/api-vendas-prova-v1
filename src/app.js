
const bodyParser = require('body-parser');
const cors = require('cors');
const express = require('express');
const { httpLogger } = require('./config/logger');

const corsOptions = { origin: '*' };

const app = express();

app.use(httpLogger);

app.use(
    express.urlencoded({
        limit: '50mb',
        extended: true,
        parameterLimit: 60000,
    }),
);
app.use(express.json({ limit: '50mb' }));
app.use(express.json({ type: 'application/vnd.api+json' }));
app.use(cors(corsOptions));
app.use(bodyParser.urlencoded({ extended: false }));
const productsRoute = require('./routes/products/products.route');
const customersRoute = require('./routes/customers/customers.route');
const ordersRoute = require('./routes/orders/orders.routes');

const homeRoute = require('./routes/home/home.route');
app.use(homeRoute);
app.use('/products', productsRoute);
app.use('/customers', customersRoute);
app.use('/orders', ordersRoute);

module.exports = app;