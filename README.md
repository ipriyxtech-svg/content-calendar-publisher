# PublishPulse — Content Calendar & LinkedIn Publisher

> A modern, full-featured **SPA (Single Page Application)** to organize articles, schedule LinkedIn posts, prevent duplicate topic overlap, and analyze publishing performance — all without a backend.

![PublishPulse](https://img.shields.io/badge/PublishPulse-v2.0.0-6366f1?style=for-the-badge)
![Stack](https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-06b6d4?style=for-the-badge)
![LocalStorage](https://img.shields.io/badge/Storage-LocalStorage-10b981?style=for-the-badge)
![Responsive](https://img.shields.io/badge/Design-Mobile%20First-f59e0b?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-8b5cf6?style=for-the-badge)

---

## 🚀 Quick Start

```bash
# Option 1: Python HTTP server (recommended)
python -m http.server 3000

# Option 2: Node.js
npx serve .

# Option 3: VS Code Live Server Extension
# Right-click index.html → "Open with Live Server"
```

Then open **[http://localhost:3000](http://localhost:3000)** in your browser.

> ✅ No build step, no npm install, no backend required.

---

## 📌 Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML5 (Semantic) |
| Styling | CSS3 (Custom Properties, Glassmorphism, Animations) |
| Logic | Vanilla JavaScript ES6+ (IIFE Modules) |
| Persistence | Browser LocalStorage |
| Fonts | Google Fonts — Inter, Outfit |
| Icons | SVG inline icons |

---

## 🌟 Features

### 1. 📊 Overview Dashboard
- **Real-time Stat Cards**: Total articles, scheduled posts, published, and active duplicate alerts
- **Upcoming Queue**: Next 3 scheduled LinkedIn posts with 1-click preview
- **Topic Cooldown Tracker**: Visual badges showing cooldown timers and readiness status

### 2. 📚 Content Library
- **Search + Filter**: By topic, status (Draft / Scheduled / Published), and keyword
- **Sort Options**: Newest, Oldest, Title A–Z, Word Count
- **Strict Duplicate Prevention**: Blocks duplicate title (exact) or >85% similar content using Jaccard + Bigram NLP
- **Draft Autosave**: Automatically saves incomplete articles to LocalStorage as you type
- **File Import**: Upload `.txt` or `.md` files with automated title extraction + duplicate check before import
- **CRUD**: Create, edit, delete articles with article form modal

### 3. 🛡️ Duplicate Topic Shield Engine
- **Fuzzy Matching**: Jaccard Similarity + Character Bigrams + Stop-word normalization
- **Cooldown Rules**: Warning if same topic is scheduled within cooldown window (3–7 days)
- **Risk Score**: Numeric % risk shown in the warning alert
- **Smart Suggestions**: Alternate post date after cooldown + alternative topic suggestions

### 4. 📅 Interactive Monthly Calendar
- **Real System Date**: Calendar always shows the actual current month (no hardcoded dates)
- **Event Dots**: Color-coded by status — Scheduled (blue), Published (green), Draft (grey)
- **Month Navigation**: Prev/Next/Today buttons
- **Click to Schedule**: Click any day cell `+` button → opens article modal prefilled with that date

### 5. ⏰ Scheduled Queue
- **Chronological List**: All scheduled posts sorted by upcoming date/time
- **Inline Actions**: Preview Post (LinkedIn modal) or Publish Now (simulates API call)

### 6. 🏷️ Topic Manager (Anti-Duplicate Shield)
- **Topic Cards**: Shows each topic's cooldown setting, article count, published count, and avg engagement
- **+ Add Custom Topic**: Create new topic categories with custom name, cooldown period, and description
- **Persistent Topics**: Custom topics stored in memory and available across all dropdowns

### 7. 📜 Publishing History
- **Full Audit Log**: All published articles with date, LinkedIn Post ID, impressions, reactions, and comments
- **Simulated Metrics**: Realistic engagement metrics generated on publish
- **Preview Button**: Re-open LinkedIn preview card for any historical post

### 8. 📈 Analytics Dashboard
- **Performance Charts**: CSS bar charts for impressions and engagement per article
- **Topic Performance**: Top performing content categories ranked by avg engagement
- **Activity Log**: Recent publishing actions timeline

---

## 📁 Project Structure

```
content-calendar-publisher/
├── index.html              # SPA shell — all views, modals, navigation
├── styles.css              # Full design system (dark/light theme, glassmorphism, responsive)
├── app.js                  # Main application controller — state, events, all views
├── js/
│   ├── storage.js          # LocalStorage CRUD + JSON export/import
│   ├── utils.js            # Formatters, ID generator, word count, metrics
│   ├── ui.js               # Modal, tabs, toast, theme, keyboard shortcuts, mobile sidebar
│   ├── topicEngine.js      # Topic CRUD, duplicate check, Jaccard+Bigram similarity
│   ├── library.js          # Article card rendering, file upload parser, autosave
│   ├── calendar.js         # Monthly calendar grid, real date, event rendering
│   ├── linkedinPreview.js  # LinkedIn card preview, device switcher, publish simulator
│   └── analytics.js        # Analytics charts, engagement metrics, activity log
└── README.md
```

---

## 🔧 How It Works

### State & Data Flow
```
LocalStorage ←→ app.js (State) → Module renderers → DOM
```
1. On load → reads LocalStorage (or seeds 5 sample articles with dynamic real dates)
2. Every write → saves to LocalStorage → triggers full view refresh
3. All modules are IIFE window-namespaced (`window.TopicEngine`, `window.UI`, etc.)

### Duplicate Detection Algorithm
```js
// Title: exact lowercase match → blocked
// Content: Jaccard(word-level) * 0.6 + Jaccard(bigram) * 0.4 > 0.85 → blocked
calculateSimilarity(textA, textB)
```

### Dynamic Calendar Dates
```js
// All seed data uses offsets from real Today:
function offsetDate(days) { return new Date(TODAY + days days); }
// e.g., offsetDate(2) = 2 days from now
```

---

## 📱 Responsive Design

| Breakpoint | Layout |
|---|---|
| < 640px (Mobile) | Hamburger sidebar drawer, stacked cards, touch-friendly |
| 640–1024px (Tablet) | Collapsible sidebar, 2-col grids |
| > 1024px (Desktop) | Full fixed sidebar, 3-col grids |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + N` | Open New Article modal |
| `Ctrl + K` | Focus global search |
| `Esc` | Close open modal |

---

## 🎨 Design System

- **Dark/Light Theme**: Toggle via moon/sun button in sidebar footer (saved to LocalStorage)
- **Glassmorphism Cards**: `backdrop-filter: blur()` panels on dark gradient
- **Color Tokens**: `--accent-primary`, `--accent-secondary`, `--text-muted` via CSS custom properties
- **Micro-animations**: `@keyframes fadeInUp` on view transitions, card hover lifts, toast slide-in

---

## 📦 LocalStorage Keys

| Key | Description |
|---|---|
| `pp_articles` | All article objects (JSON array) |
| `pp_theme` | Current theme preference (`dark` / `light`) |

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m 'feat: add my feature'`
4. Push and open a Pull Request

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

*Built with ❤️ using pure HTML, CSS, and Vanilla JavaScript — no frameworks, no build tools.*
