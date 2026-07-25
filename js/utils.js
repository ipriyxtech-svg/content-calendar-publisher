/**
 * PUBLISHPULSE - UTILITY FUNCTIONS MODULE
 * ID generation, date/time formatting, debounce, throttle, validation, random metrics, helpers.
 */

window.Utils = (function () {

    /* ---------- ID Generation ---------- */

    function generateId(prefix = 'id') {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    }

    /* ---------- Date / Time Formatting ---------- */

    function formatDate(dateStr, style = 'medium') {
        if (!dateStr) return 'N/A';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return 'Invalid';
        const options = {
            short: { month: 'short', day: 'numeric' },
            medium: { month: 'short', day: 'numeric', year: 'numeric' },
            long: { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' },
            full: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }
        };
        return d.toLocaleDateString(undefined, options[style] || options.medium);
    }

    function formatTime(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function formatRelative(dateStr) {
        if (!dateStr) return '';
        const now = Date.now();
        const then = new Date(dateStr).getTime();
        const diff = now - then;
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        if (days < 7) return `${days}d ago`;
        return formatDate(dateStr, 'short');
    }

    function toISOLocal(date) {
        const d = date || new Date();
        const pad = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    /* ---------- Debounce / Throttle ---------- */

    function debounce(fn, delay = 300) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    function throttle(fn, limit = 200) {
        let inThrottle = false;
        return function (...args) {
            if (!inThrottle) {
                fn.apply(this, args);
                inThrottle = true;
                setTimeout(() => (inThrottle = false), limit);
            }
        };
    }

    /* ---------- Random Metrics Generator ---------- */

    function randomMetrics() {
        const impressions = Math.floor(Math.random() * 4500) + 350;
        const reactions = Math.floor(impressions * (Math.random() * 0.09 + 0.02));
        const comments = Math.floor(reactions * (Math.random() * 0.3 + 0.04));
        const clicks = Math.floor(impressions * (Math.random() * 0.06 + 0.01));
        const ctr = ((clicks / impressions) * 100).toFixed(1);
        return { impressions, reactions, comments, clicks, ctr: parseFloat(ctr) };
    }

    /* ---------- Text Utilities ---------- */

    function wordCount(text) {
        if (!text) return 0;
        return text.trim().split(/\s+/).filter(w => w.length > 0).length;
    }

    function readingTime(text) {
        const words = wordCount(text);
        const mins = Math.ceil(words / 200);
        return mins < 1 ? '< 1 min' : `${mins} min read`;
    }

    function truncate(text, maxLen = 120) {
        if (!text || text.length <= maxLen) return text || '';
        return text.substring(0, maxLen).trimEnd() + '…';
    }

    function escapeHtml(text) {
        if (!text) return '';
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    /* ---------- Validation ---------- */

    function isNotEmpty(value) {
        return value !== null && value !== undefined && String(value).trim().length > 0;
    }

    function isValidDate(dateStr) {
        if (!dateStr) return false;
        return !isNaN(new Date(dateStr).getTime());
    }

    function validateArticle(article) {
        const errors = [];
        if (!isNotEmpty(article.title)) errors.push('Title is required.');
        if (!isNotEmpty(article.content)) errors.push('Content is required.');
        if (!isNotEmpty(article.topic)) errors.push('Topic is required.');
        if (article.scheduledDate && !isValidDate(article.scheduledDate)) errors.push('Invalid schedule date.');
        return { valid: errors.length === 0, errors };
    }

    /* ---------- Slug / Normalize ---------- */

    function slugify(text) {
        return (text || '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }

    return {
        generateId,
        formatDate,
        formatTime,
        formatRelative,
        toISOLocal,
        debounce,
        throttle,
        randomMetrics,
        wordCount,
        readingTime,
        truncate,
        escapeHtml,
        isNotEmpty,
        isValidDate,
        validateArticle,
        slugify
    };

})();
