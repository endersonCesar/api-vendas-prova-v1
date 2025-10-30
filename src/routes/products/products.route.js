const express = require('express');
const router = express.Router();
const productsController = require('../../controller/products/products.controller');

router.post('/create', productsController.create);
router.get('/search', productsController.search);
router.patch('/update/:id', productsController.update);
router.delete('/delete/:id', productsController.delete);


module.exports = router;
