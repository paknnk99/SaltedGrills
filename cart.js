class Cart {
  constructor() {
    this.items = JSON.parse(localStorage.getItem('saltedGrillsCart')) || [];
    this.phone = "923121956730"; // From requirements
    this.init();
  }

  save() {
    localStorage.setItem('saltedGrillsCart', JSON.stringify(this.items));
    if(typeof updateCartCountBadge === 'function') {
      updateCartCountBadge();
    }
  }

  addItem(item) {
    const existingIndex = this.items.findIndex(i => i.id === item.id);
    if (existingIndex > -1) {
      this.items[existingIndex].quantity += 1;
    } else {
      this.items.push({ ...item, quantity: 1 });
    }
    this.save();
    this.showToast('Item added to cart!');
  }

  removeItem(id) {
    this.items = this.items.filter(item => item.id !== id);
    this.save();
    this.renderCart();
  }

  updateQuantity(id, change) {
    const existingIndex = this.items.findIndex(i => i.id === id);
    if (existingIndex > -1) {
      this.items[existingIndex].quantity += change;
      if (this.items[existingIndex].quantity <= 0) {
        this.removeItem(id);
      } else {
        this.save();
        this.renderCart();
      }
    }
  }

  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  clear() {
    this.items = [];
    this.save();
    this.renderCart();
  }

  renderCart() {
    const cartContainer = document.getElementById('cart-items-container');
    const cartTotalEl = document.getElementById('cart-total');
    
    if (!cartContainer || !cartTotalEl) return; // Not on order page

    if (this.items.length === 0) {
      cartContainer.innerHTML = '<p class="text-center text-muted" style="padding: 40px 0;">Your cart is empty.</p>';
      cartTotalEl.textContent = 'Rs 0';
      return;
    }

    cartContainer.innerHTML = '';
    this.items.forEach(item => {
      const el = document.createElement('div');
      el.className = 'cart-item glass-panel';
      el.innerHTML = `
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <p class="text-primary">Rs ${item.price}</p>
        </div>
        <div class="cart-item-actions">
          <button class="qty-btn minus" data-id="${item.id}">-</button>
          <span>${item.quantity}</span>
          <button class="qty-btn plus" data-id="${item.id}">+</button>
          <button class="remove-btn text-primary" data-id="${item.id}"><i class="fas fa-trash"></i></button>
        </div>
      `;
      cartContainer.appendChild(el);
    });

    cartTotalEl.textContent = `Rs ${this.getTotal()}`;
    this.attachCartListeners();
  }

  attachCartListeners() {
    document.querySelectorAll('.qty-btn.plus').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.updateQuantity(e.currentTarget.dataset.id, 1);
      });
    });

    document.querySelectorAll('.qty-btn.minus').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.updateQuantity(e.currentTarget.dataset.id, -1);
      });
    });

    document.querySelectorAll('.remove-btn').forEach(btn => {
       // if trash icon is clicked, get data-id from parent button
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        this.removeItem(id);
      });
    });
  }

  generateWhatsAppLink(address, name) {
    if (this.items.length === 0) {
      this.showToast('Cart is empty!');
      return '#';
    }
    
    if (!address) {
      this.showToast('Please provide a delivery address');
      return '#';
    }

    let message = `Hello Salted Grills,%0A`;
    if(name) message += `My name is ${name}.%0A`;
    message += `I would like to order:%0A%0A`;
    
    this.items.forEach(item => {
      message += `${item.quantity}x ${item.name} - Rs ${item.price * item.quantity}%0A`;
    });
    
    message += `%0ATotal: Rs ${this.getTotal()}%0A`;
    message += `%0ADelivery Address: ${address}`;

    return `https://wa.me/${this.phone}?text=${message}`;
  }

  showToast(msg) {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.className = 'toast glass-panel';
    toast.textContent = msg;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  init() {
    this.renderCart();
    // Setup WhatsApp Checkout Button logic
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const address = document.getElementById('delivery-address')?.value || '';
        const name = document.getElementById('customer-name')?.value || '';
        
        const link = this.generateWhatsAppLink(address, name);
        if (link !== '#') {
          window.open(link, '_blank');
          this.clear(); // Optionally clear cart after successful order redirect
        }
      });
    }
  }
}

// Initialize Global Cart
window.cart = new Cart();
