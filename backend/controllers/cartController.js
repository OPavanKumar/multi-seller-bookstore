const { validationResult } = require('express-validator');
const db = require('../models/database');

const getCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const [cartItems] = await db.execute(`
            SELECT c.*, b.title, b.price, b.image_url, b.stock, u.name as seller_name
            FROM cart c
            JOIN books b ON c.book_id = b.id
            JOIN users u ON b.seller_id = u.id
            WHERE c.buyer_id = ?
            ORDER BY c.created_at DESC
        `, [userId]);

        // Calculate total
        const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        res.json({ 
            cartItems,
            total: parseFloat(total.toFixed(2)),
            count: cartItems.length
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const addToCart = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { book_id, quantity = 1 } = req.body;
        const buyer_id = req.user.id;

        // Check if book exists and has stock
        const [books] = await db.execute(
            'SELECT * FROM books WHERE id = ?',
            [book_id]
        );

        if (books.length === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }

        if (books[0].stock < quantity) {
            return res.status(400).json({ error: 'Insufficient stock' });
        }

        // Check if item already in cart
        const [existingItems] = await db.execute(
            'SELECT * FROM cart WHERE buyer_id = ? AND book_id = ?',
            [buyer_id, book_id]
        );

        if (existingItems.length > 0) {
            // Update quantity
            const newQuantity = existingItems[0].quantity + quantity;
            if (books[0].stock < newQuantity) {
                return res.status(400).json({ error: 'Insufficient stock for requested quantity' });
            }

            await db.execute(
                'UPDATE cart SET quantity = ? WHERE buyer_id = ? AND book_id = ?',
                [newQuantity, buyer_id, book_id]
            );
        } else {
            // Add new item
            await db.execute(
                'INSERT INTO cart (buyer_id, book_id, quantity) VALUES (?, ?, ?)',
                [buyer_id, book_id, quantity]
            );
        }

        res.status(201).json({ message: 'Item added to cart successfully' });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const updateCartItem = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const { quantity } = req.body;
        const buyer_id = req.user.id;

        if (quantity <= 0) {
            return res.status(400).json({ error: 'Quantity must be greater than 0' });
        }

        // Check if cart item exists and belongs to user
        const [cartItems] = await db.execute(
            'SELECT c.*, b.stock FROM cart c JOIN books b ON c.book_id = b.id WHERE c.id = ? AND c.buyer_id = ?',
            [id, buyer_id]
        );

        if (cartItems.length === 0) {
            return res.status(404).json({ error: 'Cart item not found' });
        }

        if (cartItems[0].stock < quantity) {
            return res.status(400).json({ error: 'Insufficient stock' });
        }

        await db.execute(
            'UPDATE cart SET quantity = ? WHERE id = ? AND buyer_id = ?',
            [quantity, id, buyer_id]
        );

        res.json({ message: 'Cart item updated successfully' });
    } catch (error) {
        console.error('Update cart item error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const removeFromCart = async (req, res) => {
    try {
        const { id } = req.params;
        const buyer_id = req.user.id;

        const [result] = await db.execute(
            'DELETE FROM cart WHERE id = ? AND buyer_id = ?',
            [id, buyer_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Cart item not found' });
        }

        res.json({ message: 'Item removed from cart successfully' });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const clearCart = async (req, res) => {
    try {
        const buyer_id = req.user.id;

        await db.execute('DELETE FROM cart WHERE buyer_id = ?', [buyer_id]);

        res.json({ message: 'Cart cleared successfully' });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart
};