const express = require('express');
const router = express.Router();
const ordersController = require('../../controller/orders/orders.controller');

router.post('/create', ordersController.create);
router.get('/search', ordersController.search);
router.patch('/update/:id', ordersController.update);
router.delete('/delete/:id', ordersController.delete);


module.exports = router;
