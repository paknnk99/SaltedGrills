document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }

  // Sticky Navbar
  const header = document.querySelector('.header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Page Load Animation
  const loadingScreen = document.querySelector('.loading-screen');
  if (loadingScreen) {
    setTimeout(() => {
      loadingScreen.classList.add('hidden');
    }, 500); // Wait 0.5s for basic loaded simulation
  }
  
  // Set Active Nav Link based on current page
  const currentPath = window.location.pathname;
  const navItems = document.querySelectorAll('.nav-link');
  navItems.forEach(item => {
    if (item.getAttribute('href') && currentPath.includes(item.getAttribute('href').replace('./', ''))) {
      item.classList.add('active');
    }
  });

  // Update Cart Count Initial Load
  updateCartCountBadge();
});

// Function to update cart badge global counter
function updateCartCountBadge() {
  const cartBadge = document.querySelector('.cart-count');
  if (cartBadge) {
    let cart = JSON.parse(localStorage.getItem('saltedGrillsCart')) || [];
    let totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.textContent = totalItems;
  }
}
