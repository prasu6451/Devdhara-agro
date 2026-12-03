/**
 * DevDharaAgro Admin Portal Application Logic
 */

// Global State
let currentUser = null;
let productsData = [];
let machineryData = [];
let inquiriesData = [];
let clientsData = [];
let activeInquiryId = null;

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    checkAuthSession();

    // Reset login inputs to prevent browser autofill
    const uInput = document.getElementById('loginUsername');
    const pInput = document.getElementById('loginPassword');
    if (uInput) uInput.value = '';
    if (pInput) pInput.value = '';

    // Event Listener for Login Form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    // Event Listener for Product Form
    document.getElementById('productForm').addEventListener('submit', handleProductSubmit);
    // Event Listener for Machinery Form
    const machForm = document.getElementById('machineryForm');
    if (machForm) machForm.addEventListener('submit', handleMachinerySubmit);

    // Photo Upload Listeners (Product & Machinery)
    initPhotoUploadBinding('prodImageFile', 'prodImageUrl', 'prodImagePreview', 'prodUploadStatus', 'product');
    initPhotoUploadBinding('machImageFile', 'machImageUrl', 'machImagePreview', 'machUploadStatus', 'machinery');

    // Close mobile sidebar & modals on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            toggleAdminSidebar(false);
            closeProductModal();
            closeMachineryModal();
            closeInquiryModal();
            closeClientModal();
        }
    });

    // Close modals when clicking the dark overlay backdrop
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });
});

// Mobile Responsive Sidebar Toggle
function toggleAdminSidebar(forceState) {
    const sidebar = document.getElementById('adminSidebar');
    const overlay = document.getElementById('adminSidebarOverlay');
    if (!sidebar || !overlay) return;

    const shouldOpen = forceState !== undefined ? forceState : !sidebar.classList.contains('open');
    sidebar.classList.toggle('open', shouldOpen);
    overlay.classList.toggle('active', shouldOpen);

    if (window.innerWidth <= 992) {
        document.body.style.overflow = shouldOpen ? 'hidden' : '';
    } else {
        document.body.style.overflow = '';
    }
}

// Resolve relative Uploads/ or frontend/ paths correctly from /admin/
function resolveAdminImageUrl(url, fallback = '../frontend/images/logo1.jpeg') {
    if (!url || !String(url).trim()) return fallback;
    const clean = String(url).trim();
    if (/^(https?:\/\/|data:|\/|\.\.\/)/i.test(clean)) {
        return clean;
    }
    const stripped = clean.replace(/^\.\//, '');
    if (/^images\//i.test(stripped)) {
        return '../frontend/' + stripped;
    }
    return '../' + stripped;
}

// Bind file upload & URL live preview for modals
function initPhotoUploadBinding(fileInputId, urlInputId, previewImgId, statusElId, typePrefix) {
    const fileInput = document.getElementById(fileInputId);
    const urlInput = document.getElementById(urlInputId);
    const previewImg = document.getElementById(previewImgId);
    const statusEl = document.getElementById(statusElId);

    if (urlInput && previewImg) {
        urlInput.addEventListener('input', () => {
            previewImg.src = resolveAdminImageUrl(urlInput.value);
        });
    }

    if (fileInput) {
        fileInput.addEventListener('change', async () => {
            const file = fileInput.files && fileInput.files[0];
            if (!file) return;

            if (statusEl) {
                statusEl.className = 'upload-status-text uploading';
                statusEl.textContent = 'Uploading "' + file.name + '" to Uploads/...';
            }

            const formData = new FormData();
            formData.append('photo', file);
            formData.append('type', typePrefix);

            try {
                const res = await fetch('../backend/api/admin_upload.php', {
                    method: 'POST',
                    body: formData
                });
                const data = await res.json();

                if (res.status === 401) {
                    showToast('Admin session expired. Please sign in again.', 'error');
                    showLoginScreen();
                    return;
                }

                if (res.ok && data.status === 'success' && data.url) {
                    if (urlInput) urlInput.value = data.url;
                    if (previewImg) previewImg.src = resolveAdminImageUrl(data.url);
                    if (statusEl) {
                        statusEl.className = 'upload-status-text success';
                        statusEl.textContent = 'Uploaded: ' + data.url;
                    }
                    showToast('Photo uploaded to Uploads/ folder!', 'success');
                } else {
                    if (statusEl) {
                        statusEl.className = 'upload-status-text error';
                        statusEl.textContent = data.message || 'Upload failed.';
                    }
                    showToast(data.message || 'Failed to upload photo.', 'error');
                }
            } catch (err) {
                if (statusEl) {
                    statusEl.className = 'upload-status-text error';
                    statusEl.textContent = 'Server error during upload.';
                }
                showToast('Server error while uploading photo.', 'error');
            } finally {
                fileInput.value = '';
            }
        });
    }
}

// Toast Notifications
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3500);
}

