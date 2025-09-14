const express = require('express');
const { body } = require('express-validator');
const { authMiddleware, requireRole } = require('../middleware/auth');
const {
    createOrder,
    getBuyerOrders,
    getSellerOrders,
    updateOrderStatus,
    getOrderById
} = require('../controllers/orderController');

const router = express.Router();

// Validation rules
const updateStatusValidation = [
    body('status').isIn(['pending', 'shipped', 'delivered', 'cancelled']).withMessage('Invalid status')
];

// All routes require authentication
router.use(authMiddleware);

// Buyer routes
router.post('/', requireRole('buyer'), createOrder);
router.get('/buyer', requireRole('buyer'), getBuyerOrders);

// Seller routes
router.get('/seller', requireRole('seller'), getSellerOrders);
router.put('/:id/status', requireRole('seller'), updateStatusValidation, updateOrderStatus);

// Common routes
router.get('/:id', getOrderById);

module.exports = router;