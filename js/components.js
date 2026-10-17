/**
 * ==============================================================================
 * DevDharaAgro - Centralized Navigation & Footer Master Component
 * ==============================================================================
 * EDIT THIS SINGLE FILE to update the header, navigation links, brand logo,
 * phone numbers, email addresses, office hours, and footer across ALL pages.
 * ==============================================================================
 */

const DEVDHARA_SITE_CONFIG = {
    brand: {
        name: "DevDhara Agro",
        tagline: "SUSTAINABLE FARMING",
        logoUrl: "images/logo1.jpeg",
        logoFallback: "frontend/images/logo1.jpeg",
        homeUrl: "./"
    },
    contact: {
        phone: "+91 70029 22995",
        phoneTel: "+91 80110 44844",
        email: "support@devdharaagro.com",
        hours: "Mon - Sat: 8:00 AM - 7:00 PM",
        addressHtml: "DevDharaAgro Agricultural Hub<br>Rukminigaon Guwahati",
        adminUrl: "admin"
    },
    navigation: [
        {
            label: "Home",
            href: "./",
            navId: "home",
            icon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`
        },
        {
            label: "Agro Products",
            href: "products",
            navId: "products",
            icon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`
        },
        {
            label: "Farming Consultation",
            href: "consultation",
            navId: "consultation",
            icon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M12 8v8M8 12h8"></path></svg>`
        },
        {
            label: "Machinery Support",
            href: "machinery",
            navId: "machinery",
            icon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`
        },
        {
            label: "My Account",
            href: "account",
            navId: "account",
            id: "nav-account-link",
            icon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`
        },
        {
            label: "Contact Us",
            href: "./#contact",
            navId: "contact",
            icon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`
        }
    ],
    footerServices: [
        { label: "AI Crop Doctor", href: "consultation" },
        { label: "Soil Health Testing", href: "consultation" },
        { label: "Machinery Rental", href: "machinery" },
        { label: "Technician Dispatch", href: "machinery" },
        { label: "Staff Admin Portal", href: "admin" }
    ],
    footerAbout: "Pioneering sustainable farming solutions with organic inputs, AI diagnostic intelligence, and modern agricultural equipment tailored for optimal crop yield.",
    legal: {
        copyright: `&copy; ${new Date().getFullYear()} DevDharaAgro Private Limited. All Rights Reserved.`,
        certifications: "ISO 9001:2015 & NPOP Certified Organic Agricultural Entity."
    }
};

(function () {
    'use strict';

    /**
     * Determine active navigation key from DOM or URL
     */
    function detectActivePage() {
        const headerContainer = document.getElementById('site-header');
        if (headerContainer && headerContainer.dataset.page) {
            return headerContainer.dataset.page;
        }

        const bodyPage = document.body.dataset.page;
        if (bodyPage) return bodyPage;

        const path = window.location.pathname.toLowerCase();
        if (path.includes('product')) return 'products';
        if (path.includes('consult')) return 'consultation';
        if (path.includes('machin')) return 'machinery';
        if (path.includes('account')) return 'account';
        return 'home';
    }

    /**
     * Generate Top Announcement & Utility Bar
     */
    function buildUtilityBarHTML() {
        const c = DEVDHARA_SITE_CONFIG.contact;
        return `
        <div class="top-utility-bar">
            <div class="utility-container">
                <div class="utility-left">
                    <a href="tel:${c.phoneTel}" class="utility-link" title="Call Farmer Support Helpline">
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                        <span>${c.phone}</span>
                    </a>
                    <span class="utility-sep utility-hide-tablet">|</span>
                    <a href="mailto:${c.email}" class="utility-link utility-hide-tablet" title="Email Agro Support">
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                        <span>${c.email}</span>
                    </a>
                </div>
                <div class="utility-right">
                    <span class="utility-item utility-hide-mobile">
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        <span>${c.hours}</span>
                    </span>
                    <span class="utility-sep utility-hide-mobile">|</span>
                    <a href="${c.adminUrl}" class="utility-link utility-admin-link" title="DevDhara Staff Portal">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        <span>Staff Login</span>
                    </a>
                </div>
            </div>
        </div>`;
    }

    /**
     * Generate Sticky Main Navigation Header
     */
    function buildMainHeaderHTML(activeNav) {
        const b = DEVDHARA_SITE_CONFIG.brand;
        const navList = DEVDHARA_SITE_CONFIG.navigation.map(item => {
            const isActive = (item.navId === activeNav) ? 'active' : '';
            const idAttr = item.id ? `id="${item.id}"` : '';
            return `<li><a href="${item.href}" class="nav-link-item ${isActive}" data-nav="${item.navId}" ${idAttr}><span class="nav-link-icon">${item.icon}</span><span>${item.label}</span></a></li>`;
        }).join('');

        return `
        <header class="main-header" id="main-header">
            <div class="nav-container">
                <!-- Brand Logo Matching logo1.jpeg -->
                <a href="${b.homeUrl}" class="nav-brand" aria-label="${b.name}">
                    <img src="${b.logoUrl}" alt="${b.name}" class="nav-brand-img" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src='${b.logoFallback}';}">
                </a>

                <!-- Desktop Navigation Links -->
                <nav class="desktop-navigation" aria-label="Desktop Navigation">
                    <ul class="nav-links" id="nav-links">
                        ${navList}
                    </ul>
                </nav>

                <!-- Navbar Right Actions -->
                <div class="nav-actions">
                    <!-- Cart Trigger Button -->
                    <button type="button" class="nav-action-btn nav-cart-btn" id="nav-cart-btn" onclick="typeof openCart === 'function' && openCart()" aria-label="View Inquiry Cart" title="View Inquiry Cart">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="9" cy="21" r="1"></circle>
                            <circle cx="20" cy="21" r="1"></circle>
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                        </svg>
                        <span class="nav-cart-badge cart-badge-count" id="nav-cart-badge-count">0</span>
                    </button>

                    <!-- User Account / Auth Widget -->
                    <div class="user-auth-widget" id="user-auth-widget">
                        <button type="button" class="btn-user-auth" id="btn-open-login" onclick="typeof openLoginModal === 'function' && openLoginModal()" aria-label="Sign In / Register" title="Sign In / Register">
                            <span class="user-icon">
                                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="12" cy="7" r="4"></circle>
                                </svg>
                            </span>
                        </button>
                    </div>

                    <!-- Primary Inquire CTA (Desktop Only) -->
                    <a href="./#contact" class="btn-header-cta" id="header-cta-btn">
                        <span>Inquire Now</span>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                    </a>

                    <!-- Mobile Hamburger Toggle Button -->
                    <button type="button" class="mobile-menu-toggle" id="mobile-menu-toggle" aria-label="Toggle navigation menu" aria-expanded="false">
                        <span class="bar"></span>
                        <span class="bar"></span>
                        <span class="bar"></span>
                    </button>
                </div>
            </div>
        </header>`;
    }

    /**
     * Generate Mobile Navigation Drawer & Overlay
     */
    function buildMobileDrawerHTML(activeNav) {
        const b = DEVDHARA_SITE_CONFIG.brand;
        const c = DEVDHARA_SITE_CONFIG.contact;

        const drawerList = DEVDHARA_SITE_CONFIG.navigation.map(item => {
            const isActive = (item.navId === activeNav) ? 'active' : '';
            return `<li><a href="${item.href}" class="drawer-link-item ${isActive}" data-nav="${item.navId}"><span class="drawer-link-icon">${item.icon}</span><span>${item.label}</span></a></li>`;
        }).join('');

        return `
        <!-- Mobile Navigation Drawer Overlay & Backdrop -->
        <div class="mobile-drawer-overlay" id="mobile-drawer-overlay"></div>
        <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation Menu">
            <div class="mobile-drawer-header">
                <a href="${b.homeUrl}" class="drawer-brand" aria-label="${b.name}">
                    <img src="${b.logoUrl}" alt="${b.name}" class="nav-brand-img" style="height: 38px;" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src='${b.logoFallback}';}">
                </a>
                <button type="button" class="btn-drawer-close" id="mobile-drawer-close" aria-label="Close navigation menu">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>

            <!-- Mobile Drawer Auth Card (Populated by app.js) -->
            <div class="mobile-drawer-auth" id="mobile-drawer-auth"></div>

            <!-- Mobile Drawer Nav Links -->
            <ul class="mobile-drawer-links" id="mobile-drawer-links">
                ${drawerList}
            </ul>

            <!-- Mobile Drawer Footer Contact Quick Action -->
            <div class="mobile-drawer-footer" style="padding: 16px 20px; border-top: 1px solid rgba(115, 180, 26, 0.15); margin-top: auto;">
                <a href="tel:${c.phoneTel}" class="btn-header-cta" style="width: 100%; justify-content: center; padding: 10px 16px;">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                    <span>Quick Call Helpline</span>
                </a>
            </div>
        </aside>`;
    }

    /**
     * Generate Centralized Master Footer
     */
    function buildFooterHTML() {
        const b = DEVDHARA_SITE_CONFIG.brand;
        const c = DEVDHARA_SITE_CONFIG.contact;
        const l = DEVDHARA_SITE_CONFIG.legal;

        const navLinksHTML = DEVDHARA_SITE_CONFIG.navigation.map(item => {
            return `<li><a href="${item.href}">${item.label}</a></li>`;
        }).join('');

        const serviceLinksHTML = DEVDHARA_SITE_CONFIG.footerServices.map(item => {
            return `<li><a href="${item.href}">${item.label}</a></li>`;
        }).join('');

        return `
        <footer class="footer">
            <div class="footer-container">
                <div class="footer-content">
                    <!-- Brand Column -->
                    <div class="footer-brand">
                        <a href="${b.homeUrl}" class="footer-brand-logo" aria-label="${b.name}">
                            <img src="${b.logoUrl}" alt="${b.name}" class="footer-logo-img" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src='${b.logoFallback}';}">
                        </a>
                        <p style="margin-top: 15px; color: rgba(255,255,255,0.78); max-width: 320px; font-size: 0.9rem; line-height: 1.6;">
                            ${DEVDHARA_SITE_CONFIG.footerAbout}
                        </p>
                    </div>

                    <!-- Links Columns -->
                    <div class="footer-links">
                        <div class="footer-col">
                            <h4>Navigation</h4>
                            <ul>
                                ${navLinksHTML}
                            </ul>
                        </div>
                        <div class="footer-col">
                            <h4>Support & Services</h4>
                            <ul>
                                ${serviceLinksHTML}
                            </ul>
                        </div>
                        <div class="footer-col">
                            <h4>Contact Office</h4>
                            <p style="color: rgba(255,255,255,0.78); font-size: 0.88rem; line-height: 1.65;">
                                ${c.addressHtml}<br>
                                <strong style="color: #ffffff;">Phone:</strong> <a href="tel:${c.phoneTel}" style="color: #73b41a; text-decoration: none;">${c.phone}</a><br>
                                <strong style="color: #ffffff;">Email:</strong> <a href="mailto:${c.email}" style="color: #73b41a; text-decoration: none;">${c.email}</a>
                            </p>
                        </div>
                    </div>
                </div>

                <div class="footer-bottom">
                    <div>${l.copyright}</div>
                    <div>${l.certifications}</div>
                </div>
            </div>
        </footer>`;
    }

    /**
     * Render the Header and Footer components
     */
    function renderDevDharaComponents() {
        const activeNav = detectActivePage();

        // 1. Render Header
        const headerContainer = document.getElementById('site-header');
        if (headerContainer) {
            headerContainer.innerHTML = buildUtilityBarHTML() + buildMainHeaderHTML(activeNav) + buildMobileDrawerHTML(activeNav);
        }

        // 2. Render Footer
        const footerContainer = document.getElementById('site-footer');
        if (footerContainer) {
            footerContainer.innerHTML = buildFooterHTML();
        }

        // 3. Attach Safe Mobile Toggle Listeners
        initMobileDrawerListeners();
    }

    /**
     * Mobile Menu Drawer Event Bindings
     */
    function initMobileDrawerListeners() {
        const toggleBtn = document.getElementById('mobile-menu-toggle');
        const drawer = document.getElementById('mobile-drawer');
        const overlay = document.getElementById('mobile-drawer-overlay');
        const closeBtn = document.getElementById('mobile-drawer-close');

        if (!toggleBtn || !drawer || !overlay) return;

        const toggleMenu = (open) => {
            const shouldOpen = open !== undefined ? open : !drawer.classList.contains('active');
            drawer.classList.toggle('active', shouldOpen);
            overlay.classList.toggle('active', shouldOpen);
            toggleBtn.classList.toggle('active', shouldOpen);
            toggleBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
            document.body.style.overflow = shouldOpen ? 'hidden' : '';
        };

        toggleBtn.onclick = (e) => {
            e.stopPropagation();
            toggleMenu();
        };

        if (closeBtn) {
            closeBtn.onclick = () => toggleMenu(false);
        }

        overlay.onclick = () => toggleMenu(false);

        // Close on link click
        drawer.querySelectorAll('.drawer-link-item').forEach(link => {
            link.addEventListener('click', () => toggleMenu(false));
        });

        // Also handle Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && drawer.classList.contains('active')) {
                toggleMenu(false);
            }
        });

        // Mark as handled so app.js skips its duplicate binding
        toggleBtn.dataset.componentsHandled = '1';
    }

    // Execute rendering immediately if DOM is ready, or on DOMContentLoaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderDevDharaComponents);
    } else {
        renderDevDharaComponents();
    }

    // Expose global render function if needed dynamically
    window.renderDevDharaComponents = renderDevDharaComponents;
    window.DEVDHARA_SITE_CONFIG = DEVDHARA_SITE_CONFIG;
})();