// =========================================================
// AUTHENTICATION MANAGEMENT
// =========================================================
async function checkAuthSession() {
    try {
        const res = await fetch('../backend/api/admin_auth.php?action=check');
        const data = await res.json();
        
        if (data.status === 'authenticated' && data.user) {
            currentUser = data.user;
            showAppInterface();
        } else {
            showLoginScreen();
        }
    } catch (err) {
        console.warn('Session check failed or server offline, defaulting to login screen', err);
        showLoginScreen();
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const errorMsgEl = document.getElementById('loginErrorMsg');
    const submitBtn = document.getElementById('loginSubmitBtn');

    errorMsgEl.classList.add('hidden');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Authenticating...';

    try {
        const res = await fetch('../backend/api/admin_auth.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'login', username, password })
        });
        const data = await res.json();

        if (res.ok && data.status === 'success') {
            currentUser = data.user;
            showToast('Welcome back, ' + currentUser.username + '!', 'success');
            showAppInterface();
        } else {
            errorMsgEl.textContent = data.message || 'Invalid login credentials.';
            errorMsgEl.classList.remove('hidden');
        }
    } catch (err) {
        errorMsgEl.textContent = 'Connection error. Please check server connection.';
        errorMsgEl.classList.remove('hidden');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Sign In to Dashboard</span> <i class="fa-solid fa-arrow-right"></i>';
    }
}

async function handleLogout() {
    try {
        await fetch('../backend/api/admin_auth.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'logout' })
        });
    } catch (err) {
        console.error('Logout request failed:', err);
    }
    currentUser = null;
    showToast('Logged out successfully.');
    showLoginScreen();
}

function showLoginScreen() {
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('appContainer').classList.add('hidden');
}

function showAppInterface() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appContainer').classList.remove('hidden');

    if (currentUser) {
        document.getElementById('userDisplayName').textContent = currentUser.username || 'Admin';
        document.getElementById('userAvatar').textContent = (currentUser.username || 'A').charAt(0).toUpperCase();
        document.getElementById('userRole').textContent = currentUser.role || 'Super Admin';
    }

    loadDashboardStats();
    loadProducts();
    loadMachinery();
    loadInquiries();
    loadClients();
}

// =========================================================
// TAB NAVIGATION
// =========================================================
function switchTab(tabName) {
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));

    const targetNav = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
    const targetTab = document.getElementById(`tab-${tabName}`);
    
    if (targetNav) targetNav.classList.add('active');
    if (targetTab) targetTab.classList.remove('hidden');

    const pageTitles = {
        'dashboard': 'Dashboard Overview',
        'products': 'Products Catalog Management',
        'machinery': 'Farm Machinery Fleet (Rent & Buy)',
        'inquiries': 'Customer Inquiries Inbox',
        'clients': 'Registered Client Accounts',
        'database': 'Database Setup & System Diagnostics'
    };
    document.getElementById('pageTitle').textContent = pageTitles[tabName] || 'Admin Dashboard';

    if (tabName === 'machinery' && machineryData.length === 0) {
        loadMachinery();
    }
    if (tabName === 'clients') {
        loadClients();
    }

    // Auto-close mobile sidebar after picking a navigation item
    toggleAdminSidebar(false);
}

// =========================================================
// DASHBOARD STATS
// =========================================================
async function loadDashboardStats() {
    try {
        const res = await fetch('../backend/api/admin_stats.php');
        const data = await res.json();

        if (data.status === 'success') {
            document.getElementById('statTotalProducts').textContent = data.metrics.total_products;
            if (data.metrics.total_machinery !== undefined && document.getElementById('statTotalMachinery')) {
                document.getElementById('statTotalMachinery').textContent = data.metrics.total_machinery;
            }
            if (data.metrics.total_users !== undefined) {
                const statClientsEl = document.getElementById('statTotalClients');
                if (statClientsEl) statClientsEl.textContent = data.metrics.total_users;
                const clientsBadge = document.getElementById('totalClientsBadge');
                if (clientsBadge) clientsBadge.textContent = data.metrics.total_users;
            }
            document.getElementById('statTotalInquiries').textContent = data.metrics.total_inquiries;
            document.getElementById('statNewInquiries').textContent = data.metrics.new_inquiries;
            
            const badgeEl = document.getElementById('unreadInquiriesBadge');
            badgeEl.textContent = data.metrics.new_inquiries;
            badgeEl.style.display = data.metrics.new_inquiries > 0 ? 'inline-block' : 'none';

            const statusDot = document.getElementById('statusDot');
            const statusText = document.getElementById('dbStatusText');
            const statDbText = document.getElementById('statDbStatus');
            const dbBadge = document.getElementById('dbStatusBadge');

            if (data.db_connected) {
                statusDot.className = 'status-dot online';
                statusText.textContent = 'MySQL Online';
                statDbText.textContent = 'MySQL Online';
                statDbText.style.color = '#166534';
                dbBadge.className = 'db-status-pill online';
            } else {
                statusDot.className = 'status-dot offline';
                statusText.textContent = 'JSON Storage Fallback';
                statDbText.textContent = 'JSON Storage';
                statDbText.style.color = '#c2410c';
                dbBadge.className = 'db-status-pill offline';
            }
        }
    } catch (err) {
        console.error('Failed to load stats:', err);
    }
}

