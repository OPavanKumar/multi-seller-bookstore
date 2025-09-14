const { validationResult } = require('express-validator');
const db = require('../models/database');

const createOrder = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const buyer_id = req.user.id;
        const buyer_name = req.user.name;

        await connection.beginTransaction();

        // Get cart items
        const [cartItems] = await connection.execute(`
            SELECT c.*, b.price, b.stock, b.seller_id, b.title
            FROM cart c
            JOIN books b ON c.book_id = b.id
            WHERE c.buyer_id = ?
        `, [buyer_id]);

        if (cartItems.length === 0) {
            await connection.rollback();
            return res.status(400).json({ error: 'Cart is empty' });
        }

        const orderIds = [];

        // Create orders for each cart item
        for (const item of cartItems) {
            // Check stock availability
            if (item.stock < item.quantity) {
                await connection.rollback();
                return res.status(400).json({ 
                    error: `Insufficient stock for ${item.title}. Available: ${item.stock}, Requested: ${item.quantity}` 
                });
            }

            // Create order
            const total_price = item.price * item.quantity;
            const [orderResult] = await connection.execute(
                'INSERT INTO orders (buyer_id, seller_id, book_id, quantity, total_price, buyer_name, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [buyer_id, item.seller_id, item.book_id, item.quantity, total_price, buyer_name, 'pending']
            );

            orderIds.push(orderResult.insertId);

            // Update book stock
            await connection.execute(
                'UPDATE books SET stock = stock - ? WHERE id = ?',
                [item.quantity, item.book_id]
            );
        }

        // Clear cart
        await connection.execute('DELETE FROM cart WHERE buyer_id = ?', [buyer_id]);

        await connection.commit();

        res.status(201).json({
            message: 'Orders created successfully',
            orderIds
        });

    } catch (error) {
        await connection.rollback();
        console.error('Create order error:', error);
        res.status(500).json({ error: 'Server error' });
    } finally {
        connection.release();
    }
};

const getBuyerOrders = async (req, res) => {
    try {
        const buyer_id = req.user.id;

        const [orders] = await db.execute(`
            SELECT o.*, b.title, b.image_url, u.name as seller_name
            FROM orders o
            JOIN books b ON o.book_id = b.id
            JOIN users u ON o.seller_id = u.id
            WHERE o.buyer_id = ?
            ORDER BY o.created_at DESC
        `, [buyer_id]);

        res.json({ orders });
    } catch (error) {
        console.error('Get buyer orders error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const getSellerOrders = async (req, res) => {
    try {
        const seller_id = req.user.id;

        const [orders] = await db.execute(`
            SELECT o.*, b.title, b.image_url
            FROM orders o
            JOIN books b ON o.book_id = b.id
            WHERE o.seller_id = ?
            ORDER BY o.created_at DESC
        `, [seller_id]);

        res.json({ orders });
    } catch (error) {
        console.error('Get seller orders error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const { status } = req.body;
        const seller_id = req.user.id;

        const validStatuses = ['pending', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        // Check if order exists and belongs to seller
        const [orders] = await db.execute(
            'SELECT * FROM orders WHERE id = ? AND seller_id = ?',
            [id, seller_id]
        );

        if (orders.length === 0) {
            return res.status(404).json({ error: 'Order not found or access denied' });
        }

        await db.execute(
            'UPDATE orders SET status = ? WHERE id = ? AND seller_id = ?',
            [status, id, seller_id]
        );

        res.json({ message: 'Order status updated successfully' });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;
        const user_role = req.user.role;

        let query;
        let params;

        if (user_role === 'buyer') {
            query = `
                SELECT o.*, b.title, b.image_url, u.name as seller_name
                FROM orders o
                JOIN books b ON o.book_id = b.id
                JOIN users u ON o.seller_id = u.id
                WHERE o.id = ? AND o.buyer_id = ?
            `;
            params = [id, user_id];
        } else if (user_role === 'seller') {
            query = `
                SELECT o.*, b.title, b.image_url
                FROM orders o
                JOIN books b ON o.book_id = b.id
                WHERE o.id = ? AND o.seller_id = ?
            `;
            params = [id, user_id];
        }

        const [orders] = await db.execute(query, params);

        if (orders.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json({ order: orders[0] });
    } catch (error) {
        console.error('Get order by ID error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = {
    createOrder,
    getBuyerOrders,
    getSellerOrders,
    updateOrderStatus,
    getOrderById
};