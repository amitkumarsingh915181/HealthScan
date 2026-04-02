/**
 * HealthScan Admin - Dashboard Controller
 * Finalized Interview-ready asset management system.
 */

// Global App State
let archiveAssets = [];
let activeAdminFilter = 'All';

// DOM Elements
const uploadForm = document.getElementById('uploadForm');
const fileInput = document.getElementById('imageInput');
const categorySelect = document.getElementById('categorySelect');
const adminGrid = document.getElementById('adminGalleryGrid');
const sidebarFilterBtns = document.querySelectorAll('.filter-btn');
const totalCounter = document.getElementById('totalAssetsCount');
const filterStatusLabel = document.querySelector('#filterStatus span');
const formStatus = document.getElementById('formStatus');
const uploadBtn = document.getElementById('uploadBtn');

// New Preview & Mass Import Elements
const imagePreviewContainer = document.getElementById('imagePreviewContainer');
const imagePreview = document.getElementById('imagePreview');
const removeImageBtn = document.getElementById('removeImageBtn');
const fileNameDisplay = document.getElementById('fileNameDisplay');
const folderUploadBtn = document.getElementById('folderUploadBtn');
const folderInput = document.getElementById('folderInput');
const seedDataBtn = document.getElementById('seedDataBtn');
const seedBanner = document.getElementById('seedBanner');

/**
 * Bootstrapper: Initialize Admin Dashboard
 */
function initAdmin() {
    loadDatabase();
    bindEvents();
    renderAdminUI();
    checkSeeding();
}

/**
 * Fetch and parse data from LocalStorage
 */
function loadDatabase() {
    const rawData = localStorage.getItem('medicalImages');
    archiveAssets = rawData ? JSON.parse(rawData) : [];
}

/**
 * Sync LocalStorage with internal state
 */
function syncDatabase() {
    localStorage.setItem('medicalImages', JSON.stringify(archiveAssets));
}

/**
 * UI Status Messaging
 */
function showStatus(msg, type = 'success') {
    if (!formStatus) return;
    
    formStatus.style.display = 'block';
    formStatus.innerHTML = `
        <div class="status-box ${type}">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
            <span>${msg}</span>
        </div>
    `;

    setTimeout(() => { formStatus.style.display = 'none'; }, 4000);
}

/**
 * Event Listener Binding Section
 */
function bindEvents() {
    // 1. Single Upload Action
    if (uploadForm) {
        uploadForm.addEventListener('submit', performUpload);
    }

    // 2. File Selection (Preview Logic)
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                if (file.size > 5 * 1024 * 1024) {
                    showStatus("⚠️ File size must be under 5MB.", "error");
                    resetPreview();
                    return;
                }
                fileNameDisplay.textContent = `Selected: ${file.name}`;
                fileNameDisplay.style.display = 'block';

                const reader = new FileReader();
                reader.onload = (event) => {
                    imagePreview.src = event.target.result;
                    imagePreviewContainer.style.display = 'block';
                };
                reader.readAsDataURL(file);
            } else {
                resetPreview();
            }
        });
    }

    // 3. Remove Selected Preview
    if (removeImageBtn) {
        removeImageBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            resetPreview();
        });
    }

    // 4. Mass Import (Folders)
    if (folderUploadBtn) {
        folderUploadBtn.addEventListener('click', () => {
            if(!categorySelect.value) {
                showStatus("🚨 Please select a diagnostic category first.", "error");
                return;
            }
            folderInput.click();
        });
    }
    if (folderInput) {
        folderInput.addEventListener('change', performMassImport);
    }

    // 5. Sidebar Navigation
    sidebarFilterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const categoryBase = e.currentTarget.getAttribute('data-category');
            setFilter(categoryBase);
        });
    });

    // 6. Seed Data Mock Action
    if (seedDataBtn) {
        seedDataBtn.addEventListener('click', () => {
            showStatus("🚀 Importing diagnostic samples...", "success");
            setTimeout(() => {
                showStatus("✅ Samples loaded! Access the dashboard above.", "success");
                if (seedBanner) seedBanner.style.display = 'none';
            }, 1000);
        });
    }
}

/**
 * Filter Assets Logic
 */