// =========================================================
// PRODUCTS MANAGEMENT
// =========================================================
async function loadProducts() {
    try {
        const res = await fetch('../backend/api/admin_products.php?action=list');
        const data = await res.json();
        if (data.status === 'success') {
            productsData = data.data || [];
            renderProducts(productsData);
            document.getElementById('statTotalProducts').textContent = productsData.length;
        }
    } catch (err) {
        console.error('Failed to load products:', err);
    }
}

function renderProducts(list) {
    const tbody = document.getElementById('productsTableBody');
    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 30px; color: var(--text-muted);">No products found. Click "Add Product" to create one.</td></tr>';
        return;
    }

    tbody.innerHTML = list.map(p => `
        <tr>
            <td><strong>#${p.id}</strong></td>
            <td>
                <img src="${escapeHtml(resolveAdminImageUrl(p.image_url, '../frontend/images/prod-wheat-seeds.jpg'))}" class="product-img-thumb" alt="${escapeHtml(p.name)}" onerror="this.onerror=null;this.src='../frontend/images/logo1.jpeg'">
            </td>
            <td>
                <strong style="color: var(--text-primary); font-size: 0.95rem;">${escapeHtml(p.name)}</strong>
                <div style="font-size: 0.8rem; color: var(--text-muted); text-overflow: ellipsis; overflow: hidden; white-space: nowrap; max-width: 250px;">${escapeHtml(p.description)}</div>
            </td>
            <td><span class="badge" style="background-color: #e2e8f0; color: #334155;">${escapeHtml(p.category)}</span></td>
            <td><strong style="color: var(--primary-dark);">${p.price ? '₹' + parseFloat(p.price).toFixed(2) : '<span style="color:#94a3b8;font-style:italic;">—</span>'}</strong></td>
            <td>
                <span class="badge ${p.status === 'inactive' ? 'badge-inactive' : 'badge-active'}">
                    ${p.status || 'active'}
                </span>
            </td>
            <td>
                <div class="action-btns">
                    <button class="btn-sm btn-secondary" onclick="openProductModal(${p.id})">
                        <i class="fa-solid fa-pen-to-square"></i> Edit
                    </button>
                    <button class="btn-sm btn-danger" onclick="deleteProduct(${p.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function filterProducts() {
    const q = document.getElementById('productSearchInput').value.toLowerCase().trim();
    if (!q) {
        renderProducts(productsData);
        return;
    }
    const filtered = productsData.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
    renderProducts(filtered);
}

function openProductModal(id = null) {
    const modal = document.getElementById('productModal');
    const titleEl = document.getElementById('productModalTitle');
    const form = document.getElementById('productForm');

    form.reset();
    document.getElementById('prodId').value = '';
    const previewImg = document.getElementById('prodImagePreview');
    const statusEl = document.getElementById('prodUploadStatus');
    if (statusEl) {
        statusEl.className = 'upload-status-text';
        statusEl.textContent = 'JPG, PNG, WEBP, GIF (max 5 MB) • Saves to Uploads/';
    }

    if (id) {
        const prod = productsData.find(p => parseInt(p.id) === parseInt(id));
        if (prod) {
            titleEl.textContent = 'Edit Product #' + prod.id;
            document.getElementById('prodId').value = prod.id;
            document.getElementById('prodName').value = prod.name;
            document.getElementById('prodCategory').value = prod.category;
            document.getElementById('prodPrice').value = (prod.price != null && parseFloat(prod.price) > 0) ? parseFloat(prod.price) : '';
            document.getElementById('prodImageUrl').value = prod.image_url || '';
            if (previewImg) previewImg.src = resolveAdminImageUrl(prod.image_url);
            document.getElementById('prodStatus').value = prod.status || 'active';
            document.getElementById('prodDescription').value = prod.description;
        }
    } else {
        titleEl.textContent = 'Add New Product';
        if (previewImg) previewImg.src = '../frontend/images/logo1.jpeg';
    }

    modal.classList.add('active');
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
}

async function handleProductSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('prodId').value;
    const name = document.getElementById('prodName').value.trim();
    const category = document.getElementById('prodCategory').value;
    const priceRaw = document.getElementById('prodPrice').value.trim();
    const price = priceRaw !== '' ? parseFloat(priceRaw) : null;
    if (priceRaw !== '' && (isNaN(price) || price < 0)) {
        showToast('Price must be a positive number, or leave it blank.', 'error');
        return;
    }
    const imageUrl = document.getElementById('prodImageUrl').value.trim();
    const status = document.getElementById('prodStatus').value;
    const description = document.getElementById('prodDescription').value.trim();

    const action = id ? 'update' : 'create';
    const payload = { action, id, name, category, price, image_url: imageUrl, status, description };

    try {
        const res = await fetch('../backend/api/admin_products.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (res.ok && data.status === 'success') {
            showToast(data.message || 'Product saved successfully!');
            closeProductModal();
            loadProducts();
            loadDashboardStats();
        } else {
            showToast(data.message || 'Failed to save product.', 'error');
        }
    } catch (err) {
        showToast('Server error while saving product.', 'error');
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete product #' + id + '?')) return;

    try {
        const res = await fetch('../backend/api/admin_products.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'delete', id })
        });
        const data = await res.json();
        if (res.ok && data.status === 'success') {
            showToast('Product deleted successfully!');
            loadProducts();
            loadDashboardStats();
        } else {
            showToast(data.message || 'Failed to delete product.', 'error');
        }
    } catch (err) {
        showToast('Error deleting product.', 'error');
    }
}

// =========================================================
// MACHINERY FLEET MANAGEMENT (RENT OR BUY)
// =========================================================
async function loadMachinery() {
    try {
        const res = await fetch('../backend/api/admin_machinery.php?action=list');
        const data = await res.json();
        if (data.status === 'success') {
            machineryData = data.data || [];
            renderMachinery(machineryData);
            const statMachEl = document.getElementById('statTotalMachinery');
            if (statMachEl) statMachEl.textContent = machineryData.length;
        }
    } catch (err) {
        console.error('Failed to load machinery:', err);
    }
}

function renderMachinery(list) {
    const tbody = document.getElementById('machineryTableBody');
    if (!tbody) return;
    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 30px; color: var(--text-muted);">No farm machinery found. Click "Post New Machine" to add equipment to your fleet.</td></tr>';
        return;
    }

    tbody.innerHTML = list.map(m => `
        <tr>
            <td><strong>#${m.id}</strong></td>
            <td>
                <img src="${escapeHtml(resolveAdminImageUrl(m.image_url, '../frontend/images/mach-compact-tractor.jpg'))}" class="product-img-thumb" alt="${escapeHtml(m.name)}" onerror="this.onerror=null;this.src='../frontend/images/logo1.jpeg'">
            </td>
            <td>
                <strong style="color: var(--text-primary); font-size: 0.95rem;">${escapeHtml(m.name)}</strong>
                <div style="font-size: 0.8rem; color: var(--text-muted); text-overflow: ellipsis; overflow: hidden; white-space: nowrap; max-width: 260px;">${escapeHtml(m.description)}</div>
            </td>
            <td><span class="badge" style="background-color: #fef3c7; color: #92400e; font-weight: 700;">${escapeHtml(m.badge || 'Featured')}</span></td>
            <td><strong style="color: #047857;">₹${new Intl.NumberFormat('en-IN').format(m.rent_price)}/day</strong></td>
            <td><strong style="color: #1e3a8a;">₹${new Intl.NumberFormat('en-IN').format(m.buy_price)}</strong></td>
            <td>
                <span class="badge ${m.status === 'inactive' ? 'badge-inactive' : 'badge-active'}">
                    ${m.status || 'active'}
                </span>
            </td>
            <td>
                <div class="action-btns">
                    <button class="btn-sm btn-secondary" onclick="openMachineryModal(${m.id})">
                        <i class="fa-solid fa-pen-to-square"></i> Edit
                    </button>
                    <button class="btn-sm btn-danger" onclick="deleteMachinery(${m.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function filterMachinery() {
    const q = document.getElementById('machinerySearchInput').value.toLowerCase().trim();
    if (!q) {
        renderMachinery(machineryData);
        return;
    }
    const filtered = machineryData.filter(m => 
        m.name.toLowerCase().includes(q) || 
        (m.badge && m.badge.toLowerCase().includes(q)) ||
        m.description.toLowerCase().includes(q)
    );
    renderMachinery(filtered);
}

