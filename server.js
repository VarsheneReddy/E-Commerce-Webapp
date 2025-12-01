const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
  secret: 'ecommerce-secret-key',
  resave: false,
  saveUninitialized: false
}));

// In-memory data storage (simple backend)
const users = [];
const products = [
  { id: 1, name: 'Sony WH-1000XM5 Headphones', price: 32999, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', category: 'Electronics', description: 'Industry-leading noise canceling wireless headphones with premium sound quality and 30-hour battery life' },
  { id: 2, name: 'Apple Watch Series 9', price: 35499, image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80', category: 'Electronics', description: 'Advanced health and fitness tracking with always-on Retina display and ECG monitoring' },
  { id: 3, name: 'Nike Air Zoom Pegasus', price: 10799, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', category: 'Sports', description: 'Responsive cushioning running shoes for everyday training with breathable mesh upper' },
  { id: 4, name: 'Wilson Pro Tennis Racket', price: 15699, image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800&q=80', category: 'Sports', description: 'Professional grade tennis racket with enhanced control, power and vibration dampening' },
  { id: 5, name: 'Adidas Football', price: 2899, image: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80', category: 'Sports', description: 'Official size 5 football with superior grip, durability and FIFA quality certification' },
  { id: 6, name: 'Samsung 4K Smart TV 55"', price: 57999, image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&q=80', category: 'Electronics', description: 'Crystal clear 4K UHD display with smart streaming, HDR10+ and voice control' },
  { id: 7, name: 'Canon EOS R6 Camera', price: 206999, image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&q=80', category: 'Electronics', description: 'Full-frame mirrorless camera with advanced autofocus, 20fps shooting and 4K video' },
  { id: 8, name: 'Yoga Mat Premium', price: 4149, image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80', category: 'Sports', description: 'Non-slip eco-friendly yoga mat with extra cushioning and carrying strap included' },
  { id: 9, name: 'Gaming Laptop RTX 4070', price: 148999, image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80', category: 'Electronics', description: 'High-performance gaming laptop with RTX 4070 GPU, 144Hz display and RGB keyboard' },
  { id: 10, name: 'Dumbbell Set 20kg', price: 7449, image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', category: 'Sports', description: 'Adjustable dumbbell set perfect for home workouts with anti-slip grip handles' },
  { id: 11, name: 'Bluetooth Earbuds Pro', price: 12399, image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&q=80', category: 'Electronics', description: 'True wireless earbuds with active noise cancellation and 24-hour battery life' },
  { id: 12, name: 'Basketball Official Size', price: 3719, image: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=800&q=80', category: 'Sports', description: 'Professional indoor/outdoor basketball with superior grip and official NBA size' }
];

// Routes
app.get('/', (req, res) => {
  res.render('index', { user: req.session.user, products });
});

app.get('/product/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (product) {
    res.render('product', { user: req.session.user, product });
  } else {
    res.redirect('/');
  }
});

app.get('/cart', (req, res) => {
  const cart = req.session.cart || [];
  const cartItems = cart.map(item => ({
    ...products.find(p => p.id === item.id),
    quantity: item.quantity
  }));
  const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  res.render('cart', { user: req.session.user, cartItems, total });
});

app.post('/cart/add', (req, res) => {
  const { productId, quantity } = req.body;
  if (!req.session.cart) req.session.cart = [];
  
  const existingItem = req.session.cart.find(item => item.id === parseInt(productId));
  if (existingItem) {
    existingItem.quantity += parseInt(quantity) || 1;
  } else {
    req.session.cart.push({ id: parseInt(productId), quantity: parseInt(quantity) || 1 });
  }
  res.json({ success: true, cartCount: req.session.cart.length });
});

app.post('/cart/remove', (req, res) => {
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
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    req.session.user = { email: user.email, name: user.name };
    res.redirect('/');
  } else {
    res.render('login', { user: null, error: 'Invalid credentials' });
  }
});

app.get('/register', (req, res) => {
  res.render('register', { user: req.session.user, error: null });
});

app.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  
  if (users.find(u => u.email === email)) {
    res.render('register', { user: null, error: 'Email already exists' });
    return;
  }
  
  users.push({ name, email, password });
  req.session.user = { email, name };
  res.redirect('/');
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

app.post('/checkout', (req, res) => {
  if (!req.session.user) {
    res.json({ success: false, message: 'Please login first' });
    return;
  }
  
  req.session.cart = [];
  res.json({ success: true, message: 'Order placed successfully!' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
