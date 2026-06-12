const cartKey = 'pjStoreCart';
const userKey = 'pjStoreUser';

function getCart() {
  return JSON.parse(localStorage.getItem(cartKey) || '[]');
}

function saveCart(cart) {
  localStorage.setItem(cartKey, JSON.stringify(cart));
}

function getUser() {
  return JSON.parse(localStorage.getItem(userKey) || 'null');
}

function saveUser(user) {
  localStorage.setItem(userKey, JSON.stringify(user));
}

function formatPrice(value) {
  return '£' + Number(value).toFixed(2);
}

function updateCartCount() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = total;
  });
}

function addToCart(name, price, image) {
  const cart = getCart();
  const item = cart.find(entry => entry.name === name);
  if (item) {
    item.quantity += 1;
  } else {
    cart.push({ name, price: Number(price), image, quantity: 1 });
  }
  saveCart(cart);
  updateCartCount();
  alert(`${name} added to cart.`);
}

function renderCartPage() {
  const container = document.getElementById('cartItems');
  const summary = document.getElementById('cartTotal');
  const checkoutButton = document.getElementById('checkoutButton');
  const cart = getCart();
  container.innerHTML = '';
  let total = 0;

  if (cart.length === 0) {
    container.innerHTML = '<p>Your cart is empty. Return to the store to add products.</p>';
    if (checkoutButton) checkoutButton.disabled = true;
    if (summary) summary.textContent = '£0.00';
    return;
  }

  cart.forEach((item, index) => {
    const lineTotal = item.price * item.quantity;
    total += lineTotal;
    const itemCard = document.createElement('div');
    itemCard.className = 'cart-item';
    itemCard.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div class="item-meta">
        <h3>${item.name}</h3>
        <p class="line-price">${formatPrice(item.price)} each</p>
        <p>Quantity: <strong>${item.quantity}</strong></p>
        <p class="line-price">Line total: ${formatPrice(lineTotal)}</p>
      </div>
      <div>
        <button class="remove-item button" data-index="${index}">Remove</button>
      </div>
    `;
    container.appendChild(itemCard);
  });

  if (summary) summary.textContent = formatPrice(total);
  if (checkoutButton) checkoutButton.disabled = false;
}

function handleCartActions() {
  const container = document.getElementById('cartItems');
  if (!container) return;
  container.addEventListener('click', event => {
    const remove = event.target.closest('.remove-item');
    if (!remove) return;
    const index = Number(remove.dataset.index);
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCartPage();
    updateCartCount();
  });
}

function prepareAddButtons() {
  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', () => {
      addToCart(button.dataset.name, button.dataset.price, button.dataset.image);
    });
  });
}

function handleLoginPage() {
  const user = getUser();
  const status = document.getElementById('loginStatus');
  const form = document.getElementById('loginForm');
  const logoutButton = document.getElementById('logoutButton');

  if (user && status) {
    status.textContent = `Logged in as ${user.email}`;
    if (form) form.style.display = 'none';
    if (logoutButton) logoutButton.style.display = 'inline-block';
    return;
  }

  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();
      if (!email || !password) {
        alert('Enter both email and password.');
        return;
      }
      saveUser({ email });
      if (status) status.textContent = `Logged in as ${email}`;
      form.style.display = 'none';
      if (logoutButton) logoutButton.style.display = 'inline-block';
      alert('Login successful.');
    });
  }

  if (logoutButton) {
    logoutButton.addEventListener('click', () => {
      localStorage.removeItem(userKey);
      if (status) status.textContent = 'Logged out. Please sign in again.';
      if (form) form.style.display = 'block';
      logoutButton.style.display = 'none';
    });
  }
}

function loadCheckoutPage() {
  const checkoutSummary = document.getElementById('checkoutSummary');
  const totalContainer = document.getElementById('checkoutTotal');
  const purchaseButton = document.getElementById('purchaseButton');
  const user = getUser();
  const message = document.getElementById('checkoutMessage');
  const cart = getCart();

  if (!checkoutSummary || !totalContainer || !purchaseButton) return;
  checkoutSummary.innerHTML = '';
  let total = 0;

  if (!user) {
    message.textContent = 'Please login before checking out. Go to the login page and sign in.';
    purchaseButton.disabled = true;
    if (totalContainer) totalContainer.textContent = '£0.00';
    return;
  }

  if (cart.length === 0) {
    checkoutSummary.innerHTML = '<p>Your cart is empty. Add items before checkout.</p>';
    purchaseButton.disabled = true;
    totalContainer.textContent = '£0.00';
    return;
  }

  cart.forEach(item => {
    const lineTotal = item.price * item.quantity;
    total += lineTotal;
    const line = document.createElement('div');
    line.innerHTML = `<p>${item.quantity} x ${item.name} - ${formatPrice(lineTotal)}</p>`;
    checkoutSummary.appendChild(line);
  });
  totalContainer.textContent = formatPrice(total);
  purchaseButton.disabled = false;

  purchaseButton.addEventListener('click', () => {
    localStorage.removeItem(cartKey);
    renderCartPage();
    updateCartCount();
    checkoutSummary.innerHTML = '<p>Purchase complete. Thank you for shopping at Paul Johnson\'s Store.</p>';
    totalContainer.textContent = '£0.00';
    purchaseButton.disabled = true;
  });
}

window.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  prepareAddButtons();
  handleCartActions();
  handleLoginPage();
  if (document.body.classList.contains('cart') || document.body.classList.contains('checkout')) {
    renderCartPage();
  }
  if (document.body.classList.contains('checkout')) {
    loadCheckoutPage();
  }
});
