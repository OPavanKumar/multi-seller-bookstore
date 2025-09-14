const express = require('express');
const { body } = require('express-validator');
const { authMiddleware, requireRole } = require('../middleware/auth');
const { 
    getAllBooks, 
    getBook, 
    getSellerBooks, 
    addBook, 
    updateBook, 
    deleteBook 
} = require('../controllers/bookController');

const router = express.Router();

// Validation rules
const bookValidation = [
    body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required and must be less than 200 characters'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
    body('image_url').optional().isURL().withMessage('Image URL must be a valid URL')
];

// Public routes
router.get('/', getAllBooks);
router.get('/:id', getBook);

// Protected routes
router.get('/seller/:sellerId', authMiddleware, getSellerBooks);
router.post('/', authMiddleware, requireRole('seller'), bookValidation, addBook);
router.put('/:id', authMiddleware, requireRole('seller'), bookValidation, updateBook);
router.delete('/:id', authMiddleware, requireRole('seller'), deleteBook);

module.exports = router;