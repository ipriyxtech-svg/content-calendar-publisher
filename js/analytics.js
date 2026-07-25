/**
 * PUBLISHPULSE - ANALYTICS DASHBOARD MODULE
 * Renders charts (CSS-based bar/donut), stats cards, trends, topic distribution, and performance data.
 */

window.AnalyticsModule = (function () {

    /* ---------- Compute Analytics Data ---------- */

    function computeAnalytics(articles) {
        const now = new Date();
        const total = articles.length;
        const published = articles.filter(a => a.status === 'Published');
        const scheduled = articles.filter(a => a.status === 'Scheduled');
        const drafts = articles.filter(a => a.status === 'Draft');

        // Aggregate metrics
        let totalImpressions = 0, totalReactions = 0, totalComments = 0, totalClicks = 0;
        published.forEach(a => {
            const m = a.metrics || {};
            totalImpressions += m.impressions || 0;
            totalReactions += m.reactions || 0;
            totalComments += m.comments || 0;
            totalClicks += m.clicks || 0;
        });

        const avgEngagement = published.length > 0
            ? ((totalReactions + totalComments) / published.length).toFixed(1)
            : '0';

        // Topic Distribution
        const topicCounts = {};
        articles.forEach(a => {
            topicCounts[a.topic] = (topicCounts[a.topic] || 0) + 1;
        });
        const topicDistribution = Object.entries(topicCounts)
            .map(([name, count]) => ({ name, count, pct: total > 0 ? ((count / total) * 100).toFixed(0) : 0 }))
            .sort((a, b) => b.count - a.count);

        const topTopic = topicDistribution.length > 0 ? topicDistribution[0].name : 'N/A';

        // Posts per month (last 6 months)
        const postsPerMonth = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const monthLabel = d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
            const count = published.filter(a => {
                const pd = a.publishedDate || a.scheduledDate;
                return pd && pd.startsWith(monthKey);
            }).length;
            postsPerMonth.push({ label: monthLabel, count });
        }
        const maxMonthCount = Math.max(...postsPerMonth.map(m => m.count), 1);

        // Top performing articles
        const topPerforming = [...published]
            .sort((a, b) => ((b.metrics || {}).impressions || 0) - ((a.metrics || {}).impressions || 0))
            .slice(0, 5);

        // Recent activity (last 10 actions)
        const recentActivity = [...articles]
            .filter(a => a.publishedDate || a.scheduledDate)
            .sort((a, b) => new Date(b.publishedDate || b.scheduledDate) - new Date(a.publishedDate || a.scheduledDate))
            .slice(0, 8);

        // Engagement trend (per published article chronologically)
        const engagementTrend = published
            .filter(a => a.publishedDate)
            .sort((a, b) => new Date(a.publishedDate) - new Date(b.publishedDate))
            .map(a => ({
                title: a.title,
                date: a.publishedDate,
                engagement: ((a.metrics || {}).reactions || 0) + ((a.metrics || {}).comments || 0)
            }));

        return {
            total,
            publishedCount: published.length,
            scheduledCount: scheduled.length,
            draftCount: drafts.length,
            totalImpressions,
            totalReactions,
            totalComments,
            totalClicks,
            avgEngagement,
            topTopic,
            topicDistribution,
            postsPerMonth,
            maxMonthCount,
            topPerforming,
            recentActivity,
            engagementTrend
        };
    }

    /* ---------- Render Analytics Dashboard ---------- */

    function renderAnalytics(articles, container) {
        if (!container) return;

        const data = computeAnalytics(articles);
        const esc = window.Utils ? window.Utils.escapeHtml : (t => t);
        const fmtDate = window.Utils ? window.Utils.formatDate : (d => d);
        const fmtRel = window.Utils ? window.Utils.formatRelative : (d => d);

        // Color palette for topic bars
        const colors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899', '#14b8a6'];

        container.innerHTML = `
            <!-- Analytics Summary Cards -->
            <div class="analytics-cards">
                <div class="stat-card">
                    <div class="stat-icon purple"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg></div>
                    <div class="stat-details">
                        <span class="stat-label">Articles Created</span>
                        <span class="stat-value">${data.total}</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                    <div class="stat-details">
                        <span class="stat-label">Posts Published</span>
                        <span class="stat-value">${data.publishedCount}</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon blue"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg></div>
                    <div class="stat-details">
                        <span class="stat-label">Scheduled</span>
                        <span class="stat-value">${data.scheduledCount}</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon orange"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg></div>
                    <div class="stat-details">
                        <span class="stat-label">Avg Engagement</span>
                        <span class="stat-value">${data.avgEngagement}</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon purple"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></div>
                    <div class="stat-details">
                        <span class="stat-label">Total Impressions</span>
                        <span class="stat-value">${data.totalImpressions.toLocaleString()}</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg></div>
                    <div class="stat-details">
                        <span class="stat-label">Top Topic</span>
                        <span class="stat-value" style="font-size:1.1rem;">${esc(data.topTopic)}</span>
                    </div>
                </div>
            </div>

            <!-- Charts Row -->
            <div class="analytics-charts-row">
                <!-- Posts Per Month Bar Chart -->
                <div class="panel chart-panel">
                    <div class="panel-header">
                        <h3>Posts Per Month</h3>
                        <span class="stat-trend neutral">Last 6 months</span>
                    </div>
                    <div class="bar-chart">
                        ${data.postsPerMonth.map(m => {
                            const pct = data.maxMonthCount > 0 ? (m.count / data.maxMonthCount) * 100 : 0;
                            return `
                                <div class="bar-col">
                                    <div class="bar-value">${m.count}</div>
                                    <div class="bar-fill-track">
                                        <div class="bar-fill" style="height:${Math.max(pct, 4)}%;"></div>
                                    </div>
                                    <div class="bar-label">${m.label}</div>
                                </div>`;
                        }).join('')}
                    </div>
                </div>

                <!-- Topic Distribution -->
                <div class="panel chart-panel">
                    <div class="panel-header">
                        <h3>Topic Distribution</h3>
                    </div>
                    <div class="distribution-list">
                        ${data.topicDistribution.map((t, i) => `
                            <div class="dist-row">
                                <div class="dist-label">
                                    <span class="dist-dot" style="background:${colors[i % colors.length]}"></span>
                                    <span>${esc(t.name)}</span>
                                </div>
                                <div class="dist-bar-track">
                                    <div class="dist-bar-fill" style="width:${t.pct}%; background:${colors[i % colors.length]}"></div>
                                </div>
                                <span class="dist-count">${t.count} <span class="dist-pct">(${t.pct}%)</span></span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <!-- Bottom Row -->
            <div class="analytics-charts-row">
                <!-- Top Performing Posts -->
                <div class="panel chart-panel">
                    <div class="panel-header">
                        <h3>Top Performing Posts</h3>
                    </div>
                    <div class="top-posts-list">
                        ${data.topPerforming.length === 0 ? '<p class="text-muted-center">No published posts yet.</p>' :
                            data.topPerforming.map((a, i) => {
                                const m = a.metrics || {};
                                return `
                                <div class="top-post-row">
                                    <span class="top-rank">#${i + 1}</span>
                                    <div class="top-post-info">
                                        <strong>${esc(a.title)}</strong>
                                        <span class="text-muted">${fmtDate(a.publishedDate, 'short')}</span>
                                    </div>
                                    <div class="top-post-metrics">
                                        <span title="Impressions">👁 ${(m.impressions || 0).toLocaleString()}</span>
                                        <span title="Reactions">👍 ${m.reactions || 0}</span>
                                        <span title="Comments">💬 ${m.comments || 0}</span>
                                    </div>
                                </div>`;
                            }).join('')
                        }
                    </div>
                </div>

                <!-- Recent Activity -->
                <div class="panel chart-panel">
                    <div class="panel-header">
                        <h3>Recent Activity</h3>
                    </div>
                    <div class="activity-timeline">
                        ${data.recentActivity.length === 0 ? '<p class="text-muted-center">No activity recorded.</p>' :
                            data.recentActivity.map(a => {
                                const statusIcon = a.status === 'Published' ? '🟢' : a.status === 'Scheduled' ? '🔵' : '🟡';
                                const dateKey = a.publishedDate || a.scheduledDate;
                                return `
                                <div class="activity-item">
                                    <span class="activity-icon">${statusIcon}</span>
                                    <div class="activity-detail">
                                        <span>${esc(a.title)}</span>
                                        <span class="text-muted">${a.status} · ${fmtRel(dateKey)}</span>
                                    </div>
                                </div>`;
                            }).join('')
                        }
                    </div>
                </div>
            </div>
        `;
    }

    return {
        computeAnalytics,
        renderAnalytics
    };

})();
