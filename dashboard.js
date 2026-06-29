        (function() {
            'use strict';

            // --- DOM refs (existing) ---
            const displayBalance = document.getElementById('displayBalance');
            const displayIncome = document.getElementById('displayIncome');
            const displayExpense = document.getElementById('displayExpense');
            const displayCount = document.getElementById('displayCount');
            const tbody = document.getElementById('transactionTableBody');
            const searchInput = document.getElementById('searchInput');
            const typeFilter = document.getElementById('typeFilter');
            const darkToggle = document.getElementById('darkModeToggle');
            const resetBtn = document.getElementById('resetDataBtn');
            const modal = document.getElementById('transactionModal');
            const modalTitle = document.getElementById('modalTitle');
            const txForm = document.getElementById('transactionForm');
            const txId = document.getElementById('txId');
            const txType = document.getElementById('txType');
            const txDescription = document.getElementById('txDescription');
            const txAmount = document.getElementById('txAmount');
            const txDate = document.getElementById('txDate');
            const txCategory = document.getElementById('txCategory');
            const openModalBtn = document.getElementById('openAddModalBtn');
            const closeModalBtn = document.querySelector('.close-modal');
            const settingName = document.getElementById('settingName');
            const settingCurrency = document.getElementById('settingCurrency');
            const settingsForm = document.getElementById('settingsForm');
            const topbarName = document.getElementById('topbarName');
            const logoutBtn = document.getElementById('logoutBtn');

            // --- NEW DOM refs (sidebar additions) ---
            const sidebarBalance = document.getElementById('sidebarBalance');
            const sidebarIncome = document.getElementById('sidebarIncome');
            const sidebarExpense = document.getElementById('sidebarExpense');
            const sidebarDarkToggle = document.getElementById('sidebarDarkToggle');
            const monthIncome = document.getElementById('monthIncome');
            const monthExpense = document.getElementById('monthExpense');
            const monthNet = document.getElementById('monthNet');
            const recentList = document.getElementById('recentList');
            const recentCount = document.getElementById('recentCount');
            const filterBtns = document.querySelectorAll('.sidebar-filters .filter-btn');

            // --- Other new DOM refs ---
            const dateFrom = document.getElementById('dateFrom');
            const dateTo = document.getElementById('dateTo');
            const clearDateFilter = document.getElementById('clearDateFilter');
            const exportCsvBtn = document.getElementById('exportCsvBtn');
            const budgetInput = document.getElementById('budgetInput');
            const setBudgetBtn = document.getElementById('setBudgetBtn');
            const budgetProgress = document.getElementById('budgetProgress');
            const budgetSpent = document.getElementById('budgetSpent');
            const budgetRemaining = document.getElementById('budgetRemaining');
            const toastContainer = document.getElementById('toast-container');

            // --- State ---
            let transactions = [];
            let chartInstance = null;
            let categoryChartInstance = null;
            let currentBudget = parseFloat(localStorage.getItem('fintrack_budget')) || 0;

            // --- Toast system ---
            function showToast(message, type = 'info', duration = 3000) {
                const toast = document.createElement('div');
                toast.className = `toast ${type}`;
                const iconMap = {
                    success: 'fa-circle-check',
                    error: 'fa-circle-exclamation',
                    warning: 'fa-triangle-exclamation',
                    info: 'fa-circle-info'
                };
                toast.innerHTML = `
                        <i class="fa-solid ${iconMap[type] || iconMap.info}"></i>
                        <span class="toast-message">${message}</span>
                    `;
                toastContainer.appendChild(toast);
                setTimeout(() => {
                    if (toast.parentNode) toast.remove();
                }, duration);
            }

            // --- Load / Save ---
            function loadData() {
                const stored = localStorage.getItem('fintrack_transactions');
                if (stored) {
                    try { transactions = JSON.parse(stored); } catch (_) { transactions = []; }
                } else {
                    transactions = [{
                        id: Date.now() + 1,
                        type: 'income',
                        description: 'Salary',
                        amount: 3200,
                        date: '2026-06-15',
                        category: 'Salary'
                    }, {
                        id: Date.now() + 2,
                        type: 'expense',
                        description: 'Groceries',
                        amount: 185,
                        date: '2026-06-14',
                        category: 'Food & Dining'
                    }, {
                        id: Date.now() + 3,
                        type: 'expense',
                        description: 'Electricity Bill',
                        amount: 94,
                        date: '2026-06-12',
                        category: 'Utilities'
                    }, {
                        id: Date.now() + 4,
                        type: 'income',
                        description: 'Freelance',
                        amount: 450,
                        date: '2026-06-10',
                        category: 'Other'
                    }, ];
                }
                saveData();
                render();
            }

            function saveData() {
                localStorage.setItem('fintrack_transactions', JSON.stringify(transactions));
            }

            // --- Helpers ---
            function getCurrency() {
                return localStorage.getItem('fintrack_currency') || '$';
            }

            function getUserName() {
                return localStorage.getItem('fintrack_name') || 'vedant';
            }

            function formatCurrency(amount) {
                const cur = getCurrency();
                return cur + Number(amount).toFixed(2);
            }

            // --- Filtered transactions ---
            function getFilteredTransactions() {
                const search = searchInput.value.toLowerCase().trim();
                const filter = typeFilter.value;
                const from = dateFrom.value ? new Date(dateFrom.value) : null;
                const to = dateTo.value ? new Date(dateTo.value) : null;
                let toEnd = null;
                if (to) {
                    toEnd = new Date(to);
                    toEnd.setHours(23, 59, 59, 999);
                }

                return transactions.filter(t => {
                    const matchSearch = t.description.toLowerCase().includes(search) ||
                        t.category.toLowerCase().includes(search);
                    const matchType = filter === 'all' || t.type === filter;
                    const txDate = new Date(t.date);
                    let matchDate = true;
                    if (from) matchDate = matchDate && txDate >= from;
                    if (toEnd) matchDate = matchDate && txDate <= toEnd;
                    return matchSearch && matchType && matchDate;
                });
            }

            // --- Update sidebar ---
            function updateSidebar() {
                // Quick stats
                const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
                const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount),
                    0);
                const balance = totalIncome - totalExpense;
                sidebarBalance.textContent = formatCurrency(balance);
                sidebarIncome.textContent = formatCurrency(totalIncome);
                sidebarExpense.textContent = formatCurrency(totalExpense);

                // This Month
                const now = new Date();
                const month = now.getMonth();
                const year = now.getFullYear();
                const monthTxs = transactions.filter(t => {
                    const d = new Date(t.date);
                    return d.getMonth() === month && d.getFullYear() === year;
                });
                const monthInc = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
                const monthExp = monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
                const monthNetVal = monthInc - monthExp;
                monthIncome.textContent = formatCurrency(monthInc);
                monthExpense.textContent = formatCurrency(monthExp);
                monthNet.textContent = formatCurrency(monthNetVal);
                monthNet.style.color = monthNetVal >= 0 ? 'var(--green)' : 'var(--red)';

                // Recent transactions
                const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
                const recent = sorted.slice(0, 5);
                recentCount.textContent = recent.length;
                if (recent.length === 0) {
                    recentList.innerHTML = '<div class="no-recent">No transactions yet</div>';
                } else {
                    recentList.innerHTML = recent.map(t => `
                            <div class="recent-item">
                                <span class="desc" title="${t.description}">${t.description}</span>
                                <span class="amount ${t.type}">${formatCurrency(t.amount)}</span>
                            </div>
                        `).join('');
                }
            }

            // --- Sync filter buttons ---
            function setFilter(value) {
                typeFilter.value = value;
                filterBtns.forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.filter === value);
                });
                render();
            }

            // --- Render ---
            function render() {
                const filtered = getFilteredTransactions();
                filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

                const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
                const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount),
                    0);
                const balance = totalIncome - totalExpense;

                displayBalance.textContent = formatCurrency(balance);
                displayIncome.textContent = formatCurrency(totalIncome);
                displayExpense.textContent = formatCurrency(totalExpense);
                displayCount.textContent = transactions.length;

                updateSidebar();

                if (filtered.length === 0) {
                    tbody.innerHTML =
                        `<tr><td colspan="5" style="text-align:center;padding:28px 0;color:var(--text-muted);">No transactions found.</td></tr>`;
                } else {
                    tbody.innerHTML = filtered.map(t => `
                            <tr>
                                <td>${new Date(t.date).toLocaleDateString()}</td>
                                <td><strong>${t.description}</strong></td>
                                <td>${t.category}</td>
                                <td><span class="badge ${t.type}">${t.type}</span> ${formatCurrency(t.amount)}</td>
                                <td>
                                    <button class="action-btn edit" data-id="${t.id}"><i class="fa-regular fa-pen-to-square"></i></button>
                                    <button class="action-btn delete" data-id="${t.id}"><i class="fa-regular fa-trash-can"></i></button>
                                </td>
                            </tr>
                        `).join('');
                }

                document.querySelectorAll('.action-btn.edit').forEach(btn => {
                    btn.addEventListener('click', function(e) {
                        const id = Number(this.dataset.id);
                        const tx = transactions.find(t => t.id === id);
                        if (tx) openEditModal(tx);
                    });
                });
                document.querySelectorAll('.action-btn.delete').forEach(btn => {
                    btn.addEventListener('click', function(e) {
                        const id = Number(this.dataset.id);
                        if (confirm('Delete this transaction?')) {
                            transactions = transactions.filter(t => t.id !== id);
                            saveData();
                            render();
                            updateCharts();
                            updateBudget();
                            showToast('Transaction deleted', 'success');
                        }
                    });
                });

                updateCharts();
                updateBudget();

                const name = getUserName();
                topbarName.textContent = name;
                settingName.value = name;
                settingCurrency.value = getCurrency();

                const dark = localStorage.getItem('fintrack_dark') === 'true';
                darkToggle.checked = dark;
                sidebarDarkToggle.checked = dark;
                document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');

                budgetInput.value = currentBudget || '';
            }

            // --- Charts ---
            function updateCharts() {
                updateCashFlowChart();
                updateCategoryChart();
            }

            function updateCashFlowChart() {
                const ctx = document.getElementById('cashFlowChart').getContext('2d');
                if (chartInstance) chartInstance.destroy();

                const map = new Map();
                transactions.forEach(t => {
                    const d = t.date;
                    if (!map.has(d)) map.set(d, { income: 0, expense: 0 });
                    const entry = map.get(d);
                    if (t.type === 'income') entry.income += Number(t.amount);
                    else entry.expense += Number(t.amount);
                });

                const sortedDates = Array.from(map.keys()).sort();
                const labels = sortedDates.map(d => new Date(d).toLocaleDateString());
                const incomeData = sortedDates.map(d => map.get(d).income);
                const expenseData = sortedDates.map(d => map.get(d).expense);

                chartInstance = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: labels.length ? labels : ['No Data'],
                        datasets: [{
                            label: 'Income',
                            data: labels.length ? incomeData : [0],
                            backgroundColor: 'rgba(34,197,94,0.6)',
                            borderColor: '#22c55e',
                            borderWidth: 2,
                            borderRadius: 4,
                        }, {
                            label: 'Expense',
                            data: labels.length ? expenseData : [0],
                            backgroundColor: 'rgba(239,68,68,0.6)',
                            borderColor: '#ef4444',
                            borderWidth: 2,
                            borderRadius: 4,
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                labels: {
                                    color: getComputedStyle(document.documentElement).getPropertyValue('--text-dark')
                                        .trim() || '#1a1d2b',
                                    font: { weight: '500' }
                                }
                            }
                        },
                        scales: {
                            y: {
                                beginAtZero: true,
                                ticks: {
                                    color: getComputedStyle(document.documentElement).getPropertyValue('--text-muted')
                                        .trim() || '#6b7280',
                                },
                                grid: {
                                    color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                                        .trim() || '#e5e7eb',
                                }
                            },
                            x: {
                                ticks: {
                                    color: getComputedStyle(document.documentElement).getPropertyValue('--text-muted')
                                        .trim() || '#6b7280',
                                },
                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                });
            }

            function updateCategoryChart() {
                const ctx = document.getElementById('categoryChart').getContext('2d');
                if (categoryChartInstance) categoryChartInstance.destroy();

                const expenses = transactions.filter(t => t.type === 'expense');
                const map = {};
                expenses.forEach(t => {
                    const cat = t.category || 'Other';
                    map[cat] = (map[cat] || 0) + Number(t.amount);
                });
                const labels = Object.keys(map);
                const data = Object.values(map);
                const colors = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

                if (labels.length === 0) {
                    categoryChartInstance = new Chart(ctx, {
                        type: 'doughnut',
                        data: {
                            labels: ['No Expenses'],
                            datasets: [{
                                data: [1],
                                backgroundColor: ['#d1d5db'],
                                borderWidth: 0
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: {
                                    display: false
                                }
                            }
                        }
                    });
                    return;
                }

                categoryChartInstance = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: labels,
                        datasets: [{
                            data: data,
                            backgroundColor: colors.slice(0, labels.length),
                            borderWidth: 2,
                            borderColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-card')
                                .trim() || '#ffffff',
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    color: getComputedStyle(document.documentElement).getPropertyValue(
                                        '--text-dark').trim() || '#1a1d2b',
                                    boxWidth: 12,
                                    font: { size: 10 }
                                }
                            }
                        },
                        cutout: '70%',
                    }
                });
            }

            // --- Budget ---
            function updateBudget() {
                const now = new Date();
                const month = now.getMonth();
                const year = now.getFullYear();
                const monthlyExpenses = transactions.filter(t => {
                    const d = new Date(t.date);
                    return t.type === 'expense' && d.getMonth() === month && d.getFullYear() === year;
                }).reduce((s, t) => s + Number(t.amount), 0);

                const spent = monthlyExpenses;
                const remaining = currentBudget - spent;
                const percent = currentBudget > 0 ? Math.min((spent / currentBudget) * 100, 100) : 0;

                budgetProgress.style.width = percent + '%';
                if (percent > 90) {
                    budgetProgress.style.background = 'var(--red)';
                } else if (percent > 70) {
                    budgetProgress.style.background = '#f59e0b';
                } else {
                    budgetProgress.style.background = 'var(--green)';
                }

                budgetSpent.textContent = `Spent: ${formatCurrency(spent)}`;
                budgetRemaining.textContent = `Remaining: ${formatCurrency(remaining > 0 ? remaining : 0)}`;
                if (remaining < 0) {
                    budgetRemaining.style.color = 'var(--red)';
                } else {
                    budgetRemaining.style.color = '';
                }

                localStorage.setItem('fintrack_budget', currentBudget);
            }

            // --- Modal ---
            function openAddModal() {
                modalTitle.textContent = 'Add Transaction';
                txId.value = '';
                txForm.reset();
                txType.value = 'expense';
                txDate.value = new Date().toISOString().split('T')[0];
                modal.classList.add('open');
            }

            function openEditModal(tx) {
                modalTitle.textContent = 'Edit Transaction';
                txId.value = tx.id;
                txType.value = tx.type;
                txDescription.value = tx.description;
                txAmount.value = tx.amount;
                txDate.value = tx.date;
                txCategory.value = tx.category;
                modal.classList.add('open');
            }

            function closeModal() {
                modal.classList.remove('open');
            }

            // --- Event listeners ---
            openModalBtn.addEventListener('click', openAddModal);
            closeModalBtn.addEventListener('click', closeModal);
            modal.addEventListener('click', function(e) {
                if (e.target === modal) closeModal();
            });

            txForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const id = txId.value ? Number(txId.value) : Date.now() + Math.random() * 1000;
                const type = txType.value;
                const description = txDescription.value.trim();
                const amount = parseFloat(txAmount.value);
                const date = txDate.value;
                const category = txCategory.value;

                if (!description || isNaN(amount) || amount <= 0 || !date || !category) {
                    showToast('Please fill all fields correctly.', 'error');
                    return;
                }

                const existing = transactions.findIndex(t => t.id === id);
                const newTx = { id, type, description, amount, date, category };
                if (existing >= 0) {
                    transactions[existing] = newTx;
                    showToast('Transaction updated!', 'success');
                } else {
                    transactions.push(newTx);
                    showToast('Transaction added!', 'success');
                }
                saveData();
                render();
                closeModal();
            });

            // Navigation
            document.querySelectorAll('.nav-item').forEach(item => {
                item.addEventListener('click', function(e) {
                    e.preventDefault();
                    const target = this.dataset.target;
                    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
                    this.classList.add('active');
                    document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
                    document.getElementById(target).classList.add('active');
                });
            });

            // Search & type filter
            searchInput.addEventListener('input', render);
            typeFilter.addEventListener('change', function() {
                filterBtns.forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.filter === this.value);
                });
                render();
            });

            // Date range
            dateFrom.addEventListener('change', render);
            dateTo.addEventListener('change', render);
            clearDateFilter.addEventListener('click', function() {
                dateFrom.value = '';
                dateTo.value = '';
                render();
            });

            // Sidebar quick filters
            filterBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    setFilter(this.dataset.filter);
                });
            });

            // Dark mode
            function setDarkMode(dark) {
                localStorage.setItem('fintrack_dark', dark);
                document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
                darkToggle.checked = dark;
                sidebarDarkToggle.checked = dark;
                setTimeout(updateCharts, 50);
            }

            darkToggle.addEventListener('change', function() {
                setDarkMode(this.checked);
            });
            sidebarDarkToggle.addEventListener('change', function() {
                setDarkMode(this.checked);
            });

            // Reset
            resetBtn.addEventListener('click', function() {
                if (confirm('Delete ALL transactions permanently?')) {
                    transactions = [];
                    saveData();
                    render();
                    showToast('All data reset', 'warning');
                }
            });

            // Settings
            settingsForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = settingName.value.trim() || 'User';
                const currency = settingCurrency.value;
                localStorage.setItem('fintrack_name', name);
                localStorage.setItem('fintrack_currency', currency);
                render();
                showToast('Settings saved!', 'success');
            });

            // Logout
            logoutBtn.addEventListener('click', function() {
                if (confirm('Logout?')) {
                    localStorage.removeItem('fintrack_name');
                    localStorage.removeItem('fintrack_currency');
                    localStorage.removeItem('fintrack_transactions');
                    localStorage.removeItem('fintrack_dark');
                    localStorage.removeItem('fintrack_budget');
                    location.reload();
                }
            });

            // Budget
            setBudgetBtn.addEventListener('click', function() {
                const val = parseFloat(budgetInput.value);
                if (isNaN(val) || val < 0) {
                    showToast('Please enter a valid budget amount.', 'error');
                    return;
                }
                currentBudget = val;
                localStorage.setItem('fintrack_budget', currentBudget);
                updateBudget();
                showToast(`Budget set to ${formatCurrency(currentBudget)}`, 'success');
            });

            // Export CSV
            exportCsvBtn.addEventListener('click', function() {
                if (transactions.length === 0) {
                    showToast('No transactions to export.', 'warning');
                    return;
                }
                const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
                const rows = transactions.map(t => [
                    t.date,
                    `"${t.description}"`,
                    `"${t.category}"`,
                    t.type,
                    Number(t.amount).toFixed(2)
                ]);
                const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
                link.click();
                URL.revokeObjectURL(link.href);
                showToast('CSV exported!', 'success');
            });

            // Keyboard shortcut 'N'
            document.addEventListener('keydown', function(e) {
                if (e.key === 'n' || e.key === 'N') {
                    const tag = document.activeElement.tagName;
                    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
                    e.preventDefault();
                    openAddModal();
                }
            });

            // --- Init ---
            loadData();
            const savedBudget = localStorage.getItem('fintrack_budget');
            if (savedBudget) {
                currentBudget = parseFloat(savedBudget) || 0;
            }
            budgetInput.value = currentBudget || '';
            updateBudget();

            const initialDark = localStorage.getItem('fintrack_dark') === 'true';
            setDarkMode(initialDark);
            setFilter(typeFilter.value);

        })();