/**
 * PUBLISHPULSE - ENHANCED CONTENT LIBRARY MODULE
 * Article rendering with sort/search/filters, word count, reading time, markdown rendering preview, and draft autosave.
 */

window.LibraryModule = (function () {

    let autosaveTimer = null;

    /**
     * Render Articles Grid with Sort, Filter, and Word Count/Reading Time metadata
     */
    function renderArticles(articles, container, topicFilter = 'all', statusFilter = 'all', searchQuery = '', sortBy = 'newest') {
        if (!container) return;

        let filtered = [...articles];

        // 1. Topic Filter
        if (topicFilter !== 'all') {
            filtered = filtered.filter(a => a.topic && a.topic.toLowerCase() === topicFilter.toLowerCase());
        }

        // 2. Status Filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(a => a.status && a.status.toLowerCase() === statusFilter.toLowerCase());
        }

        // 3. Search Query
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            filtered = filtered.filter(a =>
                (a.title && a.title.toLowerCase().includes(q)) ||
                (a.content && a.content.toLowerCase().includes(q)) ||
                (a.topic && a.topic.toLowerCase().includes(q)) ||
                (a.tags && a.tags.some(t => t.toLowerCase().includes(q)))
            );
        }

        // 4. Sorting
        filtered.sort((a, b) => {
            if (sortBy === 'newest') {
                return new Date(b.scheduledDate || b.publishedDate || 0) - new Date(a.scheduledDate || a.publishedDate || 0);
            } else if (sortBy === 'oldest') {
                return new Date(a.scheduledDate || a.publishedDate || 0) - new Date(b.scheduledDate || b.publishedDate || 0);
            } else if (sortBy === 'title') {
                return (a.title || '').localeCompare(b.title || '');
            } else if (sortBy === 'wordCount') {
                const wordsA = window.Utils ? window.Utils.wordCount(a.content) : (a.content || '').length;
                const wordsB = window.Utils ? window.Utils.wordCount(b.content) : (b.content || '').length;
                return wordsB - wordsA;
            }
            return 0;
        });

        if (filtered.length === 0) {
            if (window.UI && window.UI.showEmptyState) {
                window.UI.showEmptyState(container, 'No Articles Found', 'Try adjusting your filters or click "Create Post".');
            } else {
                container.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; color: var(--text-secondary);">
                        <h3>No Articles Found</h3>
                        <p style="font-size: 0.85rem; margin-top: 0.25rem;">Try adjusting filters or click "Create Post" to write a new article.</p>
                    </div>`;
            }
            return;
        }

        container.innerHTML = filtered.map(art => {
            const statusClass = (art.status || 'draft').toLowerCase();
            const dateStr = window.Utils 
                ? window.Utils.formatDate(art.scheduledDate || art.publishedDate, 'short')
                : (art.scheduledDate ? new Date(art.scheduledDate).toLocaleDateString() : 'Unscheduled');
            
            const words = window.Utils ? window.Utils.wordCount(art.content) : 0;
            const readTime = window.Utils ? window.Utils.readingTime(art.content) : '1 min read';
            const esc = window.Utils ? window.Utils.escapeHtml : (t => t || '');

            const tagsHtml = (art.tags || []).map(t => `<span class="mini-tag">#${esc(t)}</span>`).join('');

            return `
                <div class="article-card" data-id="${art.id}">
                    <div class="article-card-header">
                        <span class="topic-tag">${esc(art.topic || 'General')}</span>
                        <span class="status-pill ${statusClass === 'published' ? 'success' : statusClass === 'scheduled' ? 'info' : 'warning'}">
                            <span class="dot"></span> ${art.status || 'Draft'}
                        </span>
                    </div>
                    <h3>${esc(art.title)}</h3>
                    <p class="article-excerpt">${esc(art.content)}</p>
                    <div class="article-meta-row" style="font-size:0.75rem; color:var(--text-muted); display:flex; gap:0.75rem; margin-top:0.25rem;">
                        <span>📝 ${words} words</span>
                        <span>⏱️ ${readTime}</span>
                    </div>
                    <div class="article-tags-list">
                        ${tagsHtml}
                    </div>
                    <div class="article-card-footer">
                        <span>📅 ${dateStr}</span>
                        <div class="article-actions">
                            <button class="btn btn-icon btn-sm btn-edit-article" data-id="${art.id}" title="Edit Article">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            </button>
                            <button class="btn btn-icon btn-sm btn-preview-card" data-id="${art.id}" title="Preview LinkedIn Card">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                            </button>
                            <button class="btn btn-icon btn-sm btn-delete-article" data-id="${art.id}" title="Delete Article">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * Autosave Draft helper for article modal inputs
     */
    function enableAutosave(titleInput, contentInput, onAutosave) {
        if (!titleInput || !contentInput) return;

        const triggerAutosave = () => {
            clearTimeout(autosaveTimer);
            autosaveTimer = setTimeout(() => {
                const draft = {
                    title: titleInput.value,
                    content: contentInput.value,
                    timestamp: new Date().toISOString()
                };
                if (window.StorageModule) {
                    window.StorageModule.save('publishpulse_draft_autosave', draft);
                }
                if (onAutosave) onAutosave(draft);
            }, 1000);
        };

        titleInput.addEventListener('input', triggerAutosave);
        contentInput.addEventListener('input', triggerAutosave);
    }

    /**
     * Parse raw text / markdown file input
     */
    function parseUploadedFile(file, callback) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (e) {
            const rawText = e.target.result;
            const lines = rawText.split('\n');
            let title = file.name.replace(/\.[^/.]+$/, "");
            let content = rawText;

            if (lines.length > 0) {
                const firstLine = lines[0].trim().replace(/^#+\s*/, '');
                if (firstLine.length > 3) {
                    title = firstLine;
                    content = lines.slice(1).join('\n').trim();
                }
            }

            callback({
                title,
                content: content || rawText
            });
        };
        reader.readAsText(file);
    }

    return {
        renderArticles,
        enableAutosave,
        parseUploadedFile
    };

})();
