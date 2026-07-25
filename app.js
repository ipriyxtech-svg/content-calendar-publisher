/**
 * PUBLISHPULSE — MAIN APPLICATION CONTROLLER v2.0
 * Full integration of Storage, Utils, UI, TopicEngine, Library, Calendar, LinkedIn, Analytics.
 * Handles: State, LocalStorage, Duplicate Prevention, Real-System Dates, Custom Topics, Shortcuts.
 */

document.addEventListener('DOMContentLoaded', () => {

    // ─── DYNAMIC DATE HELPERS ───────────────────────────────────────────
    const TODAY = new Date();

    function offsetDate(days, h = 10, m = 0) {
        const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + days, h, m);
        const p = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
    }

    // ─── SEED ARTICLES (Dynamic Dates = Real Calendar) ──────────────────
    const SEED_ARTICLES = [
        {
            id: 'art-101',
            title: '5 Core Principles of Modular Micro-Frontends in 2026',
            topic: 'Web Architecture',
            tags: ['WebDev', 'MicroFrontends', 'JavaScript'],
            content: 'Building scalable enterprise web applications requires breaking down monolithic frontends into independent, domain-driven micro-frontends. Here are the 5 principles we learned after migrating our core platform:\n\n1. Autonomous deployments per domain.\n2. Strict interface contracts over shared state.\n3. Zero cross-team runtime coupling.\n4. Design token-driven UI consistency.\n5. Automated canary release pipelines.\n\nWhat architecture pattern is your team adopting this year? Let\'s discuss below! 👇',
            status: 'Scheduled',
            scheduledDate: offsetDate(2, 10, 0),
            publishedDate: null,
            linkedinPostId: null
        },
        {
            id: 'art-102',
            title: 'Demystifying Zero-Knowledge Proofs in Enterprise Blockchain',
            topic: 'Blockchain & Web3',
            tags: ['Blockchain', 'Cryptography', 'ZKProofs', 'Web3'],
            content: 'Privacy remains the biggest hurdle for enterprise blockchain adoption. Zero-Knowledge Proofs (ZKPs) allow organizations to verify transaction validity without revealing underlying sensitive business data.\n\nKey takeaways from our latest benchmark study:\n• zk-SNARKs vs zk-STARKs performance trade-offs\n• On-chain verification cost optimizations\n• Real-world supply chain authentication cases\n\nFull article link in the comments! 🛡️🔗',
            status: 'Published',
            scheduledDate: offsetDate(-4, 14, 30),
            publishedDate: offsetDate(-4, 14, 30),
            linkedinPostId: 'urn:li:share:7214981029381',
            metrics: { impressions: 1840, reactions: 94, comments: 18, clicks: 52, ctr: 2.8 }
        },
        {
            id: 'art-103',
            title: 'How Autonomous AI Agents Are Transforming Code Reviews',
            topic: 'AI & Machine Learning',
            tags: ['AI', 'LLM', 'SoftwareEngineering', 'Productivity'],
            content: 'AI code assistants used to just autocomplete code lines. Today, autonomous multi-agent systems perform comprehensive static analysis, security auditing, and design consistency checks before human review.\n\nHere is how our engineering team cut PR review cycles by 40% using custom LLM evaluation agents:\n\n1. Automated boundary testing generation\n2. Style guideline enforcement\n3. Dependency vulnerability scanning\n\nAre you trusting AI to approve pull requests yet? 🤖💻',
            status: 'Scheduled',
            scheduledDate: offsetDate(5, 16, 0),
            publishedDate: null,
            linkedinPostId: null
        },
        {
            id: 'art-104',
            title: 'Mastering Kubernetes Cluster Autoscaling & Cost Optimization',
            topic: 'DevOps & Cloud',
            tags: ['DevOps', 'Kubernetes', 'CloudNative', 'FinOps'],
            content: 'Cloud costs can spiral out of control fast if cluster autoscaling is not configured effectively. Here is our blueprint for optimizing EKS & GKE workloads without sacrificing application uptime or latency SLA.\n\n• Karpenter vs Cluster Autoscaler\n• Right-sizing CPU/Memory request ratios\n• Utilizing Spot Instances for stateless workers\n\nHow does your org tackle FinOps in cloud infra?',
            status: 'Draft',
            scheduledDate: null,
            publishedDate: null,
            linkedinPostId: null
        },
        {
            id: 'art-105',
            title: 'The Art of Technical Leadership: Moving from Senior Developer to Tech Lead',
            topic: 'Career & Engineering Leadership',
            tags: ['Career', 'Leadership', 'Management', 'Mentorship'],
            content: 'Transitioning from writing code 8 hours a day to driving technical vision and empowering engineers is one of the hardest shifts in tech.\n\nKey mindset pivots required:\n- From individual output -> Team leverage\n- From technical perfection -> Business impact\n- From providing answers -> Asking questions\n\nWhat advice would you give to first-time tech leads?',
            status: 'Published',
            scheduledDate: offsetDate(-10, 9, 0),
            publishedDate: offsetDate(-10, 9, 0),
            linkedinPostId: 'urn:li:share:7198302194820',
            metrics: { impressions: 3420, reactions: 215, comments: 42, clicks: 110, ctr: 3.2 }
        }
    ];

    // ─── STATE ────────────────────────────────────────────────────────────
    let articles = loadArticles();

    function loadArticles() {
        if (window.StorageModule) {
            const loaded = window.StorageModule.loadArticles(null);
            if (loaded && loaded.length > 0) return loaded;
            window.StorageModule.saveArticles(SEED_ARTICLES);
        }
        return SEED_ARTICLES;
    }

    function saveArticles() {
        if (window.StorageModule) window.StorageModule.saveArticles(articles);
        updateAllViews();
    }

    // ─── DOM REFS ─────────────────────────────────────────────────────────
    const globalSearchInput     = document.getElementById('global-search');
    const librarySortFilter     = document.getElementById('library-sort-filter');
    const libraryTopicFilter    = document.getElementById('library-topic-filter');
    const libraryStatusFilter   = document.getElementById('library-status-filter');
    const articleModal          = document.getElementById('article-modal');
    const linkedinPreviewModal  = document.getElementById('linkedin-preview-modal');
    const uploadModal           = document.getElementById('upload-modal');
    const topicModal            = document.getElementById('topic-modal');
    const articleForm           = document.getElementById('article-form');
    const articleIdInput        = document.getElementById('article-id');
    const articleTitleInput     = document.getElementById('article-title');
    const articleTopicSelect    = document.getElementById('article-topic');
    const articleTagsInput      = document.getElementById('article-tags');
    const articleContentInput   = document.getElementById('article-content');
    const articleScheduledInput = document.getElementById('article-scheduled-date');
    const articleStatusSelect   = document.getElementById('article-status');
    const duplicateAlert        = document.getElementById('duplicate-topic-alert');
    const duplicateMsg          = document.getElementById('duplicate-warning-msg');

    // ─── INIT ─────────────────────────────────────────────────────────────
    if (window.UI) window.UI.initAll();
    populateTopicOptions();
    updateAllViews();
    setupEventListeners();
    setupShortcuts();

    if (window.LibraryModule && window.LibraryModule.enableAutosave) {
        window.LibraryModule.enableAutosave(articleTitleInput, articleContentInput);
    }

    // ─── ALL VIEWS REFRESH ────────────────────────────────────────────────
    function updateAllViews() {
        updateStatsCounters();
        renderDashboardQueue();
        renderDashboardTopics();
        renderLibraryView();
        renderCalendarView();
        renderScheduledQueueView();
        renderTopicsDashboardView();
        renderHistoryTableView();
        renderAnalyticsView();
    }

    // ─── STATS COUNTERS ────────────────────────────────────────────────────
    function updateStatsCounters() {
        const total     = articles.length;
        const scheduled = articles.filter(a => a.status === 'Scheduled').length;
        const published = articles.filter(a => a.status === 'Published').length;
        let warnings    = 0;
        articles.forEach(a => {
            if (a.scheduledDate && window.TopicEngine) {
                if (window.TopicEngine.checkTopicDuplicate(a.topic, a.scheduledDate, articles, a.id).isWarning) warnings++;
            }
        });
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('stat-total-articles', total);
        set('stat-scheduled-posts', scheduled);
        set('stat-published-posts', published);
        set('stat-duplicate-alerts', warnings);
        set('library-count-badge', total);
        set('scheduled-count-badge', scheduled);
    }

    // ─── TOPIC OPTIONS ─────────────────────────────────────────────────────
    function populateTopicOptions() {
        if (!window.TopicEngine) return;
        const topics = window.TopicEngine.getTopics();
        const esc = t => window.Utils ? window.Utils.escapeHtml(t) : t;

        if (articleTopicSelect) {
            articleTopicSelect.innerHTML = topics.map(t =>
                `<option value="${esc(t.name)}">${esc(t.name)}</option>`
            ).join('');
        }
        if (libraryTopicFilter) {
            libraryTopicFilter.innerHTML = '<option value="all">All Topics</option>' +
                topics.map(t => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('');
        }
    }

    // ─── DASHBOARD ─────────────────────────────────────────────────────────
    function renderDashboardQueue() {
        const el = document.getElementById('dashboard-queue-list');
        if (!el) return;
        const scheduled = articles.filter(a => a.status === 'Scheduled')
            .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate));
        if (!scheduled.length) {
            el.innerHTML = `<p style="font-size:.85rem;color:var(--text-muted);text-align:center;padding:1.5rem;">No upcoming scheduled posts.</p>`;
            return;
        }
        const esc  = t => window.Utils ? window.Utils.escapeHtml(t) : t;
        const fmtD = d => window.Utils ? window.Utils.formatDate(d, 'short') : d;
        const fmtT = d => window.Utils ? window.Utils.formatTime(d) : '';
        el.innerHTML = scheduled.slice(0, 3).map(a => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:.75rem 0;border-bottom:1px solid var(--border-color);">
                <div>
                    <span style="font-size:.75rem;color:var(--accent-primary);font-weight:600;">${esc(a.topic)}</span>
                    <h4 style="font-size:.92rem;margin:.15rem 0;">${esc(a.title)}</h4>
                    <span style="font-size:.78rem;color:var(--text-muted);">🕒 ${fmtD(a.scheduledDate)} at ${fmtT(a.scheduledDate)}</span>
                </div>
                <button class="btn btn-secondary btn-sm btn-preview-card" data-id="${a.id}">Preview</button>
            </div>`).join('');
        el.querySelectorAll('.btn-preview-card').forEach(btn =>
            btn.addEventListener('click', () => openLinkedinPreviewModal(btn.dataset.id))
        );
    }

    function renderDashboardTopics() {
        const el = document.getElementById('dashboard-topic-list');
        if (!el || !window.TopicEngine) return;
        const analytics = window.TopicEngine.getTopicAnalytics(articles);
        const esc = t => window.Utils ? window.Utils.escapeHtml(t) : t;
        el.innerHTML = Object.keys(analytics).map(key => {
            const item = analytics[key];
            const days = item.topic.cooldownDays;
            let badge = `<span class="cooldown-pill active">Ready</span>`;
            if (item.lastPublishedDate) {
                const ago = ((Date.now() - new Date(item.lastPublishedDate)) / 86400000).toFixed(0);
                if (ago < days) badge = `<span class="cooldown-pill warning">Cooldown (${days - ago}d left)</span>`;
            }
            return `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:.6rem 0;border-bottom:1px solid var(--border-color);">
                <div>
                    <strong style="font-size:.88rem;">${esc(key)}</strong>
                    <div style="font-size:.75rem;color:var(--text-muted);">${item.totalArticles} articles (${item.published} published)</div>
                </div>
                ${badge}
            </div>`;
        }).join('');
    }

    // ─── LIBRARY ────────────────────────────────────────────────────────────
    function renderLibraryView() {
        const container = document.getElementById('articles-container');
        if (!container) return;
        const topic  = libraryTopicFilter  ? libraryTopicFilter.value  : 'all';
        const status = libraryStatusFilter ? libraryStatusFilter.value : 'all';
        const sort   = librarySortFilter   ? librarySortFilter.value   : 'newest';
        const search = globalSearchInput   ? globalSearchInput.value   : '';
        if (window.LibraryModule) window.LibraryModule.renderArticles(articles, container, topic, status, search, sort);
        container.querySelectorAll('.btn-edit-article').forEach(btn =>
            btn.addEventListener('click', () => openArticleModal(btn.dataset.id))
        );
        container.querySelectorAll('.btn-preview-card').forEach(btn =>
            btn.addEventListener('click', () => openLinkedinPreviewModal(btn.dataset.id))
        );
        container.querySelectorAll('.btn-delete-article').forEach(btn =>
            btn.addEventListener('click', () => deleteArticle(btn.dataset.id))
        );
    }

    // ─── CALENDAR ────────────────────────────────────────────────────────────
    function renderCalendarView() {
        const grid  = document.getElementById('calendar-grid');
        const title = document.getElementById('calendar-month-title');
        if (!grid || !window.CalendarModule) return;
        window.CalendarModule.renderCalendar(
            articles, grid, title,
            dateStr => openArticleModal(null, dateStr + 'T10:00'),
            artId   => openArticleModal(artId)
        );
    }

    // ─── SCHEDULED QUEUE ──────────────────────────────────────────────────────
    function renderScheduledQueueView() {
        const container = document.getElementById('scheduled-queue-container');
        if (!container) return;
        const scheduled = articles.filter(a => a.status === 'Scheduled')
            .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate));
        if (!scheduled.length) {
            if (window.UI) window.UI.showEmptyState(container, 'No Scheduled Posts', 'Select an article and set a schedule date.');
            return;
        }
        const esc  = t => window.Utils ? window.Utils.escapeHtml(t) : t;
        const fmtD = d => window.Utils ? window.Utils.formatDate(d, 'short') : d;
        const fmtT = d => window.Utils ? window.Utils.formatTime(d) : '';
        container.innerHTML = scheduled.map(a => `
            <div class="queue-item" data-id="${a.id}">
                <div class="queue-left">
                    <div class="queue-time-badge">
                        <span class="date">${fmtD(a.scheduledDate)}</span>
                        <span class="time">${fmtT(a.scheduledDate)}</span>
                    </div>
                    <div class="queue-details">
                        <span class="topic-tag">${esc(a.topic)}</span>
                        <h4>${esc(a.title)}</h4>
                        <p>${esc((a.content || '').substring(0, 110))}...</p>
                    </div>
                </div>
                <div class="queue-right-actions">
                    <button class="btn btn-secondary btn-sm btn-preview-queue" data-id="${a.id}">Preview Post</button>
                    <button class="btn btn-success btn-sm btn-publish-now" data-id="${a.id}">Publish Now</button>
                </div>
            </div>`).join('');
        container.querySelectorAll('.btn-preview-queue').forEach(btn =>
            btn.addEventListener('click', () => openLinkedinPreviewModal(btn.dataset.id))
        );
        container.querySelectorAll('.btn-publish-now').forEach(btn =>
            btn.addEventListener('click', () => publishNow(btn.dataset.id))
        );
    }

    // ─── TOPICS DASHBOARD ─────────────────────────────────────────────────────
    function renderTopicsDashboardView() {
        const container = document.getElementById('topics-dashboard-container');
        if (!container || !window.TopicEngine) return;
        const analytics = window.TopicEngine.getTopicAnalytics(articles);
        const esc = t => window.Utils ? window.Utils.escapeHtml(t) : t;
        container.innerHTML = Object.keys(analytics).map(key => {
            const item = analytics[key];
            return `
            <div class="topic-card">
                <div class="topic-card-top">
                    <h3>${esc(key)}</h3>
                    <span class="status-pill success">${item.topic.cooldownDays}d Cooldown</span>
                </div>
                <p style="font-size:.83rem;color:var(--text-secondary);">${esc(item.topic.description)}</p>
                <div class="topic-meta">
                    <div>📚 Total: <strong>${item.totalArticles}</strong></div>
                    <div>📅 Scheduled: <strong>${item.scheduled}</strong> | Published: <strong>${item.published}</strong></div>
                    <div>💬 Avg Engagement: <strong>${item.avgEngagement}</strong></div>
                </div>
            </div>`;
        }).join('');
    }

    // ─── HISTORY TABLE ────────────────────────────────────────────────────────
    function renderHistoryTableView() {
        const tbody = document.getElementById('history-table-body');
        if (!tbody) return;
        const published = articles.filter(a => a.status === 'Published')
            .sort((a, b) => new Date(b.publishedDate || b.scheduledDate) - new Date(a.publishedDate || a.scheduledDate));
        if (!published.length) {
            tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:2rem;color:var(--text-muted);">No published articles yet.</td></tr>`;
            return;
        }
        const esc  = t => window.Utils ? window.Utils.escapeHtml(t) : t;
        const fmtD = d => window.Utils ? window.Utils.formatDate(d, 'medium') : d;
        tbody.innerHTML = published.map(a => {
            const m = a.metrics || {};
            return `
            <tr>
                <td><strong>${esc(a.title)}</strong></td>
                <td><span class="topic-tag">${esc(a.topic)}</span></td>
                <td>${fmtD(a.publishedDate)}</td>
                <td><code style="font-size:.75rem;color:var(--accent-primary);">${a.linkedinPostId || 'N/A'}</code></td>
                <td><strong>${(m.impressions||0).toLocaleString()}</strong></td>
                <td>👍 ${m.reactions||0}</td>
                <td>💬 ${m.comments||0}</td>
                <td><span class="status-pill success"><span class="dot"></span> Published</span></td>
                <td>
                    <button class="btn btn-icon btn-sm btn-preview-history" data-id="${a.id}" title="Preview">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                </td>
            </tr>`;
        }).join('');
        tbody.querySelectorAll('.btn-preview-history').forEach(btn =>
            btn.addEventListener('click', () => openLinkedinPreviewModal(btn.dataset.id))
        );
    }

    // ─── ANALYTICS ────────────────────────────────────────────────────────────
    function renderAnalyticsView() {
        const container = document.getElementById('analytics-container');
        if (container && window.AnalyticsModule) window.AnalyticsModule.renderAnalytics(articles, container);
    }

    // ─── OPEN ARTICLE MODAL ────────────────────────────────────────────────────
    function openArticleModal(articleId = null, prefilledDate = null) {
        if (articleForm) articleForm.reset();
        if (duplicateAlert) duplicateAlert.classList.add('hidden');

        const modalTitle = document.getElementById('article-modal-title');

        if (articleId) {
            const art = articles.find(a => a.id === articleId);
            if (art) {
                if (modalTitle) modalTitle.textContent = 'Edit Article';
                articleIdInput.value        = art.id;
                articleTitleInput.value     = art.title;
                articleTopicSelect.value    = art.topic;
                articleTagsInput.value      = (art.tags || []).join(', ');
                articleContentInput.value   = art.content;
                articleScheduledInput.value = art.scheduledDate || '';
                articleStatusSelect.value   = art.status;
                checkDuplicateWarning();
            }
        } else {
            if (modalTitle) modalTitle.textContent = 'Create New Article';
            articleIdInput.value = '';
            if (prefilledDate) {
                articleScheduledInput.value = prefilledDate;
                articleStatusSelect.value   = 'Scheduled';
            }
        }
        if (window.UI) window.UI.openModal(articleModal);
    }

    // ─── TOPIC DUPLICATE CHECK ───────────────────────────────────────────────
    function checkDuplicateWarning() {
        const topic = articleTopicSelect ? articleTopicSelect.value : '';
        const date  = articleScheduledInput ? articleScheduledInput.value : '';
        const id    = articleIdInput ? articleIdInput.value : '';
        if (topic && date && window.TopicEngine) {
            const res = window.TopicEngine.checkTopicDuplicate(topic, date, articles, id);
            if (res.isWarning) {
                if (duplicateMsg) duplicateMsg.textContent = res.message;
                if (duplicateAlert) duplicateAlert.classList.remove('hidden');
            } else {
                if (duplicateAlert) duplicateAlert.classList.add('hidden');
            }
        } else {
            if (duplicateAlert) duplicateAlert.classList.add('hidden');
        }
    }

    // ─── SAVE ARTICLE ─────────────────────────────────────────────────────────
    function saveArticleFromForm() {
        const id       = articleIdInput.value;
        const title    = articleTitleInput.value.trim();
        const topic    = articleTopicSelect.value;
        const tagsRaw  = articleTagsInput.value;
        const content  = articleContentInput.value.trim();
        const dateVal  = articleScheduledInput.value;
        let   status   = articleStatusSelect.value;

        if (!title || !content) {
            if (window.UI) window.UI.showToast('Please fill in Title and Content fields.', 'warning');
            return;
        }

        // ── Strict duplicate check (title exact or content >85% similar) ──
        const isDuplicate = articles.some(a => {
            if (a.id === id) return false;
            const titleMatch = a.title.trim().toLowerCase() === title.toLowerCase();
            const contentSim = window.TopicEngine ? window.TopicEngine.calculateSimilarity(a.content || '', content) : 0;
            return titleMatch || contentSim > 0.85;
        });

        if (isDuplicate) {
            if (window.UI) window.UI.showToast('⛔ Duplicate Article! Same title or very similar content already exists.', 'danger', 5000);
            return;
        }

        const tags = tagsRaw.split(',').map(t => t.trim()).filter(Boolean);
        if (dateVal && status === 'Draft') status = 'Scheduled';

        if (id) {
            const idx = articles.findIndex(a => a.id === id);
            if (idx !== -1) {
                articles[idx] = { ...articles[idx], title, topic, tags, content, scheduledDate: dateVal || null, status };
                if (window.UI) window.UI.showToast('Article updated!', 'success');
            }
        } else {
            articles.unshift({
                id: window.Utils ? window.Utils.generateId('art') : 'art-' + Date.now(),
                title, topic, tags, content, status,
                scheduledDate: dateVal || null,
                publishedDate: null,
                linkedinPostId: null
            });
            if (window.UI) window.UI.showToast('New article created!', 'success');
        }
        saveArticles();
        if (window.UI) window.UI.closeModal(articleModal);
    }

    // ─── DELETE ARTICLE ────────────────────────────────────────────────────────
    function deleteArticle(id) {
        if (!confirm('Delete this article? This cannot be undone.')) return;
        articles = articles.filter(a => a.id !== id);
        saveArticles();
        if (window.UI) window.UI.showToast('Article deleted.', 'danger');
    }

    // ─── LINKEDIN PREVIEW MODAL ───────────────────────────────────────────────
    function openLinkedinPreviewModal(articleId) {
        const art = articles.find(a => a.id === articleId) || {
            title: articleTitleInput ? articleTitleInput.value : 'Untitled',
            topic: articleTopicSelect ? articleTopicSelect.value : '',
            tags:  articleTagsInput  ? articleTagsInput.value.split(',').map(t => t.trim()) : [],
            content: articleContentInput ? articleContentInput.value : ''
        };
        if (window.LinkedInPreviewModule) window.LinkedInPreviewModule.updatePreview(art);
        if (window.UI) window.UI.openModal(linkedinPreviewModal);
    }

    // ─── PUBLISH NOW ──────────────────────────────────────────────────────────
    function publishNow(id) {
        const art = articles.find(a => a.id === id);
        if (!art || !window.LinkedInPreviewModule) return;
        window.LinkedInPreviewModule.simulatePublish(art, published => {
            const idx = articles.findIndex(a => a.id === id);
            if (idx !== -1) articles[idx] = published;
            else articles.unshift(published);
            saveArticles();
            if (window.UI) {
                window.UI.showToast(`✅ Published "${published.title}" to LinkedIn!`, 'success');
                window.UI.closeModal(linkedinPreviewModal);
            }
        });
    }

    // ─── SAVE CUSTOM TOPIC ────────────────────────────────────────────────────
    function saveTopicFromModal() {
        const nameEl    = document.getElementById('topic-name-input');
        const coolEl    = document.getElementById('topic-cooldown-input');
        const descEl    = document.getElementById('topic-desc-input');
        const name      = nameEl    ? nameEl.value.trim()    : '';
        const cooldown  = coolEl    ? parseInt(coolEl.value) : 4;
        const desc      = descEl    ? descEl.value.trim()    : '';

        if (!name) {
            if (window.UI) window.UI.showToast('Topic name is required.', 'warning');
            return;
        }

        // Check for duplicate topic name
        if (window.TopicEngine) {
            const existing = window.TopicEngine.getTopics();
            const dup = existing.some(t => t.name.toLowerCase() === name.toLowerCase());
            if (dup) {
                if (window.UI) window.UI.showToast(`Topic "${name}" already exists!`, 'warning');
                return;
            }
            window.TopicEngine.addTopic(name, cooldown, desc);
            populateTopicOptions();
            updateAllViews();
            if (window.UI) {
                window.UI.showToast(`✅ Topic "${name}" created successfully!`, 'success');
                window.UI.closeModal(topicModal);
            }
            const form = document.getElementById('topic-form');
            if (form) form.reset();
        }
    }

    // ─── EVENT LISTENERS ─────────────────────────────────────────────────────
    function setupEventListeners() {

        // Article form events
        if (articleTopicSelect) articleTopicSelect.addEventListener('change', checkDuplicateWarning);
        if (articleScheduledInput) articleScheduledInput.addEventListener('change', checkDuplicateWarning);

        // Article modal buttons
        const btnNew = document.getElementById('btn-new-article');
        if (btnNew) btnNew.addEventListener('click', () => openArticleModal());

        const btnSave = document.getElementById('btn-save-article');
        if (btnSave) btnSave.addEventListener('click', e => { e.preventDefault(); saveArticleFromForm(); });

        const btnPreviewLi = document.getElementById('btn-preview-linkedin');
        if (btnPreviewLi) btnPreviewLi.addEventListener('click', e => {
            e.preventDefault();
            openLinkedinPreviewModal(articleIdInput ? articleIdInput.value : '');
        });

        const btnPublishDirect = document.getElementById('btn-publish-direct');
        if (btnPublishDirect) btnPublishDirect.addEventListener('click', () => {
            const id = articleIdInput ? articleIdInput.value : '';
            if (id) publishNow(id);
        });

        // Filters & Search
        if (globalSearchInput)  globalSearchInput.addEventListener('input', renderLibraryView);
        if (librarySortFilter)  librarySortFilter.addEventListener('change', renderLibraryView);
        if (libraryTopicFilter) libraryTopicFilter.addEventListener('change', renderLibraryView);
        if (libraryStatusFilter) libraryStatusFilter.addEventListener('change', renderLibraryView);

        // Calendar navigation
        const calPrev  = document.getElementById('cal-prev-month');
        const calNext  = document.getElementById('cal-next-month');
        const calToday = document.getElementById('cal-today-btn');
        if (calPrev)  calPrev.addEventListener('click',  () => { if (window.CalendarModule) window.CalendarModule.prevMonth();  renderCalendarView(); });
        if (calNext)  calNext.addEventListener('click',  () => { if (window.CalendarModule) window.CalendarModule.nextMonth();  renderCalendarView(); });
        if (calToday) calToday.addEventListener('click', () => { if (window.CalendarModule) window.CalendarModule.resetToToday(); renderCalendarView(); });

        // LinkedIn device switcher
        document.querySelectorAll('.device-btn').forEach(btn =>
            btn.addEventListener('click', () => {
                if (window.LinkedInPreviewModule) window.LinkedInPreviewModule.setDeviceView(btn.dataset.device);
            })
        );

        // ── Custom Topic Modal ────────────────────────────────────────────
        const btnAddTopic = document.getElementById('btn-add-topic');
        if (btnAddTopic) {
            btnAddTopic.addEventListener('click', () => {
                const form = document.getElementById('topic-form');
                if (form) form.reset();
                if (window.UI) window.UI.openModal(topicModal);
            });
        }

        const btnSaveTopic = document.getElementById('btn-save-topic');
        if (btnSaveTopic) btnSaveTopic.addEventListener('click', e => { e.preventDefault(); saveTopicFromModal(); });

        // ── File Upload ───────────────────────────────────────────────────
        const btnUpload   = document.getElementById('btn-quick-upload');
        const fileDropzone = document.getElementById('file-dropzone');
        const fileInput   = document.getElementById('file-input');

        if (btnUpload) btnUpload.addEventListener('click', () => { if (window.UI) window.UI.openModal(uploadModal); });
        if (fileDropzone && fileInput) {
            fileDropzone.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', e => {
                const file = e.target.files[0];
                if (!file || !window.LibraryModule) return;
                window.LibraryModule.parseUploadedFile(file, data => {
                    // Duplicate check on upload
                    const dup = articles.some(a =>
                        a.title.trim().toLowerCase() === data.title.trim().toLowerCase() ||
                        (window.TopicEngine && window.TopicEngine.calculateSimilarity(a.content || '', data.content || '') > 0.85)
                    );
                    if (dup) {
                        if (window.UI) window.UI.showToast(`⛔ Upload blocked — "${data.title}" already exists in library!`, 'danger', 5000);
                        fileInput.value = '';
                        return;
                    }
                    if (window.UI) window.UI.closeModal(uploadModal);
                    openArticleModal();
                    if (articleTitleInput)   articleTitleInput.value   = data.title;
                    if (articleContentInput) articleContentInput.value = data.content;
                    if (window.UI) window.UI.showToast(`📄 "${file.name}" imported — fill in details & save!`, 'success');
                });
                fileInput.value = '';
            });
        }

        // ── Backup Export ─────────────────────────────────────────────────
        const btnExport = document.getElementById('btn-export-data');
        if (btnExport) {
            btnExport.addEventListener('click', () => {
                if (window.StorageModule) {
                    window.StorageModule.exportAll();
                    if (window.UI) window.UI.showToast('Backup exported as JSON!', 'success');
                }
            });
        }
    }

    // ─── KEYBOARD SHORTCUTS ───────────────────────────────────────────────────
    function setupShortcuts() {
        if (!window.UI) return;
        window.UI.registerShortcut('ctrl+n', 'New Article', () => openArticleModal());
        window.UI.registerShortcut('ctrl+k', 'Focus Search', () => { if (globalSearchInput) globalSearchInput.focus(); });
    }

});