function openMachineryModal(id = null) {
    const modal = document.getElementById('machineryModal');
    const titleEl = document.getElementById('machineryModalTitle');
    const form = document.getElementById('machineryForm');

    form.reset();
    document.getElementById('machId').value = '';
    const previewImg = document.getElementById('machImagePreview');
    const statusEl = document.getElementById('machUploadStatus');
    if (statusEl) {
        statusEl.className = 'upload-status-text';
        statusEl.textContent = 'JPG, PNG, WEBP, GIF (max 5 MB) • Saves to Uploads/';
    }

    if (id) {
        const item = machineryData.find(m => parseInt(m.id) === parseInt(id));
        if (item) {
            titleEl.textContent = 'Edit Machinery #' + item.id;
            document.getElementById('machId').value = item.id;
            document.getElementById('machName').value = item.name;
            document.getElementById('machBadge').value = item.badge || 'Featured';
            document.getElementById('machRentPrice').value = Math.round(item.rent_price);
            document.getElementById('machBuyPrice').value = Math.round(item.buy_price);
            document.getElementById('machImageUrl').value = item.image_url || '';
            if (previewImg) previewImg.src = resolveAdminImageUrl(item.image_url);
            document.getElementById('machStatus').value = item.status || 'active';
            document.getElementById('machDescription').value = item.description;
        }
    } else {
        titleEl.textContent = 'Post Farm Machinery (Rent or Buy)';
        if (previewImg) previewImg.src = '../frontend/images/logo1.jpeg';
    }

    modal.classList.add('active');
}

