import { getTranslation, translate, initLanguage } from './lang.js';

// ===== PRODUCTS DATA =====
const products = [
  { id: 1, category: 'candy', nameKey: 'product_candy_rosu', descKey: 'product_candy_rosu_desc', price: 18.50, img: 'https://images.pexels.com/photos/1028714/pexels-photo-1028714.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 2, category: 'candy', nameKey: 'product_candy_bar', descKey: 'product_candy_bar_desc', price: 32.00, img: 'https://images.pexels.com/photos/1414234/pexels-photo-1414234.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 3, category: 'mini', nameKey: 'product_mini_lamaie', descKey: 'product_mini_lamaie_desc', price: 12.00, img: 'https://images.pexels.com/photos/1464231/pexels-photo-1464231.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 4, category: 'mini', nameKey: 'product_ecler', descKey: 'product_ecler_desc', price: 14.50, img: 'https://images.pexels.com/photos/205961/pexels-photo-205961.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 5, category: 'tort', nameKey: 'product_tort_choc', descKey: 'product_tort_choc_desc', price: 145.00, img: 'https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 6, category: 'tort', nameKey: 'product_tort_fructe', descKey: 'product_tort_fructe_desc', price: 165.00, img: 'https://images.pexels.com/photos/1854652/pexels-photo-1854652.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 7, category: 'mini', nameKey: 'product_macaron', descKey: 'product_macaron_desc', price: 9.50, img: 'https://images.pexels.com/photos/239578/pexels-photo-239578.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 8, category: 'candy', nameKey: 'product_caramel', descKey: 'product_caramel_desc', price: 24.00, img: 'https://images.pexels.com/photos/65882/chocolate-dark-coffee-confiserie-65882.jpeg?auto=compress&cs=tinysrgb&w=400' },
];

const categoryLabels = { candy: 'cat_candy', mini: 'cat_mini', tort: 'cat_tort' };

let currentLang = localStorage.getItem('marabou_lang') || 'ro';

// ===== CART STATE =====
let cart = JSON.parse(localStorage.getItem('marabou_cart') || '[]');

function saveCart() {
  localStorage.setItem('marabou_cart', JSON.stringify(cart));
}

// ===== RENDER PRODUCTS =====
function renderProducts(filter = 'all') {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = '';
  const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);
  filtered.forEach(p => {
    const catLabel = getTranslation(categoryLabels[p.category], currentLang);
    const name = getTranslation(p.nameKey, currentLang);
    const desc = getTranslation(p.descKey, currentLang);
    const addBtn = getTranslation('cat_btn', currentLang);
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <img class="product-img" src="${p.img}" alt="${name}" loading="lazy" />
      <div class="product-body">
        <span class="product-tag">${catLabel}</span>
        <p class="product-name">${name}</p>
        <p class="product-desc">${desc}</p>
        <div class="product-footer">
          <span class="product-price">${p.price.toFixed(2)} RON</span>
          <button class="add-to-cart" data-id="${p.id}">+ ${addBtn}</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => addToCart(Number(btn.dataset.id)));
  });
}

// ===== FILTER =====
function filterProducts(cat) {
  document.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.filter === cat || (cat === 'all' && b.dataset.filter === 'all'));
  });
  renderProducts(cat);
  document.getElementById('portfolio').scrollIntoView({ behavior: 'smooth' });
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => filterProducts(btn.dataset.filter));
});

// ===== CART FUNCTIONS =====
function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  const name = getTranslation(product.nameKey, currentLang);
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  updateCartUI();
  const msg = getTranslation('msg_added_to_cart', currentLang);
  showToast(`${name} ${msg}`);
  bumpCount();
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else {
    saveCart();
    updateCartUI();
  }
}

function updateCartUI() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartTotal').textContent = total.toFixed(2) + ' RON';

  const itemsEl = document.getElementById('cartItems');
  if (cart.length === 0) {
    const emptyMsg = getTranslation('cart_empty', currentLang);
    itemsEl.innerHTML = `<p class="cart-empty">${emptyMsg}</p>`;
    return;
  }
  itemsEl.innerHTML = cart.map(item => {
    const name = getTranslation(item.nameKey, currentLang);
    return `
    <div class="cart-item" data-id="${item.id}">
      <img class="cart-item-img" src="${item.img}" alt="${name}" />
      <div class="cart-item-info">
        <div class="cart-item-name">${name}</div>
        <div class="cart-item-price">${(item.price * item.qty).toFixed(2)} RON</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" data-id="${item.id}" data-delta="-1">−</button>
        <span class="qty-display">${item.qty}</span>
        <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
      </div>
    </div>
  `;
  }).join('');

  itemsEl.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => changeQty(Number(btn.dataset.id), Number(btn.dataset.delta)));
  });
}

// ===== CART OPEN / CLOSE =====
function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);

document.getElementById('checkoutBtn').addEventListener('click', () => {
  if (cart.length === 0) {
    const emptyMsg = getTranslation('msg_cart_empty', currentLang);
    showToast(emptyMsg);
    return;
  }
  const successMsg = getTranslation('msg_order_success', currentLang);
  showToast(successMsg);
  cart = [];
  saveCart();
  updateCartUI();
  closeCart();
});

// ===== TOAST =====
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ===== CART COUNT BUMP =====
function bumpCount() {
  const el = document.getElementById('cartCount');
  el.classList.add('bump');
  setTimeout(() => el.classList.remove('bump'), 300);
}

// ===== NAVBAR SCROLL =====
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
});

// ===== FOOTER FORM =====
document.getElementById('footerForm').addEventListener('submit', e => {
  e.preventDefault();
  const formMsg = getTranslation('msg_form_sent', currentLang);
  showToast(formMsg);
  e.target.reset();
});

// ===== LANGUAGE SWITCHER =====
document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const lang = btn.dataset.lang;
    currentLang = lang;
    translate(lang);
    renderProducts('all');
    updateCartUI();
  });
});

// ===== INIT =====
initLanguage();
renderProducts('all');
updateCartUI();
