CREATE DATABASE bookstore_db;
USE bookstore_db;

-- Create tables
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('buyer', 'seller') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    seller_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE cart (
    id INT PRIMARY KEY AUTO_INCREMENT,
    buyer_id INT NOT NULL,
    book_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    UNIQUE KEY unique_cart_item (buyer_id, book_id)
);

CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    buyer_id INT NOT NULL,
    seller_id INT NOT NULL,
    book_id INT NOT NULL,
    quantity INT NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    buyer_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Insert sample users (passwords are hashed for 'password123')
INSERT INTO users (name, email, password, role) VALUES 
('Demo Seller', 'seller@example.com', '$2b$10$5X8JH.ScOtU1Pn0KzA3N1OgzlZZT1vP7.GzJtKCGhU5WDvLFY8rCu', 'seller'),
('Demo Buyer', 'buyer@example.com', '$2b$10$5X8JH.ScOtU1Pn0KzA3N1OgzlZZT1vP7.GzJtKCGhU5WDvLFY8rCu', 'buyer');

-- Insert sample books
INSERT INTO books (seller_id, title, description, price, stock, image_url) VALUES 
(1, 'The Great Gatsby', 'A classic American novel by F. Scott Fitzgerald', 12.99, 25, 'https://via.placeholder.com/300x400?text=The+Great+Gatsby'),
(1, 'To Kill a Mockingbird', 'A gripping tale of racial injustice by Harper Lee', 14.99, 30, 'https://via.placeholder.com/300x400?text=To+Kill+a+Mockingbird'),
(1, '1984', 'George Orwells dystopian masterpiece', 13.99, 20, 'https://via.placeholder.com/300x400?text=1984');