function closeMachineryModal() {
    document.getElementById('machineryModal').classList.remove('active');
}

async function handleMachinerySubmit(e) {
    e.preventDefault();
    const id = document.getElementById('machId').value;
    const name = document.getElementById('machName').value.trim();
    const badge = document.getElementById('machBadge').value.trim() || 'Featured';
    const rentPrice = parseFloat(document.getElementById('machRentPrice').value);
    const buyPrice = parseFloat(document.getElementById('machBuyPrice').value);
    const imageUrl = document.getElementById('machImageUrl').value.trim();
    const status = document.getElementById('machStatus').value;
    const description = document.getElementById('machDescription').value.trim();

    const action = id ? 'update' : 'create';
    const payload = { action, id, name, badge, rent_price: rentPrice, buy_price: buyPrice, image_url: imageUrl, status, description };

    try {
        const res = await fetch('../backend/api/admin_machinery.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (res.ok && data.status === 'success') {
            showToast(data.message || 'Machinery saved successfully!');
            closeMachineryModal();
            loadMachinery();
            loadDashboardStats();
        } else {
            showToast(data.message || 'Failed to save machinery.', 'error');
        }
    } catch (err) {
        showToast('Server error while saving machinery.', 'error');
    }
}

async function deleteMachinery(id) {
    const item = machineryData.find(m => parseInt(m.id) === parseInt(id));
    const name = item ? item.name : ('Machine #' + id);
    if (!confirm('Are you sure you want to delete "' + name + '" (ID: #' + id + ') from the machinery fleet?')) return;

    try {
        const res = await fetch('../backend/api/admin_machinery.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'delete', id })
        });
        const data = await res.json();
        if (res.ok && data.status === 'success') {
            showToast('Machine removed from fleet successfully!');
            loadMachinery();
            loadDashboardStats();
        } else {
            showToast(data.message || 'Failed to delete machine.', 'error');
        }
    } catch (err) {
        showToast('Error deleting machinery.', 'error');
    }
}

// =========================================================
// INQUIRIES MANAGEMENT
// =========================================================
async function loadInquiries() {
    try {
        const res = await fetch('../backend/api/admin_inquiries.php?action=list');
        const data = await res.json();
        if (data.status === 'success') {
            inquiriesData = data.data || [];
            renderInquiries();
            renderRecentInquiriesFeed();
        }
    } catch (err) {
        console.error('Failed to load inquiries:', err);
    }
}

