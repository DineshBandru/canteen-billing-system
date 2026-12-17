const express = require('express');
const router = express.Router();
const { getMenuItems, createOrder, getOrderById } = require('../controllers/orderController');

// Get menu items
router.get('/menu', getMenuItems);

// Create new order
router.post('/orders', createOrder);

// Get order by ID
router.get('/orders/:id', getOrderById);

module.exports = router;
