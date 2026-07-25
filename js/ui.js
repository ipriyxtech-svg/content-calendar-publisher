/**
 * PUBLISHPULSE - UI COMPONENTS MODULE
 * Modal controller, tabs, toast notifications, loading/skeleton states, keyboard shortcuts, theme switch.
 */

window.UI = (function () {

    /* ---------- Modal Controller ---------- */

    function openModal(id) {
        const el = typeof id === 'string' ? document.getElementById(id) : id;
        if (el) {
            el.classList.add('active');
            el.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            // Focus trap — focus first input
            setTimeout(() => {
                const first = el.querySelector('input:not([type=hidden]),textarea,select,button.btn-primary');
                if (first) first.focus();
            }, 100);
        }
    }

    function closeModal(id) {
        const el = typeof id === 'string' ? document.getElementById(id) : id;
        if (el) {
            el.classList.remove('active');
            el.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    }

    function closeAllModals() {
        document.querySelectorAll('.modal-overlay.active').forEach(m => closeModal(m));
    }

    // Wire close buttons and overlay click
    function initModals() {
        document.querySelectorAll('[data-close-modal]').forEach(btn => {
            btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
        });

        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) closeModal(overlay);
            });
        });
    }

    /* ---------- Mobile Sidebar Drawer ---------- */

    function initMobileSidebar() {
        const toggleBtn = document.getElementById('sidebar-toggle-btn');
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebar-overlay');

        if (!toggleBtn || !sidebar || !overlay) return;

        function openSidebar() {
            sidebar.classList.add('mobile-open');
            overlay.classList.add('active');
        }

        function closeSidebar() {
            sidebar.classList.remove('mobile-open');
            overlay.classList.remove('active');
        }

        toggleBtn.addEventListener('click', () => {
            if (sidebar.classList.contains('mobile-open')) closeSidebar();
            else openSidebar();
        });

        overlay.addEventListener('click', closeSidebar);
    }

    /* ---------- Tab Navigation ---------- */

    function switchTab(tabId) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.tab === tabId);
        });
        document.querySelectorAll('.tab-view').forEach(view => {
            view.classList.toggle('active', view.id === `view-${tabId}`);
        });

        // Close mobile drawer after switching tabs
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebar-overlay');
        if (sidebar) sidebar.classList.remove('mobile-open');
        if (overlay) overlay.classList.remove('active');
    }


    function initTabs() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => switchTab(item.dataset.tab));
        });
        document.querySelectorAll('[data-switch-tab]').forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.switchTab));
        });
    }

    /* ---------- Toast Notifications ---------- */

    function showToast(message, type = 'info', duration = 3500) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const icons = {
            success: '✓',
            warning: '⚠',
            danger: '✕',
            info: 'ℹ'
        };

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-msg">${window.Utils ? window.Utils.escapeHtml(message) : message}</span>
        `;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /* ---------- Theme Controller ---------- */

    function initTheme() {
        const saved = window.StorageModule ? window.StorageModule.loadTheme() : 'dark';
        document.documentElement.setAttribute('data-theme', saved);

        const btn = document.getElementById('theme-toggle');
        if (btn) {
            btn.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme');
                const next = current === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', next);
                if (window.StorageModule) window.StorageModule.saveTheme(next);
                showToast(`Switched to ${next} mode`, 'info');
            });
        }
    }

    /* ---------- Loading / Skeleton States ---------- */

    function showSkeleton(container, count = 3) {
        if (!container) return;
        container.innerHTML = Array.from({ length: count }, () => `
            <div class="skeleton-card">
                <div class="skeleton-line w60"></div>
                <div class="skeleton-line w100"></div>
                <div class="skeleton-line w80"></div>
                <div class="skeleton-line w40"></div>
            </div>
        `).join('');
    }

    function showEmptyState(container, title = 'Nothing here yet', subtitle = '') {
        if (!container) return;
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                    </svg>
                </div>
                <h3>${title}</h3>
                <p>${subtitle}</p>
            </div>
        `;
    }

    /* ---------- Keyboard Shortcuts ---------- */

    const shortcuts = {};

    function registerShortcut(combo, description, handler) {
        shortcuts[combo.toLowerCase()] = { description, handler };
    }

    function initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Don't fire shortcuts when typing in inputs
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

            const parts = [];
            if (e.ctrlKey || e.metaKey) parts.push('ctrl');
            if (e.shiftKey) parts.push('shift');
            if (e.altKey) parts.push('alt');
            parts.push(e.key.toLowerCase());
            const combo = parts.join('+');

            const shortcut = shortcuts[combo];
            if (shortcut) {
                e.preventDefault();
                shortcut.handler();
            }

            // Escape always closes modals
            if (e.key === 'Escape') closeAllModals();
        });
    }

    function getShortcuts() {
        return Object.entries(shortcuts).map(([combo, s]) => ({
            combo,
            description: s.description
        }));
    }

    /* ---------- Dropdown Helpers ---------- */

    function populateSelect(selectEl, options, includeAll = false) {
        if (!selectEl) return;
        let html = includeAll ? '<option value="all">All</option>' : '';
        html += options.map(o => {
            const val = typeof o === 'string' ? o : o.value;
            const label = typeof o === 'string' ? o : o.label;
            return `<option value="${val}">${label}</option>`;
        }).join('');
        selectEl.innerHTML = html;
    }

    /* ---------- Init All UI ---------- */

    function initAll() {
        initModals();
        initTabs();
        initMobileSidebar();
        initTheme();
        initKeyboardShortcuts();
    }

    return {
        openModal,
        closeModal,
        closeAllModals,
        initModals,
        switchTab,
        initTabs,
        showToast,
        initTheme,
        showSkeleton,
        showEmptyState,
        registerShortcut,
        initKeyboardShortcuts,
        getShortcuts,
        populateSelect,
        initAll
    };

})();