function renderInquiries() {
    const filter = document.getElementById('inquiryStatusFilter').value;
    const tbody = document.getElementById('inquiriesTableBody');

    let list = inquiriesData;
    if (filter !== 'all') {
        list = inquiriesData.filter(i => (i.status || 'new') === filter);
    }

    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 30px; color: var(--text-muted);">No inquiries found in this category.</td></tr>';
        return;
    }

    tbody.innerHTML = list.map(inq => `
        <tr>
            <td style="font-size: 0.8rem; color: var(--text-muted); font-weight: 500;">
                ${escapeHtml(inq.created_at || inq.timestamp || 'Just now')}
            </td>
            <td><strong>${escapeHtml(inq.name)}</strong></td>
            <td>
                <div style="font-size: 0.85rem;"><i class="fa-regular fa-envelope" style="margin-right: 4px; color: var(--text-muted);"></i> ${escapeHtml(inq.email)}</div>
                ${inq.phone ? `<div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;"><i class="fa-solid fa-phone" style="margin-right: 4px;"></i> ${escapeHtml(inq.phone)}</div>` : ''}
            </td>
            <td style="max-width: 250px;">
                <div style="font-size: 0.85rem; color: var(--text-primary); text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">
                    ${escapeHtml(inq.message)}
                </div>
            </td>
            <td>
                <span class="badge badge-${inq.status || 'new'}">
                    ${inq.status ? inq.status.toUpperCase() : 'NEW'}
                </span>
            </td>
            <td>
                <div class="action-btns">
                    <button class="btn-sm btn-secondary" onclick="openInquiryModal(${inq.id})">
                        <i class="fa-solid fa-eye"></i> View
                    </button>
                    <button class="btn-sm btn-danger" onclick="deleteInquiry(${inq.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderRecentInquiriesFeed() {
    const tbody = document.getElementById('recentInquiriesTableBody');
    if (!tbody) return;

    const recent = inquiriesData.slice(0, 5);
    if (recent.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No inquiries submitted yet.</td></tr>';
        return;
    }

    tbody.innerHTML = recent.map(inq => `
        <tr>
            <td style="font-size: 0.8rem; color: var(--text-muted);">${escapeHtml(inq.created_at || inq.timestamp || 'Recently')}</td>
            <td><strong>${escapeHtml(inq.name)}</strong></td>
            <td>${escapeHtml(inq.email)}</td>
            <td style="max-width: 200px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${escapeHtml(inq.message)}</td>
            <td><span class="badge badge-${inq.status || 'new'}">${inq.status ? inq.status.toUpperCase() : 'NEW'}</span></td>
        </tr>
    `).join('');
}

function openInquiryModal(id) {
    const inq = inquiriesData.find(i => parseInt(i.id) === parseInt(id));
    if (!inq) return;

    activeInquiryId = id;
    const body = document.getElementById('inquiryModalBody');

    body.innerHTML = `
        <div style="margin-bottom: 20px; background: #f8fafc; padding: 16px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                <div>
                    <h4 style="font-size: 1.1rem; color: var(--text-primary); font-weight: 700;">${escapeHtml(inq.name)}</h4>
                    <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 2px;">
                        <a href="mailto:${escapeHtml(inq.email)}" style="color: var(--primary); text-decoration: none;">${escapeHtml(inq.email)}</a>
                        ${inq.phone ? ` &bull; <span>${escapeHtml(inq.phone)}</span>` : ''}
                    </div>
                </div>
                <span class="badge badge-${inq.status || 'new'}">${inq.status ? inq.status.toUpperCase() : 'NEW'}</span>
            </div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">Submitted: ${escapeHtml(inq.created_at || inq.timestamp || 'N/A')}</div>
        </div>

        <div class="form-group">
            <label style="font-weight: 700;">Message Content:</label>
            <div style="background-color: #fff; border: 1px solid var(--border-color); padding: 14px; border-radius: var(--radius-md); font-size: 0.92rem; line-height: 1.6; white-space: pre-wrap; color: var(--text-primary);">
                ${escapeHtml(inq.message)}
            </div>
        </div>

        <div class="form-group" style="margin-top: 20px;">
            <label for="inqStatusSelect">Update Inquiry Status</label>
            <select id="inqStatusSelect" class="form-control" style="padding-left: 14px;">
                <option value="new" ${inq.status === 'new' ? 'selected' : ''}>New / Unread</option>
                <option value="read" ${inq.status === 'read' ? 'selected' : ''}>Read</option>
                <option value="replied" ${inq.status === 'replied' ? 'selected' : ''}>Replied</option>
            </select>
        </div>

        <div class="form-group">
            <label for="inqAdminNotes">Internal Admin Notes</label>
            <textarea id="inqAdminNotes" class="form-control" rows="3" placeholder="Add private notes or response logs..." style="padding-left: 14px;">${escapeHtml(inq.admin_notes || '')}</textarea>
        </div>
    `;

    document.getElementById('inquiryModal').classList.add('active');
}

function closeInquiryModal() {
    document.getElementById('inquiryModal').classList.remove('active');
    activeInquiryId = null;
}

