/* ==========================================================================
   AEROFORM S-01 - INTERACTIVE LOGIC & E-COMMERCE ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // State Management
  const state = {
    selectedColor: 'obsidian',
    colorName: 'Obsidian Black (Carbone & Métal Noir)',
    basePrice: 499,
    originalPrice: 649,
    hasWarranty: false,
    warrantyPrice: 49,
    currentImg: 'assets/chair_obsidian.jpg',
    cart: [
      {
        id: 'aeroform-s01-obsidian',
        name: 'AEROFORM S-01 — Obsidian Black',
        price: 499,
        img: 'assets/chair_obsidian.jpg',
        quantity: 1,
        warranty: false
      }
    ]
  };

  // DOM Elements
  const header = document.getElementById('mainHeader');
  const promoBar = document.getElementById('promoBar');
  const colorOptions = document.querySelectorAll('.color-option');
  const selectedColorName = document.getElementById('selectedColorName');
  const configProductImg = document.getElementById('configProductImg');
  const configTotalPrice = document.getElementById('configTotalPrice');
  const configOriginalPrice = document.getElementById('configOriginalPrice');
  const warrantyOption = document.getElementById('warrantyOption');
  const addToCartBtn = document.getElementById('addToCartBtn');
  
  // Cart Drawer Elements
  const cartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartBody = document.getElementById('cartBody');
  const cartTotalDisplay = document.getElementById('cartTotalDisplay');
  const cartCountBadge = document.getElementById('cartCountBadge');
  const checkoutBtn = document.getElementById('checkoutBtn');
  
  // Modal Elements
  const checkoutModal = document.getElementById('checkoutModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const orderNumberCode = document.getElementById('orderNumberCode');

  // Sticky Buy Bar
  const stickyBuyBar = document.getElementById('stickyBuyBar');
  const stickyBuyBtn = document.getElementById('stickyBuyBtn');
  const stickyThumb = document.getElementById('stickyThumb');
  const stickyPrice = document.getElementById('stickyPrice');

  // Hotspots
  const hotspotPins = document.querySelectorAll('.hotspot-pin');
  const hotspotCards = document.querySelectorAll('.hotspot-card');

  // Toast Container
  const toastContainer = document.getElementById('toastContainer');

  /* --------------------------------------------------------------------------
     1. COUNTDOWN TIMER TICKER
     -------------------------------------------------------------------------- */
  function updateCountdown() {
    const hoursEl = document.getElementById('hours');
    const minsEl = document.getElementById('minutes');
    const secsEl = document.getElementById('seconds');

    let hours = parseInt(hoursEl.textContent);
    let mins = parseInt(minsEl.textContent);
    let secs = parseInt(secsEl.textContent);

    if (secs > 0) {
      secs--;
    } else {
      secs = 59;
      if (mins > 0) {
        mins--;
      } else {
        mins = 59;
        if (hours > 0) hours--;
      }
    }

    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(mins).padStart(2, '0');
    secsEl.textContent = String(secs).padStart(2, '0');
  }

  setInterval(updateCountdown, 1000);

  /* --------------------------------------------------------------------------
     2. HEADER & STICKY BUY BAR SCROLL LOGIC
     -------------------------------------------------------------------------- */
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Sticky bar visible after scrolling past 600px
    if (window.scrollY > 600) {
      stickyBuyBar.classList.add('active');
    } else {
      stickyBuyBar.classList.remove('active');
    }
  });

  /* --------------------------------------------------------------------------
     3. CONFIGURATOR & COLOR SWITCHER
     -------------------------------------------------------------------------- */
  function updateConfiguratorPrice() {
    let finalPrice = state.basePrice;
    if (state.hasWarranty) {
      finalPrice += state.warrantyPrice;
    }

    configTotalPrice.textContent = `${finalPrice}€`;
    configOriginalPrice.textContent = `${state.originalPrice}€`;
    stickyPrice.textContent = `${finalPrice}€`;
  }

  colorOptions.forEach(btn => {
    btn.addEventListener('click', () => {
      colorOptions.forEach(opt => opt.classList.remove('active'));
      btn.classList.add('active');

      state.selectedColor = btn.getAttribute('data-color');
      state.colorName = btn.getAttribute('data-name');
      state.basePrice = parseInt(btn.getAttribute('data-price'));
      state.originalPrice = state.basePrice + 150;
      state.currentImg = btn.getAttribute('data-img');

      // Animate Image Change
      configProductImg.style.opacity = '0';
      configProductImg.style.transform = 'scale(0.96)';

      setTimeout(() => {
        configProductImg.src = state.currentImg;
        stickyThumb.src = state.currentImg;
        selectedColorName.textContent = state.colorName;
        configProductImg.style.opacity = '1';
        configProductImg.style.transform = 'scale(1)';
        updateConfiguratorPrice();
      }, 200);
    });
  });

  warrantyOption.addEventListener('change', (e) => {
    state.hasWarranty = e.target.checked;
    updateConfiguratorPrice();
  });

  /* --------------------------------------------------------------------------
     4. HOTSPOTS INTERACTIVITY
     -------------------------------------------------------------------------- */
  hotspotPins.forEach(pin => {
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      const spotId = pin.getAttribute('data-spot');

      hotspotPins.forEach(p => p.classList.remove('active'));
      hotspotCards.forEach(c => c.classList.remove('active'));

      pin.classList.add('active');
      const targetCard = document.getElementById(`spotCard${spotId}`);
      if (targetCard) {
        targetCard.classList.add('active');
      }
    });
  });

  document.addEventListener('click', () => {
    hotspotCards.forEach(c => c.classList.remove('active'));
    hotspotPins.forEach(p => p.classList.remove('active'));
  });

  /* --------------------------------------------------------------------------
     5. CART DRAWER & MANAGEMENT
     -------------------------------------------------------------------------- */
  function renderCart() {
    cartBody.innerHTML = '';

    if (state.cart.length === 0) {
      cartBody.innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
          <i class="fa-solid fa-cart-flatbed" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.4;"></i>
          <p>Votre panier est vide pour le moment.</p>
        </div>
      `;
      cartTotalDisplay.textContent = '0€';
      cartCountBadge.textContent = '0';
      return;
    }

    let grandTotal = 0;
    let totalItems = 0;

    state.cart.forEach((item, index) => {
      const itemTotal = (item.price + (item.warranty ? state.warrantyPrice : 0)) * item.quantity;
      grandTotal += itemTotal;
      totalItems += item.quantity;

      const cartItemEl = document.createElement('div');
      cartItemEl.className = 'cart-item';
      cartItemEl.innerHTML = `
        <img src="${item.img}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-details">
          <div>
            <strong style="font-size: 0.95rem; display: block;">${item.name}</strong>
            ${item.warranty ? '<span style="font-size: 0.75rem; color: var(--accent-gold);"><i class="fa-solid fa-shield"></i> Garantie 10 ans incluse</span>' : ''}
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <button class="btn btn-secondary btn-icon" style="width: 26px; height: 26px; font-size: 0.8rem;" onclick="changeQty(${index}, -1)">-</button>
              <span style="font-weight: 700; font-size: 0.9rem;">${item.quantity}</span>
              <button class="btn btn-secondary btn-icon" style="width: 26px; height: 26px; font-size: 0.8rem;" onclick="changeQty(${index}, 1)">+</button>
            </div>
            <strong style="color: var(--accent-cyan); font-size: 1.1rem;">${itemTotal}€</strong>
          </div>
        </div>
        <button style="background: none; border: none; color: var(--text-dim); cursor: pointer;" onclick="removeItem(${index})">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;
      cartBody.appendChild(cartItemEl);
    });

    cartTotalDisplay.textContent = `${grandTotal}€`;
    cartCountBadge.textContent = String(totalItems);
  }

  window.changeQty = (index, delta) => {
    if (state.cart[index]) {
      state.cart[index].quantity += delta;
      if (state.cart[index].quantity <= 0) {
        state.cart.splice(index, 1);
      }
      renderCart();
    }
  };

  window.removeItem = (index) => {
    state.cart.splice(index, 1);
    renderCart();
    showToast('Article retiré du panier.');
  };

  function openCart() {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  cartBtn.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  // Add To Cart Event
  function addItemToCart() {
    const newItem = {
      id: `aeroform-${state.selectedColor}`,
      name: `AEROFORM S-01 — ${state.selectedColor.charAt(0).toUpperCase() + state.selectedColor.slice(1)}`,
      price: state.basePrice,
      img: state.currentImg,
      quantity: 1,
      warranty: state.hasWarranty
    };

    const existingIndex = state.cart.findIndex(i => i.id === newItem.id && i.warranty === newItem.warranty);
    if (existingIndex > -1) {
      state.cart[existingIndex].quantity += 1;
    } else {
      state.cart.push(newItem);
    }

    renderCart();
    showToast('✨ Article ajouté à votre panier avec succès !');
    openCart();
  }

  addToCartBtn.addEventListener('click', addItemToCart);
  stickyBuyBtn.addEventListener('click', () => {
    addItemToCart();
  });

  /* --------------------------------------------------------------------------
     6. CHECKOUT MODAL LOGIC
     -------------------------------------------------------------------------- */
  checkoutBtn.addEventListener('click', () => {
    if (state.cart.length === 0) {
      showToast('Votre panier est vide.');
      return;
    }
    closeCart();
    const randomOrder = '#AF-' + Math.floor(10000 + Math.random() * 90000);
    orderNumberCode.textContent = randomOrder;
    checkoutModal.classList.add('active');
  });

  closeModalBtn.addEventListener('click', () => {
    checkoutModal.classList.remove('active');
    state.cart = [];
    renderCart();
    showToast('Merci pour votre commande !');
  });

  /* --------------------------------------------------------------------------
     7. FAQ ACCORDION
     -------------------------------------------------------------------------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      faqItems.forEach(i => i.classList.remove('active'));
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  /* --------------------------------------------------------------------------
     8. TOAST NOTIFICATION SYSTEM
     -------------------------------------------------------------------------- */
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--accent-emerald);"></i> <span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // Initial Render
  renderCart();
});
