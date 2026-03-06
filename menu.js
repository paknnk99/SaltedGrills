class MenuManager {
  constructor() {
    this.menuData = { categories: [], items: [] };
    this.filteredItems = [];
    this.activeCategory = 'All';
    this.init();
  }

  async init() {
    const menuContainer = document.getElementById('menu-container');
    if (!menuContainer) return; // Only run on menu page

    try {
      const response = await fetch('data/menu.json');
      this.menuData = await response.json();
      this.filteredItems = [...this.menuData.items];
      
      this.renderFilters();
      this.renderMenu();
      this.attachSearchListener();
    } catch (error) {
      console.error('Error fetching menu data:', error);
      menuContainer.innerHTML = '<p class="text-center text-primary">Error loading menu. Please try again later.</p>';
    }
  }

  renderFilters() {
    const filterContainer = document.getElementById('menu-filters');
    if (!filterContainer) return;

    filterContainer.innerHTML = `<button class="filter-btn active btn-outline" data-category="All">All</button>`;
    
    this.menuData.categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'filter-btn btn-outline';
      btn.dataset.category = cat;
      btn.textContent = cat;
      filterContainer.appendChild(btn);
    });

    // Add Listener
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Remove active from all
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active', 'btn-primary'));
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.add('btn-outline'));
        
        // Target active setup
        const target = e.target;
        target.classList.remove('btn-outline');
        target.classList.add('active', 'btn-primary');
        
        this.activeCategory = target.dataset.category;
        this.filterMenu();
      });
    });
  }

  filterMenu(searchTerm = '') {
    this.filteredItems = this.menuData.items.filter(item => {
      const matchesCategory = this.activeCategory === 'All' || item.category === this.activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            item.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
    this.renderMenu();
  }

  renderMenu() {
    const container = document.getElementById('menu-container');
    if (!container) return;

    if (this.filteredItems.length === 0) {
      container.innerHTML = '<p class="text-center w-100">No items found.</p>';
      return;
    }

    container.innerHTML = '';
    this.filteredItems.forEach((item, index) => {
      const delay = (index % 4) + 1; // Staggered reveal
      
      const card = document.createElement('div');
      card.className = `menu-card glass-panel hover-float reveal stagger-${delay}`;
      
      // In a real app we'd trigger IntersectionObserver again, or simply add active class since it's already rendered
      setTimeout(() => card.classList.add('active'), 100);

      card.innerHTML = `
        <div class="menu-img hover-zoom-img">
          <!-- dynamically load image from local path fallbacks -->
          <img src="${item.image || `images/food/${item.id}.jpg`}" alt="${item.name}" loading="lazy" onerror="this.onerror=null;this.src='images/food/placeholder.jpg';">
          <div class="menu-price">Rs ${item.price}</div>
        </div>
        <div class="menu-content">
          <h3 class="menu-title">${item.name}</h3>
          <p class="menu-desc">${item.description}</p>
          <button class="btn btn-outline add-to-cart-btn w-100" data-id="${item.id}">Add to Cart</button>
        </div>
      `;
      container.appendChild(card);
    });

    // Attach Add to Cart listeners
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const item = this.menuData.items.find(i => i.id === id);
        if (item && window.cart) {
          window.cart.addItem(item);
        }
      });
    });
  }

  attachSearchListener() {
    const searchInput = document.getElementById('menu-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.filterMenu(e.target.value);
      });
    }
  }
}

// Init Menu Manager
window.addEventListener('DOMContentLoaded', () => {
  new MenuManager();
});
