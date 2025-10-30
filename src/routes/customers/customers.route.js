const express = require('express');
const router = express.Router();
const customersController = require('../../controller/customers/customers.controller');

router.post('/create', customersController.create);
router.get('/search', customersController.search);
router.patch('/update/:id', customersController.update);
router.delete('/delete/:id', customersController.delete);


module.exports = router;
