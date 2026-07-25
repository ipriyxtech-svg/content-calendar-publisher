/**
 * PUBLISHPULSE - ENHANCED MONTHLY CALENDAR MODULE
 * Renders interactive calendar grid with article scheduling, event color labels, cancel status, and schedule modal.
 */

window.CalendarModule = (function () {

    let currentDate = new Date();

    function renderCalendar(articles, gridContainer, titleElement, onDateClickCallback, onEventClickCallback) {
        if (!gridContainer || !titleElement) return;

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const monthNames = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];

        titleElement.textContent = `${monthNames[month]} ${year}`;

        const firstDayIndex = new Date(year, month, 1).getDay();
        const lastDayDate = new Date(year, month + 1, 0).getDate();
        const prevLastDayDate = new Date(year, month, 0).getDate();

        const totalCells = Math.ceil((firstDayIndex + lastDayDate) / 7) * 7;

        let html = '';
        const today = new Date();

        for (let i = 0; i < totalCells; i++) {
            let dayNum;
            let cellMonth = month;
            let cellYear = year;
            let isOtherMonth = false;

            if (i < firstDayIndex) {
                dayNum = prevLastDayDate - firstDayIndex + i + 1;
                cellMonth = month - 1;
                if (cellMonth < 0) { cellMonth = 11; cellYear = year - 1; }
                isOtherMonth = true;
            } else if (i >= firstDayIndex + lastDayDate) {
                dayNum = i - (firstDayIndex + lastDayDate) + 1;
                cellMonth = month + 1;
                if (cellMonth > 11) { cellMonth = 0; cellYear = year + 1; }
                isOtherMonth = true;
            } else {
                dayNum = i - firstDayIndex + 1;
            }

            const cellDateStr = `${cellYear}-${String(cellMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const isToday = !isOtherMonth &&
                dayNum === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear();

            const dayArticles = articles.filter(art => {
                const artDateStr = art.scheduledDate || art.publishedDate;
                if (!artDateStr) return false;
                return artDateStr.startsWith(cellDateStr);
            });

            const esc = window.Utils ? window.Utils.escapeHtml : (t => t || '');

            const eventsHtml = dayArticles.map(art => {
                const statusClass = (art.status || 'draft').toLowerCase();
                const timeStr = art.scheduledDate && window.Utils 
                    ? window.Utils.formatTime(art.scheduledDate)
                    : '';
                return `
                    <div class="calendar-event-item ${statusClass}" data-id="${art.id}" title="${esc(art.title)}">
                        <span>${timeStr ? timeStr + ' ' : ''}${esc(art.title)}</span>
                    </div>
                `;
            }).join('');

            html += `
                <div class="calendar-day-cell ${isOtherMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}" data-date="${cellDateStr}">
                    <div class="day-header">
                        <span class="day-number">${dayNum}</span>
                        <button class="add-event-btn" data-date="${cellDateStr}" title="Schedule Post for this date">+</button>
                    </div>
                    <div class="day-events">
                        ${eventsHtml}
                    </div>
                </div>
            `;
        }

        gridContainer.innerHTML = html;

        // Attach event listeners
        gridContainer.querySelectorAll('.add-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (onDateClickCallback) onDateClickCallback(btn.dataset.date);
            });
        });

        gridContainer.querySelectorAll('.calendar-event-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                if (onEventClickCallback) onEventClickCallback(item.dataset.id);
            });
        });
    }

    function prevMonth() {
        currentDate.setMonth(currentDate.getMonth() - 1);
    }

    function nextMonth() {
        currentDate.setMonth(currentDate.getMonth() + 1);
    }

    function resetToToday() {
        currentDate = new Date();
    }

    return {
        renderCalendar,
        prevMonth,
        nextMonth,
        resetToToday
    };

})();