async function saveInquiryStatus() {
    if (!activeInquiryId) return;

    const status = document.getElementById('inqStatusSelect').value;
    const admin_notes = document.getElementById('inqAdminNotes').value.trim();

    try {
        const res = await fetch('../backend/api/admin_inquiries.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'update_status',
                id: activeInquiryId,
                status,
                admin_notes
            })
        });
        const data = await res.json();
        if (res.ok && data.status === 'success') {
            showToast('Inquiry status updated!');
            closeInquiryModal();
            loadInquiries();
            loadDashboardStats();
        } else {
            showToast(data.message || 'Failed to update inquiry status.', 'error');
        }
    } catch (err) {
        showToast('Error updating inquiry status.', 'error');
    }
}

async function deleteInquiry(id) {
    if (!confirm('Are you sure you want to delete this customer inquiry?')) return;

    try {
        const res = await fetch('../backend/api/admin_inquiries.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'delete', id })
        });
        const data = await res.json();
        if (res.ok && data.status === 'success') {
            showToast('Inquiry deleted successfully!');
            loadInquiries();
            loadDashboardStats();
        } else {
            showToast(data.message || 'Failed to delete inquiry.', 'error');
        }
    } catch (err) {
        showToast('Error deleting inquiry.', 'error');
    }
}

// =========================================================
// REGISTERED CLIENTS MANAGEMENT
// =========================================================
async function loadClients() {
    try {
        const res = await fetch('../backend/api/admin_users.php?action=list');
        if (res.status === 401) {
            showLoginScreen();
            return;
        }
        const data = await res.json();
        if (data.status === 'success') {
            clientsData = data.data || [];
            renderClients(clientsData);
            const statClientsEl = document.getElementById('statTotalClients');
            if (statClientsEl) statClientsEl.textContent = clientsData.length;
            const clientsBadge = document.getElementById('totalClientsBadge');
            if (clientsBadge) clientsBadge.textContent = clientsData.length;
        }
    } catch (err) {
        console.error('Failed to load registered clients:', err);
    }
}

function renderClients(list) {
    const tbody = document.getElementById('clientsTableBody');
    if (!tbody) return;

    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 30px; color: var(--text-muted);">No registered client accounts found.</td></tr>';
        return;
    }

    tbody.innerHTML = list.map(c => {
        const initial = (c.full_name || 'U').charAt(0).toUpperCase();
        const locationParts = [c.city, c.state, c.pincode].filter(Boolean).join(', ');
        const addressSummary = c.address
            ? escapeHtml(c.address) + (locationParts ? `<div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">${escapeHtml(locationParts)}</div>` : '')
            : (locationParts ? escapeHtml(locationParts) : '<span style="color: #94a3b8; font-style: italic;">Not provided</span>');

        return `
        <tr>
            <td><strong>#${c.id}</strong></td>
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div class="user-avatar" style="width: 34px; height: 34px; font-size: 0.85rem; flex-shrink: 0;">${escapeHtml(initial)}</div>
                    <div>
                        <strong style="color: var(--text-primary); font-size: 0.92rem;">${escapeHtml(c.full_name || 'Unnamed Client')}</strong>
                        <div style="font-size: 0.8rem; color: var(--text-muted);">${escapeHtml(c.email)}</div>
                    </div>
                </div>
            </td>
            <td>
                ${c.phone ? `<a href="tel:${escapeHtml(c.phone)}" style="color: var(--primary-dark); text-decoration: none; font-weight: 500;">${escapeHtml(c.phone)}</a>` : '<span style="color: #94a3b8; font-style: italic;">—</span>'}
            </td>
            <td style="max-width: 240px; font-size: 0.85rem;">${addressSummary}</td>
            <td>
                <span class="badge" style="background-color: #eff6ff; color: #1d4ed8;">${c.inquiry_count || 0}</span>
            </td>
            <td style="font-size: 0.8rem; color: var(--text-muted);">
                ${escapeHtml(c.created_at || '—')}
            </td>
            <td>
                <div class="action-btns">
                    <button class="btn-sm btn-secondary" onclick="openClientModal(${c.id})">
                        <i class="fa-solid fa-eye"></i> View
                    </button>
                    <button class="btn-sm btn-danger" onclick="deleteClient(${c.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>`;
    }).join('');
}

function filterClients() {
    const q = (document.getElementById('clientSearchInput')?.value || '').toLowerCase().trim();
    if (!q) {
        renderClients(clientsData);
        return;
    }
    const filtered = clientsData.filter(c =>
        (c.full_name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.address || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.state || '').toLowerCase().includes(q) ||
        (c.pincode || '').toLowerCase().includes(q)
    );
    renderClients(filtered);
}

