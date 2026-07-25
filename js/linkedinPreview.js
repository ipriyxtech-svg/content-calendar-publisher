/**
 * PUBLISHPULSE - ENHANCED LINKEDIN SIMULATOR MODULE
 * Real-time feed preview (desktop/mobile), character counter, estimated reach, reading time, hashtag suggestions & API simulator.
 */

window.LinkedInPreviewModule = (function () {

    let currentArticleData = null;

    /**
     * Update the LinkedIn card preview with current article content and analytics metrics
     */
    function updatePreview(article) {
        currentArticleData = article;

        const textEl = document.getElementById('li-preview-text');
        const tagsEl = document.getElementById('li-preview-hashtags');
        const charCountEl = document.getElementById('li-char-count');
        const charFillEl = document.getElementById('li-char-fill');
        const reachEl = document.getElementById('li-estimated-reach');
        const readTimeEl = document.getElementById('li-read-time');

        if (!textEl) return;

        const text = article.content || '';
        textEl.textContent = text;

        // Character count calculations
        const length = text.length;
        if (charCountEl) charCountEl.textContent = length;
        if (charFillEl) {
            const percent = Math.min((length / 3000) * 100, 100);
            charFillEl.style.width = percent + '%';
            if (length > 3000) {
                charFillEl.style.background = 'var(--color-rose)';
            } else {
                charFillEl.style.background = 'var(--accent-gradient)';
            }
        }

        // Reading time & estimated reach calculations
        if (window.Utils) {
            if (readTimeEl) readTimeEl.textContent = window.Utils.readingTime(text);
            if (reachEl) {
                const words = window.Utils.wordCount(text);
                const estReach = Math.min(Math.max(words * 12 + 450, 500), 5000);
                reachEl.textContent = `~${estReach.toLocaleString()} impressions`;
            }
        }

        // Hashtags generator
        let hashtags = [];
        if (article.tags && article.tags.length > 0) {
            hashtags = article.tags.map(t => '#' + t.replace(/[^a-zA-Z0-9]/g, ''));
        } else if (article.topic) {
            const topicClean = article.topic.replace(/[^a-zA-Z0-9]/g, '');
            hashtags = [`#${topicClean}`, '#TechLeadership', '#Innovation', '#WebDevelopment'];
        }

        if (tagsEl) {
            tagsEl.innerHTML = hashtags.map(tag => `<span class="li-hashtag">${tag}</span>`).join(' ');
        }
    }

    /**
     * Switch device preview (desktop vs mobile)
     */
    function setDeviceView(device) {
        const card = document.getElementById('linkedin-card-preview');
        const btns = document.querySelectorAll('.device-btn');

        if (!card) return;

        btns.forEach(b => {
            if (b.dataset.device === device) {
                b.classList.add('active');
            } else {
                b.classList.remove('active');
            }
        });

        if (device === 'mobile') {
            card.classList.remove('desktop-view');
            card.classList.add('mobile-view');
        } else {
            card.classList.remove('mobile-view');
            card.classList.add('desktop-view');
        }
    }

    /**
     * Simulate publishing to LinkedIn Posts API
     */
    function simulatePublish(article, onComplete) {
        const metrics = window.Utils ? window.Utils.randomMetrics() : {
            impressions: Math.floor(Math.random() * 2500) + 450,
            reactions: Math.floor(Math.random() * 120) + 10,
            comments: Math.floor(Math.random() * 25) + 2,
            clicks: Math.floor(Math.random() * 40) + 5,
            ctr: 2.4
        };

        const postId = 'urn:li:share:' + Math.floor(Math.random() * 8999999999 + 1000000000);
        const nowIso = new Date().toISOString();

        const updatedArticle = {
            ...article,
            status: 'Published',
            publishedDate: nowIso,
            linkedinPostId: postId,
            metrics
        };

        if (onComplete) {
            onComplete(updatedArticle);
        }
    }

    return {
        updatePreview,
        setDeviceView,
        simulatePublish
    };

})();
