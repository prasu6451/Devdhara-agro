/**
 * DevDharaAgro Admin Portal Application Logic
 */

// Global State
let currentUser = null;
let productsData = [];
let machineryData = [];
let inquiriesData = [];
let activeInquiryId = null;

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    startLiveClock();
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
});

// Live Clock Helper
function startLiveClock() {
    const clockEl = document.getElementById('liveClock');
    setInterval(() => {
        const now = new Date();
        if (clockEl) {
            clockEl.textContent = now.toLocaleTimeString();
        }
    }, 1000);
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
        'database': 'Database Setup & System Diagnostics'
    };
    document.getElementById('pageTitle').textContent = pageTitles[tabName] || 'Admin Dashboard';

    if (tabName === 'machinery' && machineryData.length === 0) {
        loadMachinery();
    }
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
                <img src="${p.image_url || 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400'}" class="product-img-thumb" alt="${escapeHtml(p.name)}" onerror="this.src='https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400'">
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

    if (id) {
        const prod = productsData.find(p => parseInt(p.id) === parseInt(id));
        if (prod) {
            titleEl.textContent = 'Edit Product #' + prod.id;
            document.getElementById('prodId').value = prod.id;
            document.getElementById('prodName').value = prod.name;
            document.getElementById('prodCategory').value = prod.category;
            document.getElementById('prodPrice').value = (prod.price != null && parseFloat(prod.price) > 0) ? parseFloat(prod.price) : '';
            document.getElementById('prodImageUrl').value = prod.image_url;
            document.getElementById('prodStatus').value = prod.status || 'active';
            document.getElementById('prodDescription').value = prod.description;
        }
    } else {
        titleEl.textContent = 'Add New Product';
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
                <img src="${m.image_url || 'https://images.unsplash.com/photo-1594142393814-e58b3c7d66bf?auto=format&fit=crop&q=80&w=400'}" class="product-img-thumb" alt="${escapeHtml(m.name)}" onerror="this.src='https://images.unsplash.com/photo-1594142393814-e58b3c7d66bf?auto=format&fit=crop&q=80&w=400'">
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
                    <button class="btn-sm btn-danger" onclick="deleteMachinery(${m.id}, '${escapeHtml(m.name)}')">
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

    if (id) {
        const item = machineryData.find(m => parseInt(m.id) === parseInt(id));
        if (item) {
            titleEl.textContent = 'Edit Machinery #' + item.id;
            document.getElementById('machId').value = item.id;
            document.getElementById('machName').value = item.name;
            document.getElementById('machBadge').value = item.badge || 'Featured';
            document.getElementById('machRentPrice').value = Math.round(item.rent_price);
            document.getElementById('machBuyPrice').value = Math.round(item.buy_price);
            document.getElementById('machImageUrl').value = item.image_url;
            document.getElementById('machStatus').value = item.status || 'active';
            document.getElementById('machDescription').value = item.description;
        }
    } else {
        titleEl.textContent = 'Post Farm Machinery (Rent or Buy)';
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

async function deleteMachinery(id, name) {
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
// DATABASE SETUP TRIGGER
// =========================================================
async function triggerDatabaseSetup() {
    const outputBox = document.getElementById('dbSetupOutput');
    const jsonPre = document.getElementById('dbSetupJson');

    outputBox.style.display = 'block';
    jsonPre.textContent = 'Running MySQL database migration & seed setup...';

    try {
        const res = await fetch('../database/setup_db.php');
        const data = await res.json();

        jsonPre.textContent = JSON.stringify(data, null, 2);
        showToast(data.message || 'Database operation complete!', data.status === 'success' ? 'success' : 'error');
        loadDashboardStats();
        loadProducts();
        loadInquiries();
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
