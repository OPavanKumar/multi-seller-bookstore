const { validationResult } = require('express-validator');
const db = require('../models/database');

const getAllBooks = async (req, res) => {
    try {
        const [books] = await db.execute(`
            SELECT b.*, u.name as seller_name 
            FROM books b 
            JOIN users u ON b.seller_id = u.id 
            WHERE b.stock > 0
            ORDER BY b.created_at DESC
        `);
        
        res.json({ books });
    } catch (error) {
        console.error('Get books error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const getBook = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [books] = await db.execute(`
            SELECT b.*, u.name as seller_name 
            FROM books b 
            JOIN users u ON b.seller_id = u.id 
            WHERE b.id = ?
        `, [id]);
        
        if (books.length === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        
        res.json({ book: books[0] });
    } catch (error) {
        console.error('Get book error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const getSellerBooks = async (req, res) => {
    try {
        const { sellerId } = req.params;
        
        // Ensure seller can only see their own books or any user can see books
        if (req.user.role === 'seller' && req.user.id != sellerId) {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const [books] = await db.execute(`
            SELECT b.*, u.name as seller_name 
            FROM books b 
            JOIN users u ON b.seller_id = u.id 
            WHERE b.seller_id = ?
            ORDER BY b.created_at DESC
        `, [sellerId]);
        
        res.json({ books });
    } catch (error) {
        console.error('Get seller books error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const addBook = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { title, description, price, stock, image_url } = req.body;
        const seller_id = req.user.id;

        const [result] = await db.execute(
            'INSERT INTO books (seller_id, title, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)',
            [seller_id, title, description, parseFloat(price), parseInt(stock), image_url]
        );

        const [newBook] = await db.execute(`
            SELECT b.*, u.name as seller_name 
            FROM books b 
            JOIN users u ON b.seller_id = u.id 
            WHERE b.id = ?
        `, [result.insertId]);

        res.status(201).json({
            message: 'Book added successfully',
            book: newBook[0]
        });
    } catch (error) {
        console.error('Add book error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const updateBook = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const { title, description, price, stock, image_url } = req.body;
        const seller_id = req.user.id;

        // Check if book exists and belongs to seller
        const [books] = await db.execute(
            'SELECT * FROM books WHERE id = ? AND seller_id = ?',
            [id, seller_id]
        );

        if (books.length === 0) {
            return res.status(404).json({ error: 'Book not found or access denied' });
        }

        await db.execute(
            'UPDATE books SET title = ?, description = ?, price = ?, stock = ?, image_url = ? WHERE id = ? AND seller_id = ?',
            [title, description, parseFloat(price), parseInt(stock), image_url, id, seller_id]
        );

        const [updatedBook] = await db.execute(`
            SELECT b.*, u.name as seller_name 
            FROM books b 
            JOIN users u ON b.seller_id = u.id 
            WHERE b.id = ?
        `, [id]);

        res.json({
            message: 'Book updated successfully',
            book: updatedBook[0]
        });
    } catch (error) {
        console.error('Update book error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const deleteBook = async (req, res) => {
    try {
        const { id } = req.params;
        const seller_id = req.user.id;

        const [result] = await db.execute(
            'DELETE FROM books WHERE id = ? AND seller_id = ?',
            [id, seller_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Book not found or access denied' });
        }

        res.json({ message: 'Book deleted successfully' });
    } catch (error) {
        console.error('Delete book error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = {
    getAllBooks,
    getBook,
    getSellerBooks,
    addBook,
    updateBook,
    deleteBook
};