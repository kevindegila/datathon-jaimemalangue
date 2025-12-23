/**
 * Audio Recording Dashboard - Application Logic
 * Handles data loading, table rendering, sorting, and filtering
 */

// Global state
let data720 = [];
let dataAll = [];
let currentSort720 = { field: 'totalRejected', ascending: false };
let currentSortAll = { field: 'approved', ascending: false };
let currentView = '720';

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await loadData();
        setupEventListeners();
        renderStats();
        renderTable720();
        renderTableAll();
    } catch (error) {
        console.error('Error initializing app:', error);
        showError('Échec du chargement des données. Veuillez vérifier que data.json et all_users.json existent.');
    }
});

/**
 * Load data from JSON files
 */
async function loadData() {
    const [response720, responseAll] = await Promise.all([
        fetch('data.json'),
        fetch('all_users.json')
    ]);

    if (!response720.ok || !responseAll.ok) {
        throw new Error('Failed to fetch data files');
    }

    const json720 = await response720.json();
    const jsonAll = await responseAll.json();

    data720 = json720.users_720;
    dataAll = jsonAll.users;

    // Update generated at timestamp
    document.getElementById('generatedAt').textContent = `Généré le: ${json720.generated_at}`;

    // Store totals
    window.totalRecordings = jsonAll.total_recordings;
    window.totalProcessed = jsonAll.total_processed;
    window.totalRemaining = jsonAll.total_remaining;
    window.users720Count = json720.total_users;
}

/**
 * Setup event listeners for UI interactions
 */
function setupEventListeners() {
    // View toggle buttons
    document.getElementById('btn720Only').addEventListener('click', () => switchView('720'));
    document.getElementById('btnAllUsers').addEventListener('click', () => switchView('all'));

    // Search input
    document.getElementById('searchInput').addEventListener('input', handleSearch);

    // Sort headers for 720 table
    document.querySelectorAll('.sortable').forEach(header => {
        header.addEventListener('click', () => handleSort720(header.dataset.sort));
    });

    // Sort headers for all users table
    document.querySelectorAll('.sortable-all').forEach(header => {
        header.addEventListener('click', () => handleSortAll(header.dataset.sort));
    });
}

/**
 * Render statistics cards
 */
function renderStats() {
    animateValue('totalRecordings', 0, window.totalRecordings, 1000);
    animateValue('totalProcessed', 0, window.totalProcessed, 800);
    animateValue('totalRemaining', 0, window.totalRemaining, 600);
    animateValue('users720', 0, window.users720Count, 400);
}

/**
 * Animate numeric values
 */
function animateValue(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
        const current = Math.floor(start + (end - start) * easeProgress);

        element.textContent = current.toLocaleString();

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

/**
 * Switch between views
 */
function switchView(view) {
    currentView = view;

    document.getElementById('btn720Only').classList.toggle('active', view === '720');
    document.getElementById('btnAllUsers').classList.toggle('active', view === 'all');

    document.getElementById('table720Section').classList.toggle('hidden', view !== '720');
    document.getElementById('tableAllSection').classList.toggle('hidden', view !== 'all');

    // Re-render with current search filter
    handleSearch();
}

/**
 * Handle search input
 */
function handleSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();

    if (currentView === '720') {
        renderTable720(query);
    } else {
        renderTableAll(query);
    }
}

/**
 * Handle sorting for 720 table
 */
function handleSort720(field) {
    if (currentSort720.field === field) {
        currentSort720.ascending = !currentSort720.ascending;
    } else {
        currentSort720.field = field;
        currentSort720.ascending = false;
    }

    updateSortHeaders('.sortable', field, currentSort720.ascending);
    renderTable720(document.getElementById('searchInput').value.toLowerCase().trim());
}

/**
 * Handle sorting for all users table
 */
function handleSortAll(field) {
    if (currentSortAll.field === field) {
        currentSortAll.ascending = !currentSortAll.ascending;
    } else {
        currentSortAll.field = field;
        currentSortAll.ascending = false;
    }

    updateSortHeaders('.sortable-all', field, currentSortAll.ascending);
    renderTableAll(document.getElementById('searchInput').value.toLowerCase().trim());
}

/**
 * Update sort header indicators
 */
function updateSortHeaders(selector, activeField, ascending) {
    document.querySelectorAll(selector).forEach(header => {
        const isActive = header.dataset.sort === activeField;
        header.classList.toggle('active', isActive);

        const arrow = header.querySelector('.sort-arrow');
        if (isActive) {
            arrow.textContent = ascending ? '▲' : '▼';
        } else {
            arrow.textContent = '';
        }
    });
}

/**
 * Sort data array
 */
function sortData(data, fieldMap, sortConfig) {
    return [...data].sort((a, b) => {
        const valueA = fieldMap(a, sortConfig.field);
        const valueB = fieldMap(b, sortConfig.field);

        if (typeof valueA === 'string') {
            const cmp = valueA.localeCompare(valueB);
            return sortConfig.ascending ? cmp : -cmp;
        }

        return sortConfig.ascending ? valueA - valueB : valueB - valueA;
    });
}

/**
 * Render 720 users table
 */
function renderTable720(searchQuery = '') {
    const tbody = document.getElementById('tableBody720');

    // Field mapping for sorting
    const fieldMap = (item, field) => {
        switch (field) {
            case 'timestamp': return item.timestamp_720;
            case 'approved': return item.approved_at_720;
            case 'rejectedByValidator': return item.rejected_by_validator_at_720;
            case 'autoRejected': return item.auto_rejected_at_720;
            case 'totalRejected': return item.total_rejected_at_720;
            default: return item[field];
        }
    };

    // Filter and sort
    let filteredData = data720;
    if (searchQuery) {
        filteredData = data720.filter(user =>
            user.username.toLowerCase().includes(searchQuery)
        );
    }

    const sortedData = sortData(filteredData, fieldMap, currentSort720);

    // Render rows
    if (sortedData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8">
                    <div class="empty-state">
                        <div class="empty-state-icon">🔍</div>
                        <div class="empty-state-text">Aucun utilisateur trouvé correspondant à votre recherche</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = sortedData.map((user, index) => {
        const rank = index + 1;
        const rankClass = rank <= 3 ? `rank-${rank}` : 'rank-default';

        return `
            <tr>
                <td class="rank-col">
                    <span class="rank-cell ${rankClass}">${rank}</span>
                </td>
                <td class="name-col">
                    <span class="username-cell">${escapeHtml(user.username)}</span>
                </td>
                <td class="time-col">
                    <span class="timestamp-cell">${user.timestamp_720}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell approved">${user.approved_at_720}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell rejected">${user.rejected_by_validator_at_720}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell auto-rejected">${user.auto_rejected_at_720}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell total-rejected">${user.total_rejected_at_720}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell approved">${user.final_approved}</span>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Render all users table
 */
function renderTableAll(searchQuery = '') {
    const tbody = document.getElementById('tableBodyAll');

    // Field mapping for sorting
    const fieldMap = (item, field) => {
        switch (field) {
            case 'rejectedByValidator': return item.rejected_by_validator;
            case 'autoRejected': return item.auto_rejected;
            case 'totalRejected': return item.total_rejected;
            default: return item[field];
        }
    };

    // Filter and sort
    let filteredData = dataAll;
    if (searchQuery) {
        filteredData = dataAll.filter(user =>
            user.username.toLowerCase().includes(searchQuery)
        );
    }

    const sortedData = sortData(filteredData, fieldMap, currentSortAll);

    // Render rows
    if (sortedData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9">
                    <div class="empty-state">
                        <div class="empty-state-icon">🔍</div>
                        <div class="empty-state-text">Aucun utilisateur trouvé correspondant à votre recherche</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = sortedData.map((user, index) => {
        const rank = index + 1;
        const rankClass = rank <= 3 ? `rank-${rank}` : 'rank-default';

        return `
            <tr>
                <td class="rank-col">
                    <span class="rank-cell ${rankClass}">${rank}</span>
                </td>
                <td class="name-col">
                    <span class="username-cell">${escapeHtml(user.username)}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell">${user.total}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell approved">${user.approved}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell rejected">${user.rejected_by_validator}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell auto-rejected">${user.auto_rejected}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell total-rejected">${user.total_rejected}</span>
                </td>
                <td class="num-col">
                    <span class="num-cell remaining">${user.remaining}</span>
                </td>
                <td class="status-col">
                    <span class="status-badge ${user.reached_720 ? 'success' : 'pending'}">
                        ${user.reached_720 ? '✓' : '○'}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Show error message
 */
function showError(message) {
    const container = document.querySelector('.stats-section');
    container.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">⚠️</div>
            <div class="empty-state-text">${message}</div>
        </div>
    `;
}