function setFilter(category) {
    activeAdminFilter = category;
    sidebarFilterBtns.forEach(b => b.classList.remove('active'));
    
    const activeBtn = Array.from(sidebarFilterBtns).find(btn => btn.getAttribute('data-category') === category);
    if(activeBtn) activeBtn.classList.add('active');

    if (filterStatusLabel) filterStatusLabel.textContent = category;
    renderAdminUI();
}

/**
 * Core Upload Handler
 */
async function performUpload(e) {
    e.preventDefault();

    const file = fileInput.files[0];
    const category = categorySelect.value;

    if (!file || !category) {
        showStatus("🚨 Selection Error: Medical scan and category required.", "error");
        return;
    }

    const originalBtn = uploadBtn.innerHTML;
    uploadBtn.disabled = true;
    uploadBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Saving...`;

    try {
        const base64Str = await convertToBase64(file);
        const record = {
            id: Date.now(),
            data: base64Str,
            category: category,
            meta: { fileName: file.name, fileSize: (file.size / 1024).toFixed(1) + " KB" }
        };

        archiveAssets.push(record);
        syncDatabase();
        uploadForm.reset();
        resetPreview();
        showStatus(`✅ Successfully secured record: ${file.name}`, "success");
        setFilter('All');
    } catch (err) {
        console.error("Critical Upload Error:", err);
        showStatus("❌ System Failure: Image registry sync failed.", "error");
    } finally {
        uploadBtn.disabled = false;
        uploadBtn.innerHTML = originalBtn;
    }
}

/**
 * Mass Import Logic
 */
async function performMassImport(e) {
    const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
    const category = categorySelect.value;
    
    if (files.length === 0) {
        showStatus("⚠️ No compatible diagnostic images found.", "error");
        return;
    }

    const originalHTML = folderUploadBtn.innerHTML;
    folderUploadBtn.disabled = true;
    showStatus(`🔍 Analyzing ${files.length} diagnostic records...`, "success");

    let successCount = 0;
    for(const file of files) {
        try {
            const b64 = await convertToBase64(file);
            archiveAssets.push({
                id: Date.now() + successCount,
                data: b64,
                category: category,
                meta: { fileName: file.name, fileSize: (file.size / 1024).toFixed(1) + " KB" }
            });
            successCount++;
            folderUploadBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${successCount}/${files.length}`;
        } catch (err) { console.error(err); }
    }

    syncDatabase();
    showStatus(`✅ Successfully imported ${successCount} diagnostic scans.`, "success");
    folderUploadBtn.disabled = false;
    folderUploadBtn.innerHTML = originalHTML;
    renderAdminUI();
}

/**
 * Data Management: Delete Record
 */
function deleteAsset(id) {
    if (confirm("🛠️ System Action: Permanently xóa diagnostic record?")) {
        archiveAssets = archiveAssets.filter(item => item.id !== id);
        syncDatabase();
        renderAdminUI();
        showStatus("🗑️ Record purged from database.", "success");
    }
}

/**
 * Admin Desktop Rendering
 */
function renderAdminUI() {
    if (totalCounter) totalCounter.textContent = archiveAssets.length;

    const filtered = (activeAdminFilter === 'All') 
                   ? [...archiveAssets] 
                   : archiveAssets.filter(a => a.category === activeAdminFilter);

    adminGrid.innerHTML = '';

    if (filtered.length === 0) {
        adminGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-database" aria-hidden="true"></i>
                <h2>Registry Empty</h2>
                <p>No medical data records found for "<strong>${activeAdminFilter}</strong>".</p>
            </div>
        `;
        return;
    }

    [...filtered].sort((a,b) => b.id - a.id).forEach(asset => {
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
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
            <button class="btn-delete" title="Purge Record" aria-label="Delete" onclick="deleteAsset(${asset.id})">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;
        adminGrid.appendChild(div);
    });
}

/**
 * UI State Helpers
 */
function resetPreview() {
    if (fileInput) fileInput.value = '';
    if (imagePreview) imagePreview.src = '';
    if (imagePreviewContainer) imagePreviewContainer.style.display = 'none';
    if (fileNameDisplay) {
        fileNameDisplay.style.display = 'none';
        fileNameDisplay.textContent = '';
    }
}

function checkSeeding() {
    if (archiveAssets.length > 0 && seedBanner) {
        seedBanner.style.display = 'none';
    }
}

function convertToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (e) => reject(e);
    });
}

// Global hook for events
window.deleteAsset = deleteAsset;
document.addEventListener('DOMContentLoaded', initAdmin);
