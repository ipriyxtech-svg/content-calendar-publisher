/**
 * PUBLISHPULSE - CENTRALIZED STORAGE MODULE
 * Handles all LocalStorage CRUD operations, export/import, and data seeding.
 */

window.StorageModule = (function () {

    const KEYS = {
        articles: 'publishpulse_articles',
        topics: 'publishpulse_topics',
        calendar: 'publishpulse_calendar',
        queue: 'publishpulse_queue',
        history: 'publishpulse_history',
        analytics: 'publishpulse_analytics',
        theme: 'publishpulse_theme',
        settings: 'publishpulse_settings'
    };

    /* ---------- Core CRUD ---------- */

    function save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('[Storage] Save failed:', e);
            return false;
        }
    }

    function load(key, fallback = null) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            console.error('[Storage] Load failed:', e);
            return fallback;
        }
    }

    function update(key, updaterFn) {
        const data = load(key);
        if (data !== null) {
            const updated = updaterFn(data);
            save(key, updated);
            return updated;
        }
        return null;
    }

    function remove(key) {
        localStorage.removeItem(key);
    }

    function reset() {
        Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    }

    /* ---------- Export / Import ---------- */

    function exportAll() {
        const bundle = {};
        Object.entries(KEYS).forEach(([label, key]) => {
            bundle[label] = load(key);
        });
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `publishpulse_backup_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    function importAll(jsonString, onComplete) {
        try {
            const bundle = JSON.parse(jsonString);
            Object.entries(KEYS).forEach(([label, key]) => {
                if (bundle[label] !== undefined && bundle[label] !== null) {
                    save(key, bundle[label]);
                }
            });
            if (onComplete) onComplete(true);
        } catch (e) {
            console.error('[Storage] Import failed:', e);
            if (onComplete) onComplete(false);
        }
    }

    /* ---------- Convenience Wrappers ---------- */

    function saveArticles(articles) { save(KEYS.articles, articles); }
    function loadArticles(fallback) { return load(KEYS.articles, fallback); }

    function saveTheme(theme) { save(KEYS.theme, theme); }
    function loadTheme() { return load(KEYS.theme, 'dark'); }

    function saveSettings(settings) { save(KEYS.settings, settings); }
    function loadSettings() { return load(KEYS.settings, {}); }

    return {
        KEYS,
        save,
        load,
        update,
        remove,
        reset,
        exportAll,
        importAll,
        saveArticles,
        loadArticles,
        saveTheme,
        loadTheme,
        saveSettings,
        loadSettings
    };

})();
