const express = require('express');
const { body } = require('express-validator');
const { authMiddleware, requireRole } = require('../middleware/auth');
const {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart
} = require('../controllers/cartController');

const router = express.Router();

// Validation rules
const addToCartValidation = [
    body('book_id').isInt({ min: 1 }).withMessage('Book ID must be a positive integer'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be a positive integer')
];

const updateCartValidation = [
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer')
];

// All cart routes require authentication and buyer role
router.use(authMiddleware);
router.use(requireRole('buyer'));

router.get('/', getCart);
router.post('/', addToCartValidation, addToCart);
router.put('/:id', updateCartValidation, updateCartItem);
router.delete('/:id', removeFromCart);
router.delete('/', clearCart);

module.exports = router;