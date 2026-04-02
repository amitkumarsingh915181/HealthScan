/**
 * HealthScan Portal - Main Gallery Controller
 * Professional medical image display engine.
 */

// Global App State
let archiveData = [];
let activeFilter = 'All';

// DOM Elements
const galleryGrid = document.getElementById('frontendGalleryGrid');
const filterButtons = document.querySelectorAll('.filter-btn');
const categoryTitle = document.getElementById('currentCategoryTitle');
const mobileOverlay = document.getElementById('mobileOverlay');
const mobileToggle = document.getElementById('mobileNavToggle');
const sidebar = document.getElementById('sidebar');

/**
 * Bootstrapper: Initialize the Application
 */
function initPortal() {
    loadArchive();
    bindEvents();
    renderGallery();
}

/**
 * Load diagnostic records from LocalStorage
 */
function loadArchive() {
    const rawData = localStorage.getItem('medicalImages');
    archiveData = rawData ? JSON.parse(rawData) : [];
}

/**
 * Render the results to the DOM
 */
function renderGallery() {
    if (!galleryGrid) return;
    
    // 1. Clear existing content
    galleryGrid.innerHTML = '';

    // 2. Filter data based on active category
    const filtered = (activeFilter === 'All') 
                   ? [...archiveData] 
                   : archiveData.filter(item => item.category === activeFilter);

    // 3. Handle Empty State
    if (filtered.length === 0) {
        galleryGrid.innerHTML = `
            <div class="empty-state" style="text-align: center; width: 100%; padding: 4rem; grid-column: 1/-1;">
                <i class="fas fa-database" style="font-size: 4rem; color: #cbd5e1; margin-bottom: 1.5rem;"></i>
                <h2 style="color: #64748b; font-weight: 800;">Registry Empty</h2>
                <p style="color: #94a3b8;">No medical records found for the "<strong>${activeFilter}</strong>" category.</p>
            </div>
        `;
        return;
    }

    // 4. Sort (Newest First) and Render
    [...filtered].sort((a,b) => b.id - a.id).forEach(asset => {
        const card = document.createElement('article');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-image">
                <img src="${asset.data}" alt="${asset.category}" loading="lazy">
                <span class="category-tag">${asset.category}</span>
            </div>
            <div class="card-details">
                <h3>Record Ref: 0${asset.id.toString().slice(-4)}</h3>
                <div class="meta-group">
                    <div class="meta-item"><i class="far fa-calendar-check" aria-hidden="true"></i> ${new Date(asset.id).toLocaleDateString()}</div>
                    <div class="meta-item"><i class="fas fa-barcode" aria-hidden="true"></i> System-ID: ${asset.id}</div>
                </div>
            </div>
        `;
        galleryGrid.appendChild(card);
    });
}

/**
 * Handle filter button clicks
 */
function setCategory(category) {
    activeFilter = category;
    
    // Update active button UI
    filterButtons.forEach(btn => btn.classList.remove('active'));
    const targetedBtn = Array.from(filterButtons).find(b => b.dataset.category === category);
    if(targetedBtn) targetedBtn.classList.add('active');

    // Update Title
    if (categoryTitle) categoryTitle.textContent = (category === 'All') ? 'All Diagnostic Scans' : `${category} Registry`;

    renderGallery();
}

/**
 * Event Listener Binding Section
 */
function bindEvents() {
    // Category Filtering
    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const cat = btn.getAttribute('data-category');
            setCategory(cat);
            
            // Auto-close sidebar on mobile
            if(window.innerWidth <= 1024) toggleSidebar();
        });
    });

    // Mobile Navigation Toggle
    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleSidebar);
    }
}

/**
 * Helper: Toggle Mobile Navigation
 */
function toggleSidebar() {
    sidebar.classList.toggle('active');
    const icon = mobileToggle.querySelector('i');
    if (icon) {
        icon.className = sidebar.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
    }
    // Handle Overlay
    if (mobileOverlay) {
        mobileOverlay.style.display = sidebar.classList.contains('active') ? 'block' : 'none';
        mobileOverlay.addEventListener('click', toggleSidebar, { once: true });
    }
}

// Start the engine
document.addEventListener('DOMContentLoaded', initPortal);
