// Simple test server to verify everything works
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
  secret: 'test-secret',
  resave: false,
  saveUninitialized: false
}));

// Simple in-memory storage
const users = [];
const products = [
  { id: 1, name: 'Wireless Headphones', price: 32999, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', category: 'Electronics', description: 'Premium wireless headphones with noise cancellation' },
  { id: 2, name: 'Smart Watch', price: 35499, image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80', category: 'Electronics', description: 'Advanced fitness tracking smartwatch' },
  { id: 3, name: 'Running Shoes', price: 10799, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', category: 'Sports', description: 'Comfortable running shoes for training' },
  { id: 4, name: 'Tennis Racket', price: 15699, image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800&q=80', category: 'Sports', description: 'Professional tennis racket' },
  { id: 5, name: 'Football', price: 2899, image: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80', category: 'Sports', description: 'Official size football' },
  { id: 6, name: '4K Smart TV', price: 57999, image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&q=80', category: 'Electronics', description: '55 inch 4K Smart TV' },
  { id: 7, name: 'Camera', price: 206999, image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&q=80', category: 'Electronics', description: 'Professional mirrorless camera' },
  { id: 8, name: 'Yoga Mat', price: 4149, image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80', category: 'Sports', description: 'Premium yoga mat' },
  { id: 9, name: 'Gaming Laptop', price: 148999, image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80', category: 'Electronics', description: 'High-performance gaming laptop' },
  { id: 10, name: 'Dumbbell Set', price: 7449, image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', category: 'Sports', description: 'Adjustable dumbbell set' },
  { id: 11, name: 'Earbuds', price: 12399, image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&q=80', category: 'Electronics', description: 'Wireless earbuds with ANC' },
  { id: 12, name: 'Basketball', price: 3719, image: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=800&q=80', category: 'Sports', description: 'Official size basketball' }
];

// Routes
app.get('/', (req, res) => {
  console.log('Home page accessed');
  res.render('index', { user: req.session.user, products });
});

app.get('/product/:id', (req, res) => {
  console.log('Product page accessed:', req.params.id);
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (product) {
    res.render('product', { user: req.session.user, product });
  } else {
    res.redirect('/');
  }
});

app.get('/cart', (req, res) => {
  console.log('Cart page accessed');
  const cart = req.session.cart || [];
  const cartItems = cart.map(item => ({
    ...products.find(p => p.id === item.id),
    quantity: item.quantity
  }));
  const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  res.render('cart', { user: req.session.user, cartItems, total });
});

app.post('/cart/add', (req, res) => {
  console.log('Adding to cart:', req.body);
  const { productId, quantity } = req.body;
  if (!req.session.cart) req.session.cart = [];
  
  const existingItem = req.session.cart.find(item => item.id === parseInt(productId));
  if (existingItem) {
    existingItem.quantity += parseInt(quantity) || 1;
  } else {
    req.session.cart.push({ id: parseInt(productId), quantity: parseInt(quantity) || 1 });
  }
  
  console.log('Cart updated:', req.session.cart);
  res.json({ success: true, cartCount: req.session.cart.length });
});

app.post('/cart/remove', (req, res) => {
  console.log('Removing from cart:', req.body);
  const { productId } = req.body;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter(item => item.id !== parseInt(productId));
  }
  res.json({ success: true });
});

app.get('/login', (req, res) => {
  res.render('login', { user: req.session.user, error: null });
});

app.post('/login', (req, res) => {
  console.log('Login attempt:', req.body.email);
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    req.session.user = { email: user.email, name: user.name };
    console.log('Login successful');
    res.redirect('/');
  } else {
    console.log('Login failed');
    res.render('login', { user: null, error: 'Invalid credentials' });
  }
});

app.get('/register', (req, res) => {
  res.render('register', { user: req.session.user, error: null });
});

app.post('/register', (req, res) => {
  console.log('Registration attempt:', req.body.email);
  const { name, email, password } = req.body;
  
  if (users.find(u => u.email === email)) {
    res.render('register', { user: null, error: 'Email already exists' });
    return;
  }
  
  users.push({ name, email, password });
  req.session.user = { email, name };
  console.log('Registration successful');
  res.redirect('/');
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

app.post('/checkout', (req, res) => {
  console.log('Checkout attempt');
  if (!req.session.user) {
    res.json({ success: false, message: 'Please login first' });
    return;
  }
  
  req.session.cart = [];
  console.log('Checkout successful');
  res.json({ success: true, message: 'Order placed successfully!' });
});

app.listen(PORT, () => {
  console.log(`✅ Test server running on http://localhost:${PORT}`);
  console.log('📦 Products loaded:', products.length);
  console.log('🚀 Ready to test!');
});
