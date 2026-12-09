const STORAGE_KEY = 'shebuilds_transactions_v1';

const form = document.getElementById('transaction-form');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const errorEl = document.getElementById('form-error');
const listEl = document.getElementById('transaction-list');
const emptyStateEl = document.getElementById('empty-state');
const filterSelect = document.getElementById('filter-type');

const balanceEl = document.getElementById('balance-amount');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');

let transactions = [];

const loadTransactions = () => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
};

const saveTransactions = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};

const formatCurrency = (value) =>
    `₹${Math.abs(value).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const showError = (message) => {
    errorEl.textContent = message;
    errorEl.classList.add('visible');
};

const clearError = () => {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
};

const calculateTotals = (items) => {
    const income = items
        .filter(({ type }) => type === 'income')
        .reduce((sum, { amount }) => sum + amount, 0);

    const expense = items
        .filter(({ type }) => type === 'expense')
        .reduce((sum, { amount }) => sum + amount, 0);

    return {
        income,
        expense,
        balance: income - expense,
    };
};

const renderSummary = () => {
    const { income, expense, balance } = calculateTotals(transactions);
    totalIncomeEl.textContent = formatCurrency(income);
    totalExpenseEl.textContent = formatCurrency(expense);
    balanceEl.textContent = `${balance < 0 ? '-' : ''}${formatCurrency(balance)}`;
};

const createTransactionElement = ({ id, description, amount, type, category, date }) => {
    const li = document.createElement('li');
    li.className = `transaction-item ${type}`;

    const infoDiv = document.createElement('div');
    const titleP = document.createElement('p');
    titleP.className = 'tx-title';
    titleP.textContent = description;

    const metaP = document.createElement('p');
    metaP.className = 'tx-meta';
    metaP.textContent = `${category} • ${date}`;

    infoDiv.append(titleP, metaP);

    const rightDiv = document.createElement('div');
    rightDiv.className = 'tx-right';

    const amountSpan = document.createElement('span');
    amountSpan.className = 'tx-amount';
    amountSpan.textContent = `${type === 'income' ? '+' : '-'}${formatCurrency(amount)}`;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', `Delete ${description}`);
    deleteBtn.addEventListener('click', () => handleDelete(id));

    rightDiv.append(amountSpan, deleteBtn);
    li.append(infoDiv, rightDiv);

    return li;
};

const renderList = () => {
    const selectedFilter = filterSelect.value;
    const visibleTransactions =
        selectedFilter === 'all'
            ? transactions
            : transactions.filter(({ type }) => type === selectedFilter);

    listEl.innerHTML = '';

    if (visibleTransactions.length === 0) {
        emptyStateEl.textContent =
            transactions.length === 0
                ? 'No transactions yet. Add an income or expense above to get started.'
                : `No ${selectedFilter} transactions match this filter.`;
        emptyStateEl.style.display = 'block';
        return;
    }

    emptyStateEl.style.display = 'none';
    const fragment = document.createDocumentFragment();

    visibleTransactions.forEach((tx) => {
        fragment.appendChild(createTransactionElement(tx));
    });

    listEl.appendChild(fragment);
};

const handleDelete = (id) => {
    transactions = transactions.filter((tx) => tx.id !== id);
    saveTransactions();
    renderSummary();
    renderList();
};

const handleFormSubmit = (event) => {
    event.preventDefault();
    clearError();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description) {
        showError('Please enter a transaction description.');
        descriptionInput.focus();
        return;
    }

    if (Number.isNaN(amount) || amount <= 0) {
        showError('Please enter a valid amount greater than 0.');
        amountInput.focus();
        return;
    }

    if (!date) {
        showError('Please select a transaction date.');
        dateInput.focus();
        return;
    }

    const newTransaction = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        description,
        amount,
        type,
        category,
        date,
    };

    transactions = [newTransaction, ...transactions];
    saveTransactions();
    renderSummary();
    renderList();

    form.reset();
    dateInput.value = new Date().toISOString().split('T')[0];
    descriptionInput.focus();
};

const init = () => {
    transactions = loadTransactions();
    dateInput.value = new Date().toISOString().split('T')[0];
    renderSummary();
    renderList();

    form.addEventListener('submit', handleFormSubmit);
    filterSelect.addEventListener('change', renderList);
};

init();