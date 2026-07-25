/**
 * PUBLISHPULSE - TOPIC MANAGEMENT & DUPLICATE SHIELD ENGINE
 * Enhanced: fuzzy matching, stop-word removal, similarity scoring, risk assessment, suggested alternatives.
 */

window.TopicEngine = (function () {

    // --- Stop Words for normalization ---
    const STOP_WORDS = new Set([
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'is', 'it', 'that', 'this', 'was', 'are',
        'be', 'has', 'had', 'have', 'will', 'can', 'do', 'does', 'not', 'so',
        'if', 'as', 'into', 'about', 'up', 'out', 'then', 'its', 'my', 'your',
        'our', 'how', 'what', 'when', 'where', 'why', 'which', 'who'
    ]);

    // --- Default seed topics ---
    let topics = [
        { id: 'topic-1', name: 'Blockchain & Web3', cooldownDays: 5, description: 'Smart contracts, decentralization, DApps, and crypto trends.', color: '#8b5cf6' },
        { id: 'topic-2', name: 'AI & Machine Learning', cooldownDays: 3, description: 'LLMs, AI agents, machine learning pipelines, and tech news.', color: '#06b6d4' },
        { id: 'topic-3', name: 'Web Architecture', cooldownDays: 4, description: 'Frontend frameworks, micro-frontends, API design, and performance.', color: '#6366f1' },
        { id: 'topic-4', name: 'DevOps & Cloud', cooldownDays: 4, description: 'CI/CD, Kubernetes, serverless, and cloud infrastructure.', color: '#10b981' },
        { id: 'topic-5', name: 'Career & Engineering Leadership', cooldownDays: 7, description: 'Soft skills, engineering management, pair programming, and career growth.', color: '#f59e0b' }
    ];

    /* ---------- Text Normalization ---------- */

    function normalize(text) {
        if (!text) return '';
        return text
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter(w => w.length > 1 && !STOP_WORDS.has(w))
            .join(' ');
    }

    /* ---------- Similarity Scoring (Jaccard + character n-gram) ---------- */

    function bigramSet(str) {
        const grams = new Set();
        for (let i = 0; i < str.length - 1; i++) {
            grams.add(str.substring(i, i + 2));
        }
        return grams;
    }

    function jaccardSimilarity(setA, setB) {
        const intersection = new Set([...setA].filter(x => setB.has(x)));
        const union = new Set([...setA, ...setB]);
        return union.size === 0 ? 0 : intersection.size / union.size;
    }

    function calculateSimilarity(textA, textB) {
        const normA = normalize(textA);
        const normB = normalize(textB);

        // Exact match
        if (normA === normB) return 1.0;

        // Word-level Jaccard
        const wordsA = new Set(normA.split(/\s+/));
        const wordsB = new Set(normB.split(/\s+/));
        const wordSim = jaccardSimilarity(wordsA, wordsB);

        // Bigram similarity
        const biA = bigramSet(normA);
        const biB = bigramSet(normB);
        const bigramSim = jaccardSimilarity(biA, biB);

        // Weighted blend
        return (wordSim * 0.6) + (bigramSim * 0.4);
    }

    /* ---------- Enhanced Duplicate Check ---------- */

    function checkTopicDuplicate(topicName, proposedDateStr, existingArticles, currentArticleId = null) {
        if (!topicName || !proposedDateStr) {
            return { isWarning: false, message: '', duplicatePost: null, riskScore: 0, similarity: 0, cooldownRemaining: 0, suggestions: [] };
        }

        const proposedDate = new Date(proposedDateStr);
        if (isNaN(proposedDate.getTime())) {
            return { isWarning: false, message: '', duplicatePost: null, riskScore: 0, similarity: 0, cooldownRemaining: 0, suggestions: [] };
        }

        const topicObj = topics.find(t => t.name.toLowerCase() === topicName.toLowerCase());
        const cooldownDays = topicObj ? topicObj.cooldownDays : 4;
        const cooldownMs = cooldownDays * 24 * 60 * 60 * 1000;

        // Filter same-topic articles (excluding current)
        const sameTopicArticles = existingArticles.filter(art => {
            if (art.id === currentArticleId) return false;
            if (!art.topic) return false;
            // Check exact match OR fuzzy > 80%
            const sim = calculateSimilarity(art.topic, topicName);
            return sim > 0.8 && (art.scheduledDate || art.publishedDate);
        });

        let highestRisk = { isWarning: false, message: '', duplicatePost: null, riskScore: 0, similarity: 0, cooldownRemaining: 0, suggestions: [] };

        for (const art of sameTopicArticles) {
            const artDateStr = art.scheduledDate || art.publishedDate;
            const artDate = new Date(artDateStr);
            const timeDiff = Math.abs(proposedDate.getTime() - artDate.getTime());
            const daysDiff = timeDiff / (1000 * 60 * 60 * 24);
            const similarity = calculateSimilarity(art.topic, topicName);

            if (timeDiff < cooldownMs) {
                const cooldownRemaining = Math.ceil(cooldownDays - daysDiff);
                const riskScore = Math.round((1 - daysDiff / cooldownDays) * 100);

                // Generate suggested dates (after cooldown)
                const suggestedDate = new Date(artDate.getTime() + cooldownMs + 86400000);
                const suggestions = [
                    { type: 'date', value: suggestedDate.toISOString().slice(0, 10), label: `Schedule after ${suggestedDate.toLocaleDateString()}` },
                ];

                // Suggest alternative topics
                const otherTopics = topics.filter(t => t.name.toLowerCase() !== topicName.toLowerCase()).slice(0, 2);
                otherTopics.forEach(t => {
                    suggestions.push({ type: 'topic', value: t.name, label: `Switch to "${t.name}"` });
                });

                if (riskScore > highestRisk.riskScore) {
                    highestRisk = {
                        isWarning: true,
                        message: `"${art.title}" is ${daysDiff.toFixed(1)} days away (cooldown: ${cooldownDays} days). Similarity: ${(similarity * 100).toFixed(0)}%. Risk: ${riskScore}%`,
                        duplicatePost: art,
                        riskScore,
                        similarity: Math.round(similarity * 100),
                        cooldownRemaining,
                        suggestions
                    };
                }
            }
        }

        return highestRisk;
    }

    /* ---------- Topic CRUD ---------- */

    function getTopics() { return topics; }

    function addTopic(name, cooldownDays, description, color) {
        const id = window.Utils ? window.Utils.generateId('topic') : 'topic-' + Date.now();
        const newTopic = {
            id,
            name,
            cooldownDays: parseInt(cooldownDays) || 4,
            description: description || 'Custom content category.',
            color: color || '#6366f1'
        };
        topics.push(newTopic);
        return newTopic;
    }

    function renameTopic(topicId, newName) {
        const t = topics.find(tp => tp.id === topicId);
        if (t) t.name = newName;
        return t;
    }

    function deleteTopic(topicId) {
        topics = topics.filter(t => t.id !== topicId);
    }

    function searchTopics(query) {
        if (!query) return topics;
        const q = query.toLowerCase();
        return topics.filter(t => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
    }

    /* ---------- Topic Analytics ---------- */

    function getTopicAnalytics(articles) {
        const analytics = {};

        topics.forEach(t => {
            analytics[t.name] = {
                topic: t,
                totalArticles: 0,
                scheduled: 0,
                published: 0,
                lastPublishedDate: null,
                totalEngagement: 0
            };
        });

        articles.forEach(art => {
            if (analytics[art.topic]) {
                analytics[art.topic].totalArticles++;
                if (art.status === 'Scheduled') analytics[art.topic].scheduled++;
                if (art.status === 'Published') {
                    analytics[art.topic].published++;
                    const m = art.metrics || {};
                    analytics[art.topic].totalEngagement += (m.reactions || 0) + (m.comments || 0);
                    const pubDate = new Date(art.publishedDate || art.scheduledDate);
                    if (!analytics[art.topic].lastPublishedDate || pubDate > new Date(analytics[art.topic].lastPublishedDate)) {
                        analytics[art.topic].lastPublishedDate = art.publishedDate || art.scheduledDate;
                    }
                }
            }
        });

        // Compute average engagement
        Object.values(analytics).forEach(a => {
            a.avgEngagement = a.published > 0 ? (a.totalEngagement / a.published).toFixed(1) : '0';
        });

        return analytics;
    }

    function getMostPopularTopic(articles) {
        const analytics = getTopicAnalytics(articles);
        let best = null, bestCount = 0;
        Object.entries(analytics).forEach(([name, data]) => {
            if (data.totalArticles > bestCount) {
                best = name;
                bestCount = data.totalArticles;
            }
        });
        return best;
    }

    return {
        normalize,
        calculateSimilarity,
        checkTopicDuplicate,
        getTopics,
        addTopic,
        renameTopic,
        deleteTopic,
        searchTopics,
        getTopicAnalytics,
        getMostPopularTopic
    };

})();
