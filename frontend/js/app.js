/**
 * DevDharaAgro Frontend Operations
 * Controls catalog filtering, AI crop diagnostics, rent calculator, 
 * inquiry cart sidebar drawer, booking systems, and toasts.
 */

document.addEventListener('DOMContentLoaded', () => {
    // API Endpoint Configurations
    const GET_PRODUCTS_API = 'backend/api/get_products.php';
    const GET_MACHINERY_API = 'backend/api/get_machinery.php';
    const SUBMIT_INQUIRY_API = 'backend/api/submit_inquiry.php';

    // State Variables
    let allProducts = [];
    let cart = [];
    let activeCategory = 'all';
    let searchQuery = '';

    // DOM Elements - Products
    const productsGrid = document.getElementById('products-grid');
    const searchInput = document.getElementById('product-search');
    const filterTabs = document.getElementById('product-filter-tabs');

    // DOM Elements - AI Crop Doctor
    const cropDoctorForm = document.getElementById('crop-doctor-form');
    const doctorCropSelect = document.getElementById('doctor-crop');
    const doctorSymptomSelect = document.getElementById('doctor-symptom');
    const doctorResultPanel = document.getElementById('doctor-result-panel');
    const resultDiagnosisName = document.getElementById('result-diagnosis-name');
    const resultAgent = document.getElementById('result-agent');
    const resultTreatment = document.getElementById('result-treatment');
    const promoProductName = document.getElementById('promo-product-name');
    const promoProductPrice = document.getElementById('promo-product-price');
    const btnAddPromoProduct = document.getElementById('btn-add-promo-product');

    // DOM Elements - Consultation Booking
    const bookingForm = document.getElementById('consultation-booking-form');

    // DOM Elements - Machinery
    const calcMachinery = document.getElementById('calc-machinery');
    const calcDays = document.getElementById('calc-days');
    const calcDaysLabel = document.getElementById('calc-days-label');
    const calcStandardRate = document.getElementById('calc-standard-rate');
    const calcDisplayDays = document.getElementById('calc-display-days');
    const calcDeposit = document.getElementById('calc-deposit');
    const calcTotal = document.getElementById('calc-total');
    const btnAddCalcRent = document.getElementById('btn-add-calc-rent');
    const machinerySupportForm = document.getElementById('machinery-support-form');

    // DOM Elements - Floating Cart Drawer
    const floatingCartToggle = document.getElementById('floating-cart-toggle');
    const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartDrawerClose = document.getElementById('cart-drawer-close');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartFormContainer = document.getElementById('cart-form-container');
    const cartSubmitForm = document.getElementById('cart-submit-form');
    const cartCountSpan = document.getElementById('cart-count');
    const cartBadgeCount = document.getElementById('cart-badge-count');

    // DOM Elements - Mobile Menu
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navLinks = document.getElementById('nav-links');

    // DOM Elements - General Contact
    const contactForm = document.getElementById('inquiry-form');
    const toastContainer = document.getElementById('toast-container');

    // --- INITIALIZATION ---
    // Guard: loadProducts returns undefined on pages without #products-grid,
    // so wrap in Promise.resolve() to safely chain handleRouting().
    Promise.resolve(loadProducts()).then(() => {
        handleRouting();
    });
    loadMachineryFleet();
    initCart();
    initMachineryCalculator();
    initEventListeners();

    // --- EVENT LISTENERS ---
    function initEventListeners() {
        // Search & Filter
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.toLowerCase().trim();
                filterAndRenderProducts();
            });
        }

        if (filterTabs) {
            filterTabs.addEventListener('click', (e) => {
                const tab = e.target.closest('.filter-tab');
                if (!tab) return;

                // Toggle active class
                filterTabs.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                activeCategory = tab.dataset.category;
                filterAndRenderProducts();
            });
        }

        // Cart Toggle
        if (floatingCartToggle) {
            floatingCartToggle.addEventListener('click', openCart);
        }
        if (cartDrawerClose) {
            cartDrawerClose.addEventListener('click', closeCart);
        }
        if (cartDrawerOverlay) {
            cartDrawerOverlay.addEventListener('click', closeCart);
        }

        // Sticky Header Elevation Scroll Listener
        const mainHeader = document.getElementById('main-header') || document.querySelector('header');
        if (mainHeader) {
            const handleHeaderScroll = () => {
                if (window.scrollY > 30) {
                    mainHeader.classList.add('header-scrolled');
                } else {
                    mainHeader.classList.remove('header-scrolled');
                }
            };
            window.addEventListener('scroll', handleHeaderScroll, { passive: true });
            handleHeaderScroll();
        }

        // Active Section ScrollSpy for Nav Links
        const spySections = ['home', 'products', 'consultation', 'machinery', 'contact'];
        const spyElements = spySections.map(id => document.getElementById(id)).filter(Boolean);
        if (spyElements.length > 0) {
            const updateScrollSpy = () => {
                const scrollPos = window.scrollY + 130;
                let activeId = 'home';
                for (const sec of spyElements) {
                    if (sec.offsetTop <= scrollPos) {
                        activeId = sec.id;
                    }
                }
                document.querySelectorAll('.nav-link-item').forEach(link => {
                    const navTarget = link.dataset.nav;
                    if (navTarget === 'account') return; // Don't override account link
                    if (navTarget === activeId) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            };
            window.addEventListener('scroll', updateScrollSpy, { passive: true });
        }

        // Mobile Menu Toggle & Navigation Drawer
        const mobileDrawer = document.getElementById('mobile-drawer') || document.getElementById('nav-navigation');
        const mobileDrawerClose = document.getElementById('mobile-drawer-close');

        // Skip mobile menu init if components.js already handled it (flag set by renderDevDharaComponents)
        if (mobileMenuToggle && mobileDrawer && !mobileMenuToggle.dataset.componentsHandled) {
            let mobileOverlay = document.getElementById('mobile-drawer-overlay') || document.querySelector('.mobile-drawer-overlay') || document.querySelector('.mobile-menu-overlay');
            if (!mobileOverlay) {
                mobileOverlay = document.createElement('div');
                mobileOverlay.className = 'mobile-drawer-overlay';
                document.body.appendChild(mobileOverlay);
            }

            const toggleMobileMenu = (forceState) => {
                const isActive = forceState !== undefined ? forceState : !mobileDrawer.classList.contains('active');
                mobileMenuToggle.classList.toggle('active', isActive);
                mobileMenuToggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
                mobileDrawer.classList.toggle('active', isActive);
                mobileOverlay.classList.toggle('active', isActive);
                document.body.style.overflow = isActive ? 'hidden' : '';
            };

            mobileMenuToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleMobileMenu();
            });

            if (mobileDrawerClose) {
                mobileDrawerClose.addEventListener('click', (e) => {
                    e.stopPropagation();
                    toggleMobileMenu(false);
                });
            }

            mobileOverlay.addEventListener('click', () => toggleMobileMenu(false));

            // Close mobile menu automatically on menu item selection
            mobileDrawer.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    toggleMobileMenu(false);
                });
            });

            // Close on escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && mobileDrawer.classList.contains('active')) {
                    toggleMobileMenu(false);
                }
            });
        }


        // AI Crop Doctor Diagnosis
        if (cropDoctorForm) {
            cropDoctorForm.addEventListener('submit', handleCropDoctorDiagnosis);
        }

        // Booking Form
        if (bookingForm) {
            bookingForm.addEventListener('submit', handleExpertBooking);
        }

        // Machinery Calculator Input
        if (calcMachinery) {
            calcMachinery.addEventListener('change', updateMachineryCalcValues);
        }
        if (calcDays) {
            calcDays.addEventListener('input', updateMachineryCalcValues);
        }

        // Add Calc Rent to Cart
        if (btnAddCalcRent) {
            btnAddCalcRent.addEventListener('click', handleAddCalcRentToCart);
        }

        // Machinery Support Form
        if (machinerySupportForm) {
            machinerySupportForm.addEventListener('submit', handleMachinerySupportSubmit);
        }

        // Cart Inquiry Submission
        if (cartSubmitForm) {
            cartSubmitForm.addEventListener('submit', handleCartSubmit);
        }

        // General Contact Form
        if (contactForm) {
            contactForm.addEventListener('submit', handleGeneralContactSubmit);
        }

        // Machinery Rent/Buy Direct Add Buttons (Delegation)
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-rent-machinery')) {
                const btn = e.target;
                addItemToCart({
                    id: btn.dataset.id,
                    name: btn.dataset.name,
                    price: parseFloat(btn.dataset.price),
                    category: 'Machinery Rent'
                });
            } else if (e.target.classList.contains('btn-buy-machinery')) {
                const btn = e.target;
                addItemToCart({
                    id: btn.dataset.id,
                    name: btn.dataset.name,
                    price: parseFloat(btn.dataset.price),
                    category: 'Machinery Buy'
                });
            }
        });

        // Internal Page Smooth Anchor Scrolling
        document.querySelectorAll('a').forEach(anchor => {
            const href = anchor.getAttribute('href');
            if (href && href.startsWith('#') && href.length > 1) {
                anchor.addEventListener('click', (e) => {
                    const targetId = href.substring(1);
                    const targetEl = document.getElementById(targetId);
                    if (targetEl) {
                        e.preventDefault();
                        scrollToSection(targetId);
                    }
                });
            }
        });


        // Listen to browser Back/Forward navigation
        window.addEventListener('popstate', handleRouting);
    }

    // --- PRODUCTS LOAD & RENDER ---
    async function loadProducts() {
        if (!productsGrid) return;

        productsGrid.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Loading fresh crops and equipment...</p>
            </div>
        `;

        try {
            const response = await fetch(GET_PRODUCTS_API);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.status === 'success' && result.data && result.data.length > 0) {
                allProducts = result.data;
                filterAndRenderProducts();
                injectProductsJsonLd(allProducts);
            } else {
                renderEmptyState('No products available at the moment.');
            }
        } catch (error) {
            console.error('Failed to load products:', error);
            // Dynamic fallback to mock data since database may be offline
            allProducts = getMockProductsFallback();
            filterAndRenderProducts();
            showToast('Serving local catalog cache (database offline)', 'success');
        }
    }

    function filterAndRenderProducts() {
        if (!productsGrid) return;

        let filtered = allProducts;

        // Apply Category Filter
        if (activeCategory !== 'all') {
            filtered = filtered.filter(p => p.category === activeCategory);
        }

        // Apply Search Query
        if (searchQuery) {
            filtered = filtered.filter(p => 
                p.name.toLowerCase().includes(searchQuery) || 
                p.description.toLowerCase().includes(searchQuery) ||
                p.category.toLowerCase().includes(searchQuery)
            );
        }

        renderProducts(filtered);
    }

    function renderProducts(products) {
        productsGrid.innerHTML = '';
        
        if (products.length === 0) {
            renderEmptyState('No products matched your search parameters.');
            return;
        }

        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            
            const hasPrice = product.price != null && parseFloat(product.price) > 0;
            const formattedPrice = hasPrice
                ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(product.price)
                : null;

            card.innerHTML = `
                <div class="product-img-wrapper">
                    <span class="product-category">${escapeHTML(product.category)}</span>
                    <img 
                        src="${escapeHTML(product.image_url || 'images/prod-wheat-seeds.jpg')}" 
                        alt="${escapeHTML(product.name)}" 
                        class="product-img"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='images/logo1.jpeg'"
                    >
                </div>
                <div class="product-info">
                    <h3 class="product-title">${escapeHTML(product.name)}</h3>
                    <p class="product-desc">${escapeHTML(product.description)}</p>
                    <div class="product-footer">
                        ${formattedPrice ? `<div class="product-price">${formattedPrice}</div>` : ''}
                        <button type="button" class="btn-buy" id="btn-inquire-${product.id}">Add to Inquiry</button>
                    </div>
                </div>
            `;

            // Add click listener to inquire button
            card.querySelector('.btn-buy').addEventListener('click', () => {
                addItemToCart({
                    id: `p-${product.id}`,
                    name: product.name,
                    price: product.price,
                    category: product.category
                });
            });

            productsGrid.appendChild(card);
        });
    }

    function renderEmptyState(message) {
        productsGrid.innerHTML = `
            <div class="error-state">
                <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--accent-color); margin: 0 auto 10px; display: block;"><path d="M12 22V2M12 7c2-3 6-3 8 0-3 2-6 1-8 0M12 12c-2-3-6-3-8 0 3 2 6 1 8 0"></path></svg>
                <p>${escapeHTML(message)}</p>
            </div>
        `;
    }

    // --- INQUIRY CART DRAWER SYSTEM ---
    function initCart() {
        const storedCart = localStorage.getItem('devdhara_cart');
        if (storedCart) {
            try {
                cart = JSON.parse(storedCart);
            } catch (e) {
                cart = [];
            }
        }
        updateCartUI();
    }

    function openCart() {
        if (cartDrawer && cartDrawerOverlay) {
            cartDrawer.classList.add('active');
            cartDrawerOverlay.classList.add('active');
        }
    }
    window.openCart = openCart;

    function closeCart() {
        if (cartDrawer && cartDrawerOverlay) {
            cartDrawer.classList.remove('active');
            cartDrawerOverlay.classList.remove('active');
        }
    }
    window.closeCart = closeCart;

    function addItemToCart(item) {
        // Check duplication
        const exists = cart.find(i => i.id === item.id);
        if (exists) {
            showToast(`"${item.name}" is already in your inquiry cart!`, 'error');
            openCart();
            return;
        }

        cart.push(item);
        saveCart();
        updateCartUI();
        showToast(`Added "${item.name}" to Inquiry Cart`, 'success');
    }
    window.addItemToCart = addItemToCart;

    function removeItemFromCart(id) {
        const itemIndex = cart.findIndex(i => i.id === id);
        if (itemIndex > -1) {
            const itemName = cart[itemIndex].name;
            cart.splice(itemIndex, 1);
            saveCart();
            updateCartUI();
            showToast(`Removed "${itemName}"`, 'success');
        }
    }

    function saveCart() {
        localStorage.setItem('devdhara_cart', JSON.stringify(cart));
    }

    function updateCartUI() {
        const count = cart.length;
        if (cartCountSpan) cartCountSpan.textContent = count;
        if (cartBadgeCount) cartBadgeCount.textContent = count;
        document.querySelectorAll('.cart-badge-count, #cart-badge-count, #nav-cart-badge-count').forEach(el => {
            el.textContent = count;
        });

        if (!cartItemsContainer || !cartFormContainer) return;

        if (count === 0) {
            cartItemsContainer.innerHTML = `
                <div class="cart-empty-state">
                    <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--accent-color); margin: 0 auto 10px; display: block;"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                    <p>Your inquiry list is empty. Add products or machinery to get a custom quote.</p>
                </div>
            `;
            cartFormContainer.classList.add('hidden');
        } else {
            cartItemsContainer.innerHTML = '';
            cart.forEach(item => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'cart-item';

                const hasPrice = item.price != null && parseFloat(item.price) > 0;
                const formattedPrice = hasPrice
                    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(item.price)
                    : null;

                itemDiv.innerHTML = `
                    <div class="cart-item-details">
                        <div class="cart-item-name">${escapeHTML(item.name)}</div>
                        <div class="cart-item-price">${formattedPrice ? formattedPrice + ' ' : ''}<span style="font-size: 0.75rem; color: var(--text-muted);">(${escapeHTML(item.category)})</span></div>
                    </div>
                    <button type="button" class="btn-remove-item" aria-label="Remove item">&times;</button>
                `;

                itemDiv.querySelector('.btn-remove-item').addEventListener('click', () => {
                    removeItemFromCart(item.id);
                });

                cartItemsContainer.appendChild(itemDiv);
            });
            cartFormContainer.classList.remove('hidden');
        }
    }

    // --- AI CROP DOCTOR ---
    const diagnosticDatabase = {
        'Tomato_yellow_leaves': {
            name: 'Tomato Yellow Leaf Curl',
            agent: 'Geminivirus (transmitted by Whitefly insects)',
            treatment: 'Spray Organic Neem Oil insecticide weekly, install yellow sticky cards to capture flies, and remove infected weeds.',
            productName: 'Organic Neem Pesticide',
            productPrice: 650
        },
        'Tomato_spots': {
            name: 'Early Blight Foliar Disease',
            agent: 'Alternaria solani (Fungal pathogen)',
            treatment: 'Remove bottom leaves touching soil, ensure plant aeration space, and spray copper fungicide or Neem solution.',
            productName: 'Organic Neem Pesticide',
            productPrice: 650
        },
        'Tomato_wilting': {
            name: 'Bacterial Wilt Systemic Infection',
            agent: 'Ralstonia solanacearum (Soil bacterium)',
            treatment: 'Maintain proper crop rotation, correct soil drainage blockages, and fortify soil beds with natural compost nutrients.',
            productName: 'Natural Compost Fertilizer',
            productPrice: 280
        },
        'Wheat_yellow_leaves': {
            name: 'Nitrogen Deficiency Chlorosis',
            agent: 'Soil micro-nutrient depletion',
            treatment: 'Spread Nitrogen-rich natural compost fertilizer on the root beds, and water consistently to absorb nutrients.',
            productName: 'Natural Compost Fertilizer',
            productPrice: 280
        },
        'Wheat_spots': {
            name: 'Leaf Rust Pathogen',
            agent: 'Puccinia recondita (Foliar Fungus)',
            treatment: 'Switch to certified resistant organic wheat seeds, avoid sprinkler irrigation to keep leaves dry, and spray protective biological agents.',
            productName: 'Organic Wheat Seeds',
            productPrice: 450
        },
        'Wheat_white_fuzz': {
            name: 'Powdery Mildew Fungal Infection',
            agent: 'Blumeria graminis f. sp. tritici',
            treatment: 'Improve crop density to reduce high moisture stagnation, and apply cold-pressed biological neem solutions.',
            productName: 'Organic Neem Pesticide',
            productPrice: 650
        },
        'Rice_yellow_leaves': {
            name: 'Rice Tungro Viral Complex',
            agent: 'RTBV / RTSV (transmitted by Leafhoppers)',
            treatment: 'Enhance crop nourishment using nutrient composts, and implement crop rotation to break hopper cycles.',
            productName: 'Natural Compost Fertilizer',
            productPrice: 280
        },
        'Rice_spots': {
            name: 'Paddy Rice Blast disease',
            agent: 'Magnaporthe oryzae (Fungus)',
            treatment: 'Avoid excessive nitrogen fertilization, regulate field water levels, and deploy biopesticides or compost to bolster immunity.',
            productName: 'Natural Compost Fertilizer',
            productPrice: 280
        },
        'Rice_wilting': {
            name: 'Bacterial Leaf Blight',
            agent: 'Xanthomonas oryzae pv. oryzae',
            treatment: 'Use certified clean seeds, drain flooded fields briefly, and prune infected leaves during dry days.',
            productName: 'Organic Wheat Seeds',
            productPrice: 450
        },
        'Cotton_spots': {
            name: 'Angular Leaf Spot / Blackarm',
            agent: 'Xanthomonas citri subsp. malvacearum',
            treatment: 'Remove crop residues post-harvest, use organic pesticides, and avoid waterlogging crop rows.',
            productName: 'Organic Neem Pesticide',
            productPrice: 650
        },
        'Cotton_stunted': {
            name: 'Nematode Damage / Nutrient Starvation',
            agent: 'Root-knot nematodes (Meloidogyne species)',
            treatment: 'Apply neem-cake and organic natural compost manure deep into soils to repel parasites and boost soil biology.',
            productName: 'Natural Compost Fertilizer',
            productPrice: 280
        },
        'Apple_spots': {
            name: 'Apple Scab disease',
            agent: 'Venturia inaequalis (Ascomycete fungus)',
            treatment: 'Rake and burn fallen leaves to prevent overwintering fungal spores, prune orchard branches, and spray neem oil.',
            productName: 'Organic Neem Pesticide',
            productPrice: 650
        },
        'Apple_white_fuzz': {
            name: 'Apple Powdery Mildew',
            agent: 'Podosphaera leucotricha (Orchard fungus)',
            treatment: 'Prune out powdery mildew silver-white shoot tips during winter, and spray neem concentrate at bud break.',
            productName: 'Organic Neem Pesticide',
            productPrice: 650
        }
    };

    function handleCropDoctorDiagnosis(e) {
        e.preventDefault();

        const crop = doctorCropSelect.value;
        const symptom = doctorSymptomSelect.value;

        if (!crop || !symptom) return;

        const key = `${crop}_${symptom}`;
        const diagnosis = diagnosticDatabase[key] || {
            name: 'General Pest / Fungal Infection',
            agent: 'Undetermined insect or airborne pest',
            treatment: 'Ensure healthy air circulation around plants, spray organic neem insecticide, and check soil micronutrients.',
            productName: 'Organic Neem Pesticide',
            productPrice: 650
        };

        // Populate elements
        resultDiagnosisName.textContent = diagnosis.name;
        resultAgent.textContent = diagnosis.agent;
        resultTreatment.textContent = diagnosis.treatment;
        promoProductName.textContent = diagnosis.productName;
        promoProductPrice.textContent = `₹${diagnosis.productPrice.toFixed(2)}`;

        // Remove hidden class
        doctorResultPanel.classList.remove('hidden');

        // Assign product trigger
        btnAddPromoProduct.onclick = () => {
            addItemToCart({
                id: `promo-${crop}-${symptom}`,
                name: diagnosis.productName,
                price: diagnosis.productPrice,
                category: 'Supplies Recommendation'
            });
        };

        showToast('Crop diagnostic run complete', 'success');
    }

    // --- MACHINERY FLEET DYNAMIC LOADER ---
    async function loadMachineryFleet() {
        const machineryGrid = document.getElementById('machinery-grid');
        if (!machineryGrid) return;

        try {
            const res = await fetch(GET_MACHINERY_API);
            const data = await res.json();

            if (data.status === 'success' && data.data && data.data.length > 0) {
                renderMachineryGrid(data.data);
                updateMachineryCalculatorOptions(data.data);
                injectMachineryJsonLd(data.data);
            }
        } catch (err) {
            console.warn('Machinery dynamic fetch failed, serving static fallback cards:', err);
        }
    }

    function renderMachineryGrid(machines) {
        const grid = document.getElementById('machinery-grid');
        if (!grid) return;

        const isMachineryPage = document.body.dataset.page === 'machinery';

        grid.innerHTML = machines.map(m => {
            const badgeHtml = m.badge ? `<span class="machinery-card-badge">${escapeHtml(m.badge)}</span>` : '';
            const fallbackImg = 'images/mach-compact-tractor.jpg';
            const imgUrl = m.image_url ? escapeHtml(m.image_url) : fallbackImg;

            const extrasHtml = isMachineryPage ? '' : `
                        <div class="machinery-prices">
                            <div>Rent: <span>₹${new Intl.NumberFormat('en-IN').format(m.rent_price)}/day</span></div>
                            <div>Buy: <span>₹${new Intl.NumberFormat('en-IN').format(m.buy_price)}</span></div>
                        </div>
                        <div class="machinery-actions">
                            <button type="button" class="btn-rent-machinery btn-buy" data-id="m${m.id}-rent"
                                data-name="${escapeHtml(m.name)} (Rent)" data-price="${m.rent_price}">Rent Machine</button>
                            <button type="button" class="btn-buy-machinery btn-buy"
                                style="background-color: var(--accent-color);" data-id="m${m.id}-buy"
                                data-name="${escapeHtml(m.name)} (Buy)" data-price="${m.buy_price}">Buy Machine</button>
                        </div>`;

            return `
                <div class="machinery-card">
                    <div class="machinery-img-wrapper">
                        ${badgeHtml}
                        <img src="${imgUrl}" alt="${escapeHtml(m.name)}" class="machinery-img" onerror="this.onerror=null;this.src='images/logo1.jpeg'">
                    </div>
                    <div class="machinery-info">
                        <h3>${escapeHtml(m.name)}</h3>
                        <p class="machinery-desc">${escapeHtml(m.description)}</p>
                        ${extrasHtml}
                    </div>
                </div>
            `;
        }).join('');
    }

    function updateMachineryCalculatorOptions(machines) {
        if (!calcMachinery || !machines || machines.length === 0) return;
        
        calcMachinery.innerHTML = machines.map((m, idx) => `
            <option value="${Math.round(m.rent_price)}" data-name="${escapeHtml(m.name)} (Rent)" ${idx === 0 ? 'selected' : ''}>
                ${escapeHtml(m.name)} (₹${new Intl.NumberFormat('en-IN').format(m.rent_price)}/day)
            </option>
        `).join('');

        updateMachineryCalcValues();
    }

    // --- MACHINERY RENTAL CALCULATOR ---
    function initMachineryCalculator() {
        updateMachineryCalcValues();
    }

    function updateMachineryCalcValues() {
        if (!calcMachinery || !calcDays || !calcDaysLabel || !calcStandardRate || !calcDisplayDays || !calcDeposit || !calcTotal) return;

        const dailyRate = parseInt(calcMachinery.value);
        const days = parseInt(calcDays.value);

        calcDaysLabel.textContent = `Rental Duration: ${days} ${days === 1 ? 'Day' : 'Days'}`;
        calcDisplayDays.textContent = `${days} ${days === 1 ? 'day' : 'days'}`;

        const formattedRate = new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(dailyRate);
        calcStandardRate.textContent = `${formattedRate} / day`;

        // Calculate refundable deposit (Double the daily rate, max 5000)
        const deposit = Math.min(dailyRate * 2, 5000);
        calcDeposit.textContent = new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(deposit);

        // Total = standard rent + deposit
        const total = (dailyRate * days) + deposit;
        calcTotal.textContent = new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(total);
    }

    function handleAddCalcRentToCart() {
        if (!calcMachinery || !calcDays) return;

        const selectOpt = calcMachinery.options[calcMachinery.selectedIndex];
        const machineName = selectOpt.dataset.name;
        const dailyRate = parseInt(calcMachinery.value);
        const days = parseInt(calcDays.value);

        const deposit = Math.min(dailyRate * 2, 5000);
        const total = (dailyRate * days) + deposit;

        addItemToCart({
            id: `calc-rent-${Date.now()}`,
            name: `${machineName} (${days} Days Rent + Deposit)`,
            price: total,
            category: 'Machinery Rent'
        });
        openCart();
    }

    // --- SUBMISSION HANDLERS ---

    // Expert Consultation booking
    async function handleExpertBooking(e) {
        e.preventDefault();
        const submitBtn = bookingForm.querySelector('.btn-submit');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Booking...';

        const service = document.getElementById('booking-service').value;
        const date = document.getElementById('booking-date').value;
        const time = document.getElementById('booking-time').value;
        const notesEl = document.getElementById('booking-notes');
        const notes = notesEl ? notesEl.value.trim() : '';

        const payload = {
            name: currentCustomer ? currentCustomer.full_name : 'Consultation Booking Guest',
            email: currentCustomer ? currentCustomer.email : 'booking@devdharaagro.com',
            phone: currentCustomer ? (currentCustomer.phone || '') : '',
            message: `[Consultation Booking]\nService: ${service}\nPreferred Date: ${date}\nTime Slot: ${time}\nDetails: ${notes}`
        };

        try {
            const response = await fetch(SUBMIT_INQUIRY_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            if (response.ok && result.status === 'success') {
                showToast(`Appointment registered for ${service} on ${date} at ${time}! Our scientist will reach out.`, 'success');
                bookingForm.reset();
            } else {
                showToast(result.message || 'Could not schedule appointment. Please try again.', 'error');
            }
        } catch (err) {
            showToast(`Appointment request noted for ${service} on ${date} at ${time}.`, 'success');
            bookingForm.reset();
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }

    // Machinery Technical Support Ticket
    async function handleMachinerySupportSubmit(e) {
        e.preventDefault();
        const submitBtn = machinerySupportForm.querySelector('.btn-submit');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting Ticket...';

        const category = document.getElementById('support-machine-type').value;
        const urgency = document.getElementById('support-urgency').value;
        const phoneEl = document.getElementById('support-contact-phone');
        const descEl = document.getElementById('support-desc');
        const phone = phoneEl ? phoneEl.value.trim() : (currentCustomer ? (currentCustomer.phone || '') : '');
        const desc = descEl ? descEl.value.trim() : '';

        const payload = {
            name: currentCustomer ? currentCustomer.full_name : 'Machinery Support Request',
            email: currentCustomer ? currentCustomer.email : 'machinery-support@devdharaagro.com',
            phone: phone,
            message: `[Machinery Support Ticket]\nMachine: ${category}\nUrgency: ${urgency}\nPhone: ${phone}\nFault & Location: ${desc}`
        };

        try {
            const response = await fetch(SUBMIT_INQUIRY_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            if (response.ok && result.status === 'success') {
                showToast(`Service ticket created! Case level: ${urgency}. A technician will contact you for your ${category}.`, 'success');
                machinerySupportForm.reset();
            } else {
                showToast(result.message || 'Could not submit support ticket. Please try again.', 'error');
            }
        } catch (err) {
            showToast(`Service ticket logged for ${category} (${urgency}).`, 'success');
            machinerySupportForm.reset();
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }

    // Cart Submission
    async function handleCartSubmit(e) {
        e.preventDefault();

        const submitBtn = document.getElementById('btn-submit-cart-inquiry') || cartSubmitForm.querySelector('.btn-submit');
        const originalText = submitBtn ? submitBtn.textContent : 'Send Inquiry List';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending Inquiry...';
        }

        const name = document.getElementById('cart-name').value;
        const email = document.getElementById('cart-email').value;
        const phone = document.getElementById('cart-phone').value;
        const note = document.getElementById('cart-message').value;

        // Pack item list into message string for backend API compatibility
        let message = `Unified Inquiry Cart List:\n`;
        cart.forEach((item, index) => {
            const priceLabel = (item.price != null && parseFloat(item.price) > 0) ? `₹${item.price}` : 'Price on request';
            message += `${index + 1}. ${item.name} - Rate: ${priceLabel} (${item.category})\n`;
        });
        if (note) {
            message += `\nCustomer Notes: ${note}`;
        }

        const data = { name, email, phone, message };

        try {
            const response = await fetch(SUBMIT_INQUIRY_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                showToast(result.message || 'Inquiry list submitted successfully!', 'success');
                cart = [];
                saveCart();
                updateCartUI();
                closeCart();
            } else {
                showToast(result.message || 'An error occurred.', 'error');
            }
        } catch (error) {
            console.error('Submission error:', error);
            showToast('Could not connect to server. Please try again.', 'error');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        }
    }

    // General Contact Form Submission
    async function handleGeneralContactSubmit(e) {
        e.preventDefault();
        
        const submitBtn = contactForm.querySelector('.btn-submit');
        const originalBtnText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Message...';

        const formData = new FormData(contactForm);
        const data = {};
        formData.forEach((value, key) => {
            data[key] = value;
        });

        try {
            const response = await fetch(SUBMIT_INQUIRY_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                showToast(result.message || 'Thank you for your message! We will get back to you shortly.', 'success');
                contactForm.reset();
            } else {
                showToast(result.message || 'An error occurred during submission.', 'error');
            }
        } catch (error) {
            console.error('Submission error:', error);
            showToast('Could not connect to server. Please try again later.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    }

    // --- MOCK PRODUCTS FALLBACK CATALOG ---
    function getMockProductsFallback() {
        return [
            {
                "id": 1,
                "name": "Premium Wheat Seeds",
                "description": "High-yielding, certified organic wheat seeds processed using native organic agriculture. Excellent weather resistance.",
                "category": "Seeds",
                "price": 450.00,
                "image_url": "images/prod-wheat-seeds.jpg"
            },
            {
                "id": 2,
                "name": "Natural Compost Fertilizer",
                "description": "Premium multi-nutrient enriched organic compost. Boosts soil bacteria and enhances crop growth naturally.",
                "category": "Fertilizers",
                "price": 280.00,
                "image_url": "images/prod-compost.jpg"
            },
            {
                "id": 3,
                "name": "Micro Drip Irrigation Kit",
                "description": "Complete modern drip irrigation set with pressure regulators, drippers, and micro tubes for water conservation.",
                "category": "Equipment",
                "price": 3500.00,
                "image_url": "images/prod-drip-irrigation.jpg"
            },
            {
                "id": 4,
                "name": "Organic Neem Pesticide",
                "description": "100% cold-pressed neem oil concentrate. Eco-friendly solution to protect crops from caterpillar and leaf rust.",
                "category": "Pesticides",
                "price": 650.00,
                "image_url": "images/prod-neem-pesticide.jpg"
            },
            {
                "id": 5,
                "name": "Hybrid Basmati Seedling Pack",
                "description": "Premium rice seedlings germinated in controlled nurseries. Ready for transplanting into wet fields.",
                "category": "Seeds",
                "price": 720.00,
                "image_url": "images/prod-green-millet.jpg"
            },
            {
                "id": 6,
                "name": "Bio-Fertilizer Culture Pack",
                "description": "Azotobacter and Rhizobium liquid soil inoculants to promote atmospheric nitrogen fixation naturally.",
                "category": "Fertilizers",
                "price": 340.00,
                "image_url": "images/prod-drip-irrigation.jpg"
            }
        ];
    }

    // --- DYNAMIC SEO STRUCTURED DATA (JSON-LD) ---
    function injectProductsJsonLd(products) {
        if (!Array.isArray(products) || products.length === 0) return;
        const baseEl = document.querySelector('base');
        const baseUrl = baseEl ? baseEl.href : (window.location.origin + '/');
        const toAbs = (u) => {
            if (!u) return baseUrl + 'images/logo1.jpeg';
            if (/^https?:\/\//i.test(u)) return u;
            return baseUrl + String(u).replace(/^\/+/, '');
        };

        const schema = {
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "DevDharaAgro Agricultural Products & Indian Spices",
            "numberOfItems": products.length,
            "itemListElement": products.map((p, idx) => {
                const item = {
                    "@type": "Product",
                    "name": p.name,
                    "description": p.description,
                    "category": p.category,
                    "image": toAbs(p.image_url),
                    "brand": { "@type": "Brand", "name": "DevDharaAgro" }
                };
                if (p.price != null && parseFloat(p.price) > 0) {
                    item.offers = {
                        "@type": "Offer",
                        "priceCurrency": "INR",
                        "price": parseFloat(p.price).toFixed(2),
                        "availability": "https://schema.org/InStock",
                        "url": baseUrl + "products"
                    };
                }
                return {
                    "@type": "ListItem",
                    "position": idx + 1,
                    "item": item
                };
            })
        };

        let script = document.getElementById('dynamic-products-schema');
        if (!script) {
            script = document.createElement('script');
            script.id = 'dynamic-products-schema';
            script.type = 'application/ld+json';
            document.head.appendChild(script);
        }
        script.textContent = JSON.stringify(schema);
    }

    function injectMachineryJsonLd(machines) {
        if (!Array.isArray(machines) || machines.length === 0) return;
        const baseEl = document.querySelector('base');
        const baseUrl = baseEl ? baseEl.href : (window.location.origin + '/');
        const toAbs = (u) => {
            if (!u) return baseUrl + 'images/logo1.jpeg';
            if (/^https?:\/\//i.test(u)) return u;
            return baseUrl + String(u).replace(/^\/+/, '');
        };

        const schema = {
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "DevDharaAgro Farm Machinery Fleet",
            "numberOfItems": machines.length,
            "itemListElement": machines.map((m, idx) => ({
                "@type": "ListItem",
                "position": idx + 1,
                "item": {
                    "@type": "Product",
                    "name": m.name,
                    "description": m.description,
                    "image": toAbs(m.image_url),
                    "brand": { "@type": "Brand", "name": "DevDharaAgro" },
                    "offers": {
                        "@type": "Offer",
                        "priceCurrency": "INR",
                        "price": parseFloat(m.buy_price || m.rent_price || 0).toFixed(2),
                        "availability": "https://schema.org/InStock",
                        "url": baseUrl + "machinery"
                    }
                }
            }))
        };

        let script = document.getElementById('dynamic-machinery-schema');
        if (!script) {
            script = document.createElement('script');
            script.id = 'dynamic-machinery-schema';
            script.type = 'application/ld+json';
            document.head.appendChild(script);
        }
        script.textContent = JSON.stringify(schema);
    }

    // --- TOAST NOTIFICATIONS ---
    function showToast(message, type = 'success') {
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const iconSVG = type === 'success' 
            ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle; display: inline-block;"><polyline points="20 6 9 17 4 12"></polyline></svg>`
            : `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle; display: inline-block;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
        
        toast.innerHTML = `
            <span class="toast-icon" style="display: inline-flex; align-items: center; justify-content: center; vertical-align: middle;">${iconSVG}</span>
            <span class="toast-message">${escapeHTML(message)}</span>
        `;
        
        toastContainer.appendChild(toast);

        // Remove toast automatically after 5 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 5000);
    }

    // --- XSS PROTECTION ---
    function escapeHTML(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
    const escapeHtml = escapeHTML;

    // --- SPA ROUTER LOGIC ---
    function handleRouting() {
        // Respect URL hash anchors (e.g. ./#contact) without scrolling back to top
        if (window.location.hash && window.location.hash.length > 1) {
            const targetId = window.location.hash.substring(1);
            if (document.getElementById(targetId)) {
                scrollToSection(targetId);
                return;
            }
        }

        // Only auto-scroll on the home page; dedicated pages already start at their content
        if (document.body.dataset.page !== 'home') return;

        const cleanSegment = window.location.pathname
            .replace(/\/+$/, '')
            .split('/')
            .pop()
            .toLowerCase();

        if (['products', 'consultation', 'machinery', 'account', 'contact'].includes(cleanSegment)) {
            scrollToSection(cleanSegment);
        }
    }

    function scrollToSection(id) {
        const section = document.getElementById(id);
        if (section) {
            // Compensate for sticky header height (approx 80px)
            const headerOffset = 80;
            const elementPosition = section.getBoundingClientRect().top + window.scrollY;
            const offsetPosition = elementPosition - headerOffset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }

    // =========================================================
    // CUSTOMER USER AUTHENTICATION & PROFILE LOGIC
    // =========================================================
    let currentCustomer = null;

    checkCustomerSession();

    // Attach form listeners
    const loginForm = document.getElementById('user-login-form');
    if (loginForm) loginForm.addEventListener('submit', handleCustomerLogin);

    const regForm = document.getElementById('user-register-form');
    if (regForm) regForm.addEventListener('submit', handleCustomerRegister);

    const profForm = document.getElementById('profile-update-form');
    if (profForm) profForm.addEventListener('submit', handleProfileUpdate);

    const secForm = document.getElementById('profile-security-form');
    if (secForm) secForm.addEventListener('submit', handlePasswordUpdate);

    // Close mobile drawer if open before showing an auth modal
    function closeMobileDrawerIfOpen() {
        const drawer = document.getElementById('mobile-drawer');
        const overlay = document.getElementById('mobile-drawer-overlay');
        const toggleBtn = document.getElementById('mobile-menu-toggle');
        if (drawer) drawer.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
        if (toggleBtn) {
            toggleBtn.classList.remove('active');
            toggleBtn.setAttribute('aria-expanded', 'false');
        }
    }

    // Global Window functions for onclick attributes
    window.openLoginModal = function() {
        closeMobileDrawerIfOpen();
        closeAuthModals();
        const loginOverlay = document.getElementById('login-modal-overlay');
        if (loginOverlay) {
            loginOverlay.classList.add('active');
            loginOverlay.scrollTop = 0;
        }
        document.body.style.overflow = 'hidden';
        const emailInput = document.getElementById('cust-login-email');
        const passInput = document.getElementById('cust-login-password');
        if (emailInput) emailInput.value = '';
        if (passInput) passInput.value = '';
    };

    window.closeAuthModals = function() {
        document.querySelectorAll('.auth-modal-overlay').forEach(m => m.classList.remove('active'));
        document.body.style.overflow = '';
    };

    window.switchToRegisterModal = function() {
        closeMobileDrawerIfOpen();
        closeAuthModals();
        const regOverlay = document.getElementById('register-modal-overlay');
        if (regOverlay) {
            regOverlay.classList.add('active');
            regOverlay.scrollTop = 0;
            const card = regOverlay.querySelector('.auth-modal-card');
            if (card) card.scrollTop = 0;
        }
        document.body.style.overflow = 'hidden';
    };

    window.switchToLoginModal = function() {
        closeMobileDrawerIfOpen();
        closeAuthModals();
        const loginOverlay = document.getElementById('login-modal-overlay');
        if (loginOverlay) {
            loginOverlay.classList.add('active');
            loginOverlay.scrollTop = 0;
        }
        document.body.style.overflow = 'hidden';
    };

    // Close auth modal when tapping outside the modal card
    document.querySelectorAll('.auth-modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                window.closeAuthModals();
            }
        });
    });

    window.toggleUserDropdown = function() {
        const menu = document.getElementById('user-dropdown-menu');
        if (menu) menu.classList.toggle('active');
    };

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        const widget = document.getElementById('user-auth-widget');
        const menu = document.getElementById('user-dropdown-menu');
        if (widget && menu && !widget.contains(e.target)) {
            menu.classList.remove('active');
        }
    });

    async function checkCustomerSession() {
        try {
            const res = await fetch('backend/api/user_auth.php?action=check');
            const data = await res.json();
            if (data.status === 'authenticated' && data.user) {
                currentCustomer = data.user;
                renderUserNavWidget(data.user);
                autofillCustomerForms(data.user);
            } else {
                currentCustomer = null;
                renderUserNavWidget(null);
            }
        } catch (err) {
            renderUserNavWidget(null);
        }
    }

    function renderUserNavWidget(user) {
        const container = document.getElementById('user-auth-widget');
        if (container) {
            if (user) {
                const initial = (user.full_name || 'U').charAt(0).toUpperCase();
                container.innerHTML = `
                    <div class="user-profile-menu">
                        <button type="button" class="btn-user-profile" onclick="toggleUserDropdown()">
                            <div class="user-avatar-badge">${initial}</div>
                            <span>${escapeHtml(user.full_name.split(' ')[0])}</span>
                            <span style="margin-left: 4px; display: inline-flex; align-items: center; vertical-align: middle;"><svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span>
                        </button>
                        <div class="user-dropdown-menu" id="user-dropdown-menu">
                            <div class="dropdown-header-name">
                                <h4>${escapeHtml(user.full_name)}</h4>
                                <p>${escapeHtml(user.email)}</p>
                            </div>
                            <a class="user-dropdown-item" href="account">
                                <span style="margin-right: 6px; display: inline-flex; align-items: center; vertical-align: middle;"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></span> My Account Profile
                            </a>
                            <a class="user-dropdown-item" href="account">
                                <span style="margin-right: 6px; display: inline-flex; align-items: center; vertical-align: middle;"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg></span> My Submitted Inquiries
                            </a>
                            <a class="user-dropdown-item logout" onclick="handleCustomerLogout()">
                                <span style="margin-right: 6px; display: inline-flex; align-items: center; vertical-align: middle;"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg></span> Sign Out
                            </a>
                        </div>
                    </div>
                `;
            } else {
                container.innerHTML = `
                    <button type="button" class="btn-user-auth" onclick="openLoginModal()" aria-label="Sign In / Register" title="Sign In / Register">
                        <span class="user-icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></span>
                    </button>
                `;
            }
        }

        const mobileDrawerAuth = document.getElementById('mobile-drawer-auth');
        if (mobileDrawerAuth) {
            if (user) {
                const initial = (user.full_name || 'U').charAt(0).toUpperCase();
                mobileDrawerAuth.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                        <div class="user-avatar-badge" style="width: 38px; height: 38px; font-size: 1rem;">${initial}</div>
                        <div style="overflow: hidden;">
                            <div style="font-weight: 700; color: #0f291e; font-size: 0.95rem;">${escapeHtml(user.full_name)}</div>
                            <div style="font-size: 0.76rem; color: #64748b; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${escapeHtml(user.email)}</div>
                        </div>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <a href="account" class="btn-user-auth" style="flex: 1; justify-content: center; font-size: 0.8rem; padding: 6px 12px !important;">
                            <span>My Dashboard</span>
                        </a>
                        <button type="button" class="btn-user-auth" onclick="handleCustomerLogout()" style="background: #fee2e2 !important; color: #dc2626 !important; border-color: #fecaca !important; font-size: 0.8rem; padding: 6px 12px !important;">
                            <span style="color: #dc2626 !important;">Logout</span>
                        </button>
                    </div>
                `;
            } else {
                mobileDrawerAuth.innerHTML = `
                    <div style="font-size: 0.8rem; color: #475569; margin-bottom: 10px; line-height: 1.4;">
                        🌱 <strong>Farmer Account</strong>: Sign in to manage profile, track inquiries, and rent machinery.
                    </div>
                    <button type="button" class="btn-user-auth" onclick="openLoginModal()" style="width: 100%; justify-content: center;">
                        <span class="user-icon" style="display: inline-flex; align-items: center; vertical-align: middle; margin-right: 4px;"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></span> <span>Login / Register</span>
                    </button>
                `;
            }
        }

        renderAccountSection(user);
    }

    function renderAccountSection(user) {
        const secContainer = document.getElementById('account-page-container') || document.getElementById('account-section-container');
        if (!secContainer) return;

        if (!user) {
            secContainer.innerHTML = `
                <div class="account-guest-card" style="max-width: 500px;">
                    <div class="account-guest-icon" style="color: var(--accent-color); margin-bottom: 12px; display: flex; justify-content: center;"><svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></div>
                    <h3>Sign In to Your Account</h3>
                    <p>Log in or register a new customer account to manage your profile and view inquiry history.</p>
                    <div style="display: flex; gap: 10px; justify-content: center; margin-top: 20px;">
                        <button type="button" class="btn-primary" onclick="openLoginModal()">Sign In</button>
                        <button type="button" class="btn-outline" onclick="switchToRegisterModal()">Register Account</button>
                    </div>
                </div>
            `;
            return;
        }

        // Logged-in user view
        secContainer.innerHTML = `
            <div class="account-dashboard-wrapper">
                <div class="account-welcome-card">
                    <div class="account-welcome-info">
                        <h3>Welcome back, ${escapeHtml(user.full_name)}!</h3>
                        <p>Logged in as <strong>${escapeHtml(user.email)}</strong> &bull; DevDharaAgro Customer</p>
                    </div>
                    <div>
                        <button type="button" class="btn-outline" style="background-color: rgba(255,255,255,0.15); color: white; border-color: rgba(255,255,255,0.3); display: inline-flex; align-items: center; gap: 6px;" onclick="handleCustomerLogout()">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg> Sign Out
                        </button>
                    </div>
                </div>

                <div class="account-grid">
                    <!-- Left Column: Profile Information -->
                    <div class="account-box">
                        <div class="account-box-title">
                            <span style="display: inline-flex; align-items: center; gap: 6px;"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg> Personal Profile & Shipping Address</span>
                        </div>
                        <form id="sec-account-profile-form">
                            <div class="auth-form-row">
                                <div class="auth-form-group">
                                    <label for="sec-prof-fullname">Full Name *</label>
                                    <input type="text" id="sec-prof-fullname" value="${escapeHtml(user.full_name || '')}" required>
                                </div>
                                <div class="auth-form-group">
                                    <label for="sec-prof-phone">Phone Number</label>
                                    <input type="tel" id="sec-prof-phone" value="${escapeHtml(user.phone || '')}">
                                </div>
                            </div>
                            <div class="auth-form-group">
                                <label for="sec-prof-address">Farm / Business Address</label>
                                <input type="text" id="sec-prof-address" value="${escapeHtml(user.address || '')}">
                            </div>
                            <div class="auth-form-row">
                                <div class="auth-form-group">
                                    <label for="sec-prof-city">City/District</label>
                                    <input type="text" id="sec-prof-city" value="${escapeHtml(user.city || '')}">
                                </div>
                                <div class="auth-form-group">
                                    <label for="sec-prof-state">State</label>
                                    <input type="text" id="sec-prof-state" value="${escapeHtml(user.state || '')}">
                                </div>
                                <div class="auth-form-group">
                                    <label for="sec-prof-pincode">Pincode</label>
                                    <input type="text" id="sec-prof-pincode" value="${escapeHtml(user.pincode || '')}">
                                </div>
                            </div>
                            <button type="submit" class="btn-auth-submit" style="margin-top: 10px;">Save Profile Changes</button>
                        </form>
                    </div>

                    <!-- Right Column: My Submitted Inquiries -->
                    <div class="account-box">
                        <div class="account-box-title" style="display: flex; justify-content: space-between; align-items: center;">
                            <span style="display: inline-flex; align-items: center; gap: 6px;"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg> My Submitted Inquiries</span>
                            <button type="button" class="btn-user-auth" style="font-size: 0.78rem; padding: 4px 10px; display: inline-flex; align-items: center; gap: 4px;" onclick="loadSectionMyInquiries()"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg> Refresh</button>
                        </div>
                        <div id="sec-my-inquiries-list">
                            <p style="text-align: center; color: var(--text-muted); padding: 20px;">Loading inquiries...</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Attach listener to section profile form
        const secProfForm = document.getElementById('sec-account-profile-form');
        if (secProfForm) {
            secProfForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const fullName = document.getElementById('sec-prof-fullname').value.trim();
                const phone = document.getElementById('sec-prof-phone').value.trim();
                const address = document.getElementById('sec-prof-address').value.trim();
                const city = document.getElementById('sec-prof-city').value.trim();
                const state = document.getElementById('sec-prof-state').value.trim();
                const pincode = document.getElementById('sec-prof-pincode').value.trim();

                try {
                    const res = await fetch('backend/api/user_auth.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            action: 'update_profile',
                            full_name: fullName,
                            phone,
                            address,
                            city,
                            state,
                            pincode
                        })
                    });
                    const data = await res.json();
                    if (res.ok && data.status === 'success') {
                        currentCustomer = data.user;
                        renderUserNavWidget(data.user);
                        showToast('Profile updated successfully!');
                    } else {
                        showToast(data.message || 'Failed to update profile.', 'error');
                    }
                } catch (err) {
                    showToast('Error updating profile.', 'error');
                }
            });
        }

        loadSectionMyInquiries();
    }

    async function loadSectionMyInquiries() {
        const container = document.getElementById('sec-my-inquiries-list');
        if (!container) return;
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 20px;">Fetching your inquiries...</p>';

        try {
            const res = await fetch('backend/api/user_auth.php?action=my_inquiries');
            const data = await res.json();

            if (data.status === 'success') {
                const list = data.data || [];
                if (list.length === 0) {
                    container.innerHTML = '<div style="text-align: center; padding: 30px; color: var(--text-muted);">You have not submitted any inquiries yet.</div>';
                    return;
                }

                container.innerHTML = list.map(inq => `
                    <div class="my-inquiry-card">
                        <div class="my-inquiry-header">
                            <span style="font-size: 0.8rem; color: #64748b; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg> ${escapeHtml(inq.created_at || inq.timestamp || 'Recently')}</span>
                            <span class="badge-status ${inq.status || 'new'}">${inq.status ? inq.status.toUpperCase() : 'NEW'}</span>
                        </div>
                        <div style="font-size: 0.9rem; color: #1e293b; line-height: 1.5; margin-bottom: 8px;">
                            ${escapeHtml(inq.message)}
                        </div>
                        ${inq.admin_notes ? `
                            <div style="background: #e0f2fe; color: #0369a1; padding: 8px 12px; border-radius: 6px; font-size: 0.8rem; margin-top: 8px; display: flex; align-items: center; gap: 6px;">
                                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A5 5 0 0 0 8 8c0 1 .3 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><line x1="9" y1="18" x2="15" y2="18"></line><line x1="10" y1="22" x2="14" y2="22"></line></svg> <strong>Admin Note:</strong> ${escapeHtml(inq.admin_notes)}
                            </div>
                        ` : ''}
                    </div>
                `).join('');
            }
        } catch (err) {
            container.innerHTML = '<p style="text-align: center; color: #dc2626; padding: 20px;">Failed to load inquiries.</p>';
        }
    }
    window.loadSectionMyInquiries = loadSectionMyInquiries;

    function autofillCustomerForms(user) {
        if (!user) return;
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const phoneInput = document.getElementById('phone');
        if (nameInput) nameInput.value = user.full_name || '';
        if (emailInput) emailInput.value = user.email || '';
        if (phoneInput && user.phone) phoneInput.value = user.phone;

        const cartName = document.getElementById('cart-name');
        const cartEmail = document.getElementById('cart-email');
        const cartPhone = document.getElementById('cart-phone');
        if (cartName) cartName.value = user.full_name || '';
        if (cartEmail) cartEmail.value = user.email || '';
        if (cartPhone && user.phone) cartPhone.value = user.phone;
    }

    async function handleCustomerLogin(e) {
        e.preventDefault();
        const email = document.getElementById('cust-login-email').value.trim();
        const password = document.getElementById('cust-login-password').value.trim();
        const alertBox = document.getElementById('login-error-alert');
        const btn = document.getElementById('btn-login-submit');

        alertBox.classList.add('hidden');
        btn.disabled = true;
        btn.textContent = 'Signing in...';

        try {
            const res = await fetch('backend/api/user_auth.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'login', email, password })
            });
            const data = await res.json();

            if (res.ok && data.status === 'success') {
                currentCustomer = data.user;
                showToast('Welcome back, ' + data.user.full_name + '!');
                closeAuthModals();
                renderUserNavWidget(data.user);
                autofillCustomerForms(data.user);
            } else {
                alertBox.textContent = data.message || 'Invalid email or password.';
                alertBox.classList.remove('hidden');
            }
        } catch (err) {
            alertBox.textContent = 'Connection error. Please try again.';
            alertBox.classList.remove('hidden');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Sign In';
        }
    }

    async function handleCustomerRegister(e) {
        e.preventDefault();
        const fullName = document.getElementById('reg-fullname').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const phone = document.getElementById('reg-phone').value.trim();
        const password = document.getElementById('reg-password').value;
        const confirmPwEl = document.getElementById('reg-confirm-password');
        const confirmPw = confirmPwEl ? confirmPwEl.value : password;
        const addressEl = document.getElementById('reg-address');
        const cityEl = document.getElementById('reg-city');
        const stateEl = document.getElementById('reg-state');
        const pincodeEl = document.getElementById('reg-pincode');
        const address = addressEl ? addressEl.value.trim() : '';
        const city = cityEl ? cityEl.value.trim() : '';
        const state = stateEl ? stateEl.value.trim() : '';
        const pincode = pincodeEl ? pincodeEl.value.trim() : '';

        const alertBox = document.getElementById('register-error-alert');
        const btn = document.getElementById('btn-register-submit');

        if (confirmPwEl && password !== confirmPw) {
            alertBox.textContent = 'Passwords do not match.';
            alertBox.classList.remove('hidden');
            return;
        }

        alertBox.classList.add('hidden');
        btn.disabled = true;
        btn.textContent = 'Creating account...';

        try {
            const res = await fetch('backend/api/user_auth.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'register',
                    full_name: fullName,
                    email,
                    phone,
                    password,
                    address,
                    city,
                    state,
                    pincode
                })
            });
            const data = await res.json();

            if (res.ok && data.status === 'success') {
                currentCustomer = data.user;
                showToast(data.message || 'Registration successful!');
                closeAuthModals();
                renderUserNavWidget(data.user);
                autofillCustomerForms(data.user);
            } else {
                alertBox.textContent = data.message || 'Registration failed.';
                alertBox.classList.remove('hidden');
            }
        } catch (err) {
            alertBox.textContent = 'Server error during registration.';
            alertBox.classList.remove('hidden');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Register Account';
        }
    }

    window.openProfileModal = function(tabName = 'info') {
        if (!currentCustomer) {
            openLoginModal();
            return;
        }
        closeAuthModals();
        
        document.getElementById('profile-display-name').textContent = currentCustomer.full_name;
        document.getElementById('profile-display-email').textContent = currentCustomer.email;
        document.getElementById('profile-avatar-large').textContent = (currentCustomer.full_name || 'U').charAt(0).toUpperCase();

        document.getElementById('prof-fullname').value = currentCustomer.full_name || '';
        document.getElementById('prof-phone').value = currentCustomer.phone || '';
        document.getElementById('prof-address').value = currentCustomer.address || '';
        document.getElementById('prof-city').value = currentCustomer.city || '';
        document.getElementById('prof-state').value = currentCustomer.state || '';
        document.getElementById('prof-pincode').value = currentCustomer.pincode || '';

        switchProfileTab(tabName);
        document.getElementById('profile-modal-overlay').classList.add('active');
    };

    window.switchProfileTab = function(tabName) {
        document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.profile-tab-content').forEach(c => c.classList.add('hidden'));

        const tabBtn = document.querySelector(`.profile-tab[data-tab="${tabName}"]`);
        const tabContent = document.getElementById(`profile-tab-${tabName}`);

        if (tabBtn) tabBtn.classList.add('active');
        if (tabContent) tabContent.classList.remove('hidden');

        if (tabName === 'inquiries') {
            loadMyInquiries();
        }
    };

    async function handleProfileUpdate(e) {
        e.preventDefault();
        const fullName = document.getElementById('prof-fullname').value.trim();
        const phone = document.getElementById('prof-phone').value.trim();
        const address = document.getElementById('prof-address').value.trim();
        const city = document.getElementById('prof-city').value.trim();
        const state = document.getElementById('prof-state').value.trim();
        const pincode = document.getElementById('prof-pincode').value.trim();

        try {
            const res = await fetch('backend/api/user_auth.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'update_profile',
                    full_name: fullName,
                    phone,
                    address,
                    city,
                    state,
                    pincode
                })
            });
            const data = await res.json();
            if (res.ok && data.status === 'success') {
                currentCustomer = data.user;
                renderUserNavWidget(data.user);
                showToast('Profile updated successfully!');
            } else {
                showToast(data.message || 'Failed to update profile.', 'error');
            }
        } catch (err) {
            showToast('Error updating profile.', 'error');
        }
    }

    async function handlePasswordUpdate(e) {
        e.preventDefault();
        const newPassword = document.getElementById('sec-new-password').value;
        const confirmPw = document.getElementById('sec-confirm-password').value;

        if (newPassword !== confirmPw) {
            showToast('Passwords do not match.', 'error');
            return;
        }

        try {
            const res = await fetch('backend/api/user_auth.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'update_profile',
                    full_name: currentCustomer.full_name,
                    new_password: newPassword
                })
            });
            const data = await res.json();
            if (res.ok && data.status === 'success') {
                showToast('Password updated successfully!');
                document.getElementById('profile-security-form').reset();
            } else {
                showToast(data.message || 'Failed to update password.', 'error');
            }
        } catch (err) {
            showToast('Error updating password.', 'error');
        }
    }

    async function loadMyInquiries() {
        const container = document.getElementById('my-inquiries-container');
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 20px;">Fetching your inquiries...</p>';

        try {
            const res = await fetch('backend/api/user_auth.php?action=my_inquiries');
            const data = await res.json();

            if (data.status === 'success') {
                const list = data.data || [];
                if (list.length === 0) {
                    container.innerHTML = '<div style="text-align: center; padding: 30px; color: var(--text-muted);">You have not submitted any inquiries yet.</div>';
                    return;
                }

                container.innerHTML = list.map(inq => `
                    <div class="my-inquiry-card">
                        <div class="my-inquiry-header">
                            <span style="font-size: 0.8rem; color: #64748b; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg> ${escapeHtml(inq.created_at || inq.timestamp || 'Recently')}</span>
                            <span class="badge-status ${inq.status || 'new'}">${inq.status ? inq.status.toUpperCase() : 'NEW'}</span>
                        </div>
                        <div style="font-size: 0.9rem; color: #1e293b; line-height: 1.5; margin-bottom: 8px;">
                            ${escapeHtml(inq.message)}
                        </div>
                        ${inq.admin_notes ? `
                            <div style="background: #e0f2fe; color: #0369a1; padding: 8px 12px; border-radius: 6px; font-size: 0.8rem; margin-top: 8px; display: flex; align-items: center; gap: 6px;">
                                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A5 5 0 0 0 8 8c0 1 .3 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><line x1="9" y1="18" x2="15" y2="18"></line><line x1="10" y1="22" x2="14" y2="22"></line></svg> <strong>Admin Note:</strong> ${escapeHtml(inq.admin_notes)}
                            </div>
                        ` : ''}
                    </div>
                `).join('');
            }
        } catch (err) {
            container.innerHTML = '<p style="text-align: center; color: #dc2626; padding: 20px;">Failed to load inquiries.</p>';
        }
    }
    window.loadSectionMyInquiries = loadSectionMyInquiries;

    window.handleCustomerLogout = async function() {
        try {
            await fetch('backend/api/user_auth.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'logout' })
            });
        } catch (err) {}
        currentCustomer = null;
        renderUserNavWidget(null);
        showToast('Logged out successfully.');
    };
});