function openClientModal(id) {
    const client = clientsData.find(c => parseInt(c.id) === parseInt(id));
    if (!client) return;

    const body = document.getElementById('clientModalBody');
    const initial = (client.full_name || 'U').charAt(0).toUpperCase();
    const cityStatePin = [client.city, client.state, client.pincode].filter(Boolean).join(', ');

    body.innerHTML = `
        <div style="display: flex; align-items: center; gap: 14px; background: #f8fafc; padding: 16px; border-radius: var(--radius-md); border: 1px solid var(--border-color); margin-bottom: 18px;">
            <div class="user-avatar" style="width: 48px; height: 48px; font-size: 1.2rem; flex-shrink: 0;">${escapeHtml(initial)}</div>
            <div>
                <h4 style="font-size: 1.1rem; color: var(--text-primary); font-weight: 700;">${escapeHtml(client.full_name)}</h4>
                <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 2px;">
                    Client ID #${client.id} &bull; Registered ${escapeHtml(client.created_at || 'N/A')}
                </div>
            </div>
        </div>

        <div class="modal-info-grid">
            <div style="background: #fff; border: 1px solid var(--border-color); padding: 12px 14px; border-radius: var(--radius-md);">
                <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 600;">Email Address</div>
                <div style="margin-top: 4px; font-size: 0.9rem; font-weight: 600;">
                    <a href="mailto:${escapeHtml(client.email)}" style="color: var(--primary); text-decoration: none;">${escapeHtml(client.email)}</a>
                </div>
            </div>
            <div style="background: #fff; border: 1px solid var(--border-color); padding: 12px 14px; border-radius: var(--radius-md);">
                <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 600;">Phone Number</div>
                <div style="margin-top: 4px; font-size: 0.9rem; font-weight: 600;">
                    ${client.phone ? `<a href="tel:${escapeHtml(client.phone)}" style="color: var(--primary); text-decoration: none;">${escapeHtml(client.phone)}</a>` : '<span style="color: #94a3b8;">Not provided</span>'}
                </div>
            </div>
        </div>

        <div style="background: #fff; border: 1px solid var(--border-color); padding: 14px; border-radius: var(--radius-md); margin-bottom: 14px;">
            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 600; margin-bottom: 4px;">Farm / Shipping Address</div>
            <div style="font-size: 0.92rem; color: var(--text-primary); line-height: 1.5;">
                ${client.address ? escapeHtml(client.address) + '<br>' : ''}
                ${cityStatePin ? escapeHtml(cityStatePin) : (!client.address ? '<span style="color: #94a3b8; font-style: italic;">No address saved yet</span>' : '')}
            </div>
        </div>

        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px 14px; border-radius: var(--radius-md); font-size: 0.88rem; color: #166534;">
            <strong>Submitted Inquiries:</strong> ${client.inquiry_count || 0}
        </div>
    `;

    document.getElementById('clientModal').classList.add('active');
}

function closeClientModal() {
    document.getElementById('clientModal').classList.remove('active');
}

async function deleteClient(id) {
    const client = clientsData.find(c => parseInt(c.id) === parseInt(id));
    const label = client ? (client.full_name + ' (' + client.email + ')') : ('Client #' + id);
    if (!confirm('Are you sure you want to delete registered account: ' + label + '?')) return;

    try {
        const res = await fetch('../backend/api/admin_users.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'delete', id })
        });
        const data = await res.json();
        if (res.ok && data.status === 'success') {
            showToast('Client account deleted successfully!');
            loadClients();
            loadDashboardStats();
        } else {
            showToast(data.message || 'Failed to delete client account.', 'error');
        }
    } catch (err) {
        showToast('Error deleting client account.', 'error');
    }
}

// =========================================================
// DATABASE SETUP TRIGGER
// =========================================================
async function triggerDatabaseSetup() {
    const outputBox = document.getElementById('dbSetupOutput');
    const jsonPre = document.getElementById('dbSetupJson');

    outputBox.style.display = 'block';
    jsonPre.textContent = 'Running MySQL database migration & seed setup...';

    try {
        const res = await fetch('../backend/api/admin_setup_db.php', { method: 'POST' });
        const data = await res.json();

        jsonPre.textContent = JSON.stringify(data, null, 2);
        if (res.status === 401) {
            showToast('Admin session expired. Please sign in again.', 'error');
            showLoginScreen();
            return;
        }
        showToast(data.message || 'Database operation complete!', data.status === 'success' ? 'success' : 'error');
        loadDashboardStats();
        loadProducts();
        loadMachinery();
        loadInquiries();
        loadClients();
    } catch (err) {
        jsonPre.textContent = 'Execution Error: Could not connect to setup endpoint.';
        showToast('Failed to execute database installer.', 'error');
    }
}

// Escape HTML Utility
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
