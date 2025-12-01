// Add to cart functionality
function addToCart(productId) {
  fetch('/cart/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ productId, quantity: 1 })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      showNotification('Product added to cart!');
    }
  })
  .catch(err => console.error(err));
}

function addToCartWithQuantity(productId) {
  const quantity = document.getElementById('quantity').value;
  fetch('/cart/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ productId, quantity: parseInt(quantity) })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      showNotification('Product added to cart!');
      setTimeout(() => {
        window.location.href = '/cart';
      }, 1000);
    }
  })
  .catch(err => console.error(err));
}

function removeFromCart(productId) {
  fetch('/cart/remove', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ productId })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      location.reload();
    }
  })
  .catch(err => console.error(err));
}

function checkout() {
  fetch('/checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    }
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert(data.message);
      window.location.href = '/';
    } else {
      alert(data.message);
      window.location.href = '/login';
    }
  })
  .catch(err => console.error(err));
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: #28a745;
    color: white;
    padding: 1rem 2rem;
    border-radius: 5px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    z-index: 1000;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}


// Filter products by category
function filterProducts(category) {
  const products = document.querySelectorAll('.product-card');
  const buttons = document.querySelectorAll('.filter-btn');
  
  // Update active button
  buttons.forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  
  // Filter products
  products.forEach(product => {
    if (category === 'all' || product.dataset.category === category) {
      product.classList.remove('hidden');
    } else {
      product.classList.add('hidden');
    }
  });
}
