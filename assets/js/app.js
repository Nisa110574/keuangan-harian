const pageRenderers = {
  dashboard: renderDashboard,
  transactions: renderTransactions,
  "transaction-form": renderTransactionForm,
  categories: renderCategories,
  "payment-methods": renderPaymentMethods,
  reports: renderReports,
  settings: renderSettings,
};

let currentPage = "dashboard";
let currentEditId = null;
let transactionFilter = "all";
let transactionSearch = "";
let categoryFilter = "all";
let reportFilter = { start: "", end: "" };

document.addEventListener("DOMContentLoaded", () => {
  renderMenus("dashboard");
  const initialPage = getPageFromHash() || "dashboard";
  navigateTo(initialPage, { replace: true });
});

window.addEventListener("hashchange", () => {
  const page = getPageFromHash() || "dashboard";
  loadPageByName(page);
});

async function loadPage(pageUrl) {
  const appContent = document.getElementById("app-content");
  appContent.innerHTML = `<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><p class="text-sm font-semibold text-slate-500">Memuat halaman...</p></div>`;
  const response = await fetch(pageUrl);
  if (!response.ok) {
    throw new Error(`Halaman tidak ditemukan: ${pageUrl}`);
  }
  const html = await response.text();
  appContent.innerHTML = html;
}

async function loadPageByName(page) {
  const menu = menus.find((item) => item.page === page) || menus[0];
  currentPage = menu.page;
  try {
    await loadPage(menu.url);
    setActiveMenu(menu.page);
    document.getElementById("page-title").textContent = menu.label;
    if (pageRenderers[menu.page]) pageRenderers[menu.page]();
  } catch (error) {
    document.getElementById("app-content").innerHTML = `
      <div class="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <h1 class="text-xl font-bold text-slate-900">Halaman gagal dimuat</h1>
        <p class="mt-2 text-sm text-slate-500">${error.message}</p>
      </div>
    `;
  }
}

function navigateTo(page, options = {}) {
  const menu = menus.find((item) => item.page === page) || menus[0];
  if (options.editId) {
    currentEditId = Number(options.editId);
  } else if (menu.page === "transaction-form") {
    currentEditId = null;
  }
  if (options.replace) {
    history.replaceState(null, "", `#${menu.page}`);
    loadPageByName(menu.page);
    return;
  }
  if (location.hash === `#${menu.page}`) {
    loadPageByName(menu.page);
    return;
  }
  location.hash = menu.page;
}

function setActiveMenu(page) {
  renderMenus(page);
}

function getPageFromHash() {
  return location.hash.replace("#", "");
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function showToast(message, type = "success") {
  const root = document.getElementById("toast-root");
  const color = type === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800";
  const toast = document.createElement("div");
  toast.className = `max-w-sm rounded-2xl border px-4 py-3 text-sm font-semibold shadow-sm ${color}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  root.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function showConfirmModal(message, onConfirm, title = "Konfirmasi Hapus") {
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 class="text-lg font-semibold text-slate-900">${title}</h2>
        <p class="mt-3 text-sm leading-6 text-slate-600">${message}</p>
        <div class="mt-6 flex justify-end gap-3">
          <button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" onclick="closeModal()">Batal</button>
          <button type="button" id="confirm-delete-button" class="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700">Hapus</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById("confirm-delete-button").addEventListener("click", () => {
    onConfirm();
    closeModal();
  });
}

function closeModal() {
  document.getElementById("modal-root").innerHTML = "";
}

function typeBadge(type) {
  return type === "income"
    ? '<span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">Pemasukan</span>'
    : '<span class="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">Pengeluaran</span>';
}

function statusBadge(status) {
  return status === "completed"
    ? '<span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">Selesai</span>'
    : '<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">Pending</span>';
}

function getTransactionStats(transactions = state.transactions) {
  const today = "2026-06-06";
  const incomeToday = transactions.filter((item) => item.date === today && item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expenseToday = transactions.filter((item) => item.date === today && item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  const income = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expense = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  return { incomeToday, expenseToday, income, expense, balance: income - expense, profitToday: incomeToday - expenseToday };
}

function renderDashboard() {
  const stats = getTransactionStats();
  document.getElementById("dashboard-summary").innerHTML = [
    summaryCard("Total Saldo", stats.balance, "emerald"),
    summaryCard("Pemasukan Hari Ini", stats.incomeToday, "emerald"),
    summaryCard("Pengeluaran Hari Ini", stats.expenseToday, "rose"),
    summaryCard("Laba/Rugi Harian", stats.profitToday, stats.profitToday >= 0 ? "sky" : "rose"),
  ].join("");

  document.getElementById("dashboard-chart").innerHTML = renderChartBars(state.transactions);
  document.getElementById("recent-transactions").innerHTML = state.transactions.slice(0, 4).map(renderCompactTransaction).join("");
}

function summaryCard(label, value, tone) {
  const tones = {
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    sky: "bg-sky-50 text-sky-700 border-sky-200",
  };
  return `
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p class="text-sm font-medium text-slate-500">${label}</p>
      <p class="mt-3 text-2xl font-bold text-slate-900">${formatCurrency(value)}</p>
      <span class="mt-4 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone]}">Ringkasan</span>
    </div>
  `;
}

function renderChartBars(transactions) {
  const days = ["2026-06-02", "2026-06-03", "2026-06-04", "2026-06-05", "2026-06-06"];
  return days.map((day) => {
    const dayIncome = transactions.filter((item) => item.date === day && item.type === "income").reduce((sum, item) => sum + item.amount, 0);
    const dayExpense = transactions.filter((item) => item.date === day && item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
    return `
      <div class="flex items-end gap-2">
        <div class="chart-bar w-8 rounded-t-xl bg-emerald-500" style="height:${Math.max(dayIncome / 9000, 24)}px"></div>
        <div class="chart-bar w-8 rounded-t-xl bg-rose-400" style="height:${Math.max(dayExpense / 3000, 24)}px"></div>
      </div>
    `;
  }).join("");
}

function renderCompactTransaction(item) {
  return `
    <button type="button" class="flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-emerald-200 hover:shadow-md transition" onclick="showTransactionDetail(${item.id})">
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-slate-900">${item.category}</p>
        <p class="mt-1 text-xs text-slate-500">${formatDate(item.date)} - ${item.paymentMethod}</p>
      </div>
      <p class="text-sm font-bold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${formatCurrency(item.amount)}</p>
    </button>
  `;
}

function renderTransactions() {
  const filtered = getFilteredTransactions();
  document.getElementById("transactions-table").innerHTML = renderTransactionsTable(filtered);
  document.getElementById("transactions-mobile").innerHTML = filtered.length ? filtered.map(renderTransactionCard).join("") : emptyState("Belum ada transaksi", "Ubah filter atau tambahkan transaksi baru.");
}

function getFilteredTransactions() {
  return state.transactions.filter((item) => {
    const typeMatch = transactionFilter === "all" || item.type === transactionFilter;
    const query = `${item.category} ${item.note} ${item.paymentMethod}`.toLowerCase();
    return typeMatch && query.includes(transactionSearch.toLowerCase());
  });
}

function renderTransactionsTable(transactions) {
  if (!transactions.length) return emptyState("Belum ada transaksi", "Ubah filter atau tambahkan transaksi baru.");
  return `
    <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm app-scrollbar">
      <table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr><th class="px-4 py-3 text-left">Tanggal</th><th class="px-4 py-3 text-left">Tipe</th><th class="px-4 py-3 text-left">Kategori</th><th class="px-4 py-3 text-left">Metode</th><th class="px-4 py-3 text-right">Nominal</th><th class="px-4 py-3 text-left">Status</th><th class="px-4 py-3 text-right">Aksi</th></tr>
        </thead>
        <tbody class="divide-y divide-slate-200 text-sm">
          ${transactions.map((item) => `
            <tr>
              <td class="px-4 py-4 text-slate-600">${formatDate(item.date)}</td>
              <td class="px-4 py-4">${typeBadge(item.type)}</td>
              <td class="px-4 py-4 font-semibold text-slate-900">${item.category}</td>
              <td class="px-4 py-4 text-slate-600">${item.paymentMethod}</td>
              <td class="px-4 py-4 text-right font-bold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${formatCurrency(item.amount)}</td>
              <td class="px-4 py-4">${statusBadge(item.status)}</td>
              <td class="px-4 py-4 text-right">${actionButtons(item.id)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderTransactionCard(item) {
  return `
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="flex items-start justify-between gap-4">
        <div>${typeBadge(item.type)}<h3 class="mt-3 text-base font-semibold text-slate-900">${item.category}</h3><p class="mt-1 text-sm text-slate-500">${formatDate(item.date)} - ${item.paymentMethod}</p></div>
        <p class="text-right text-base font-bold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${formatCurrency(item.amount)}</p>
      </div>
      <p class="mt-4 text-sm text-slate-600">${item.note}</p>
      <div class="mt-4 flex flex-wrap justify-end gap-2">${actionButtons(item.id)}</div>
    </div>
  `;
}

function actionButtons(id) {
  return `
    <button type="button" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50" onclick="showTransactionDetail(${id})">Detail</button>
    <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" onclick="editTransaction(${id})">Edit</button>
    <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" onclick="deleteTransaction(${id})">Hapus</button>
  `;
}

function setTransactionSearch(value) {
  transactionSearch = value;
  renderTransactions();
}

function setTransactionFilter(value) {
  transactionFilter = value;
  renderTransactions();
}

function editTransaction(id) {
  currentEditId = id;
  navigateTo("transaction-form", { editId: id });
}

function deleteTransaction(id) {
  const item = state.transactions.find((transaction) => transaction.id === id);
  showConfirmModal(`Apakah Anda yakin ingin menghapus transaksi <strong>${item.category}</strong> senilai <strong>${formatCurrency(item.amount)}</strong>?`, () => {
    state.transactions = state.transactions.filter((transaction) => transaction.id !== id);
    showToast("Transaksi berhasil dihapus.");
    if (currentPage === "reports") renderReports();
    if (currentPage === "transactions") renderTransactions();
    if (currentPage === "dashboard") renderDashboard();
  });
}

function showTransactionDetail(id) {
  const item = state.transactions.find((transaction) => transaction.id === id);
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-label="Detail transaksi">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 class="text-lg font-semibold text-slate-900">Detail Transaksi</h2>
        <dl class="mt-5 space-y-3 text-sm">
          <div class="flex justify-between gap-4"><dt class="text-slate-500">Kategori</dt><dd class="font-semibold text-slate-900">${item.category}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-slate-500">Nominal</dt><dd class="font-semibold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${formatCurrency(item.amount)}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-slate-500">Tanggal</dt><dd class="font-semibold text-slate-900">${formatDate(item.date)}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-slate-500">Metode</dt><dd class="font-semibold text-slate-900">${item.paymentMethod}</dd></div>
          <div><dt class="text-slate-500">Catatan</dt><dd class="mt-1 rounded-xl bg-slate-50 p-3 text-slate-700">${item.note}</dd></div>
        </dl>
        <div class="mt-6 flex justify-end"><button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" onclick="closeModal()">Tutup</button></div>
      </div>
    </div>
  `;
}

function renderTransactionForm() {
  const form = document.getElementById("transaction-form");
  const editItem = currentEditId ? state.transactions.find((item) => item.id === currentEditId) : null;
  document.getElementById("form-title").textContent = editItem ? "Edit Transaksi" : "Tambah Transaksi";
  document.getElementById("form-subtitle").textContent = editItem ? "Perbarui transaksi yang sudah tercatat." : "Catat pemasukan atau pengeluaran baru.";
  renderFormOptions(editItem);
  if (editItem) {
    form.elements.type.value = editItem.type;
    form.elements.amount.value = editItem.amount;
    form.elements.category.value = editItem.category;
    form.elements.paymentMethod.value = editItem.paymentMethod;
    form.elements.date.value = editItem.date;
    form.elements.note.value = editItem.note;
  } else {
    form.elements.date.value = "2026-06-06";
  }
  form.onsubmit = handleTransactionSubmit;
}

function renderFormOptions(editItem) {
  const categorySelect = document.getElementById("category-input");
  const paymentSelect = document.getElementById("payment-input");
  const type = editItem?.type || "income";
  categorySelect.innerHTML = state.categories.filter((item) => item.type === type).map((item) => `<option value="${item.name}">${item.name}</option>`).join("");
  paymentSelect.innerHTML = state.paymentMethods.filter((item) => item.isActive).map((item) => `<option value="${item.name}">${item.name}</option>`).join("");
}

function handleTypeChange(value) {
  const categorySelect = document.getElementById("category-input");
  categorySelect.innerHTML = state.categories.filter((item) => item.type === value).map((item) => `<option value="${item.name}">${item.name}</option>`).join("");
}

function handleTransactionSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const elements = form.elements;
  if (!elements.amount.value || !elements.date.value || !elements.category.value || !elements.paymentMethod.value) {
    showToast("Nominal, tanggal, kategori, dan metode pembayaran wajib diisi.", "error");
    return;
  }
  const payload = {
    id: currentEditId || Date.now(),
    date: elements.date.value,
    type: elements.type.value,
    category: elements.category.value,
    paymentMethod: elements.paymentMethod.value,
    amount: Number(elements.amount.value),
    note: elements.note.value || "-",
    status: "completed",
  };
  if (currentEditId) {
    state.transactions = state.transactions.map((item) => (item.id === currentEditId ? payload : item));
    showToast("Transaksi berhasil diperbarui.");
  } else {
    state.transactions.unshift(payload);
    showToast("Transaksi berhasil disimpan.");
  }
  currentEditId = null;
  navigateTo("transactions");
}

function resetTransactionForm() {
  document.getElementById("transaction-form").reset();
  document.getElementById("transaction-form").elements.date.value = "2026-06-06";
}

function cancelTransactionForm() {
  currentEditId = null;
  navigateTo("transactions");
}

function renderCategories() {
  const filtered = state.categories.filter((item) => categoryFilter === "all" || item.type === categoryFilter);
  document.getElementById("categories-table").innerHTML = renderCategoriesTable(filtered);
  document.getElementById("categories-list").innerHTML = filtered.map(renderCategoryCard).join("");
}

function setCategoryFilter(value) {
  categoryFilter = value;
  renderCategories();
}

function renderCategoryCard(item) {
  const related = state.transactions.filter((transaction) => transaction.category === item.name).length;
  return `
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-200 hover:shadow-md transition">
      <div class="flex items-start justify-between gap-4">
        <div>
          ${typeBadge(item.type)}
          <h3 class="mt-3 text-lg font-semibold text-slate-900">${item.name}</h3>
          <p class="mt-1 text-sm text-slate-500">${related} transaksi terkait</p>
        </div>
        ${item.isDefault ? '<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Default</span>' : '<span class="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">Custom</span>'}
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" onclick="openCategoryModal(${item.id})">Edit</button>
        <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" onclick="deleteCategory(${item.id})">Hapus</button>
      </div>
    </div>
  `;
}

function renderCategoriesTable(categories) {
  if (!categories.length) return emptyState("Belum ada kategori", "Tambahkan kategori pertama untuk mulai mengelola data.");
  return `
    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr><th class="px-4 py-3 text-left">Nama</th><th class="px-4 py-3 text-left">Tipe</th><th class="px-4 py-3 text-left">Status</th><th class="px-4 py-3 text-left">Transaksi</th><th class="px-4 py-3 text-right">Aksi</th></tr>
        </thead>
        <tbody class="divide-y divide-slate-200 text-sm">
          ${categories.map((item) => {
            const related = state.transactions.filter((transaction) => transaction.category === item.name).length;
            return `
              <tr>
                <td class="px-4 py-4 font-semibold text-slate-900">${item.name}</td>
                <td class="px-4 py-4">${typeBadge(item.type)}</td>
                <td class="px-4 py-4">${item.isDefault ? '<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Default</span>' : '<span class="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">Custom</span>'}</td>
                <td class="px-4 py-4 text-slate-600">${related} transaksi</td>
                <td class="px-4 py-4 text-right">
                  <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" onclick="openCategoryModal(${item.id})">Edit</button>
                  <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" onclick="deleteCategory(${item.id})">Hapus</button>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function openCategoryModal(id) {
  const item = id ? state.categories.find((category) => category.id === id) : null;
  document.getElementById("modal-root").innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-label="${item ? "Edit Kategori" : "Tambah Kategori"}">
      <form class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onsubmit="saveCategory(event, ${item?.id || 0})">
        <h2 class="text-lg font-semibold text-slate-900">${item ? "Edit Kategori" : "Tambah Kategori"}</h2>
        <label class="mt-5 block text-sm font-semibold text-slate-700">Nama kategori<input name="name" required value="${item?.name || ""}" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"></label>
        <label class="mt-4 block text-sm font-semibold text-slate-700">Tipe kategori<select name="type" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"><option value="income" ${item?.type === "income" ? "selected" : ""}>Pemasukan</option><option value="expense" ${item?.type === "expense" ? "selected" : ""}>Pengeluaran</option></select></label>
        <div class="mt-6 flex justify-end gap-3"><button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" onclick="closeModal()">Batal</button><button type="submit" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Simpan</button></div>
      </form>
    </div>
  `;
}

function saveCategory(event, id) {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = { id: id || Date.now(), name: form.elements.name.value, type: form.elements.type.value, isDefault: false };
  state.categories = id ? state.categories.map((item) => (item.id === id ? { ...item, ...payload, isDefault: item.isDefault } : item)) : [payload, ...state.categories];
  closeModal();
  renderCategories();
  showToast(id ? "Kategori berhasil diperbarui." : "Kategori berhasil ditambahkan.");
}

function deleteCategory(id) {
  const item = state.categories.find((category) => category.id === id);
  if (item.isDefault) {
    showToast("Kategori default tidak dapat dihapus.", "error");
    return;
  }
  showConfirmModal(`Apakah Anda yakin ingin menghapus kategori <strong>${item.name}</strong>?`, () => {
    state.categories = state.categories.filter((category) => category.id !== id);
    renderCategories();
    showToast("Kategori berhasil dihapus.");
  });
}

function renderPaymentMethods() {
  document.getElementById("payment-methods-table").innerHTML = renderPaymentMethodsTable();
  document.getElementById("payment-methods-list").innerHTML = state.paymentMethods.map(renderPaymentCard).join("");
}

function renderPaymentCard(item) {
  const related = state.transactions.filter((transaction) => transaction.paymentMethod === item.name).length;
  return `
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-200 hover:shadow-md transition">
      <div class="flex items-start justify-between gap-4">
        <div class="flex gap-4">
          <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sm font-bold text-sky-700">${item.icon || item.name.slice(0, 3).toUpperCase()}</div>
          <div><h3 class="text-lg font-semibold text-slate-900">${item.name}</h3><p class="mt-1 text-sm text-slate-500">${related} transaksi terkait</p></div>
        </div>
        ${item.isActive ? '<span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">Aktif</span>' : '<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">Nonaktif</span>'}
      </div>
      <div class="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50" onclick="togglePaymentMethod(${item.id})">${item.isActive ? "Nonaktifkan" : "Aktifkan"}</button>
        <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" onclick="openPaymentModal(${item.id})">Edit</button>
        <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" onclick="deletePaymentMethod(${item.id})">Hapus</button>
      </div>
    </div>
  `;
}

function renderPaymentMethodsTable() {
  return `
    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr><th class="px-4 py-3 text-left">Metode</th><th class="px-4 py-3 text-left">Status</th><th class="px-4 py-3 text-left">Default</th><th class="px-4 py-3 text-left">Transaksi</th><th class="px-4 py-3 text-right">Aksi</th></tr>
        </thead>
        <tbody class="divide-y divide-slate-200 text-sm">
          ${state.paymentMethods.map((item) => {
            const related = state.transactions.filter((transaction) => transaction.paymentMethod === item.name).length;
            return `
              <tr>
                <td class="px-4 py-4"><div class="flex items-center gap-3"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-xs font-bold text-sky-700">${item.icon || item.name.slice(0, 3).toUpperCase()}</span><span class="font-semibold text-slate-900">${item.name}</span></div></td>
                <td class="px-4 py-4">${item.isActive ? '<span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">Aktif</span>' : '<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">Nonaktif</span>'}</td>
                <td class="px-4 py-4">${item.isDefault ? '<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Default</span>' : '<span class="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">Custom</span>'}</td>
                <td class="px-4 py-4 text-slate-600">${related} transaksi</td>
                <td class="px-4 py-4 text-right">
                  <button type="button" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50" onclick="togglePaymentMethod(${item.id})">${item.isActive ? "Nonaktifkan" : "Aktifkan"}</button>
                  <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" onclick="openPaymentModal(${item.id})">Edit</button>
                  <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" onclick="deletePaymentMethod(${item.id})">Hapus</button>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function openPaymentModal(id) {
  const item = id ? state.paymentMethods.find((method) => method.id === id) : null;
  document.getElementById("modal-root").innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-label="${item ? "Edit Metode Pembayaran" : "Tambah Metode Pembayaran"}">
      <form class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onsubmit="savePaymentMethod(event, ${item?.id || 0})">
        <h2 class="text-lg font-semibold text-slate-900">${item ? "Edit Metode Pembayaran" : "Tambah Metode Pembayaran"}</h2>
        <label class="mt-5 block text-sm font-semibold text-slate-700">Nama metode<input name="name" required value="${item?.name || ""}" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"></label>
        <label class="mt-4 block text-sm font-semibold text-slate-700">Label ikon<input name="icon" maxlength="3" value="${item?.icon || ""}" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"></label>
        <div class="mt-6 flex justify-end gap-3"><button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" onclick="closeModal()">Batal</button><button type="submit" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Simpan</button></div>
      </form>
    </div>
  `;
}

function savePaymentMethod(event, id) {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = { id: id || Date.now(), name: form.elements.name.value, icon: (form.elements.icon.value || form.elements.name.value.slice(0, 3)).toUpperCase(), isDefault: false, isActive: true };
  state.paymentMethods = id ? state.paymentMethods.map((item) => (item.id === id ? { ...item, ...payload, isDefault: item.isDefault, isActive: item.isActive } : item)) : [payload, ...state.paymentMethods];
  closeModal();
  renderPaymentMethods();
  showToast(id ? "Metode pembayaran berhasil diperbarui." : "Metode pembayaran berhasil ditambahkan.");
}

function togglePaymentMethod(id) {
  state.paymentMethods = state.paymentMethods.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item));
  renderPaymentMethods();
  showToast("Status metode pembayaran diperbarui.");
}

function deletePaymentMethod(id) {
  const item = state.paymentMethods.find((method) => method.id === id);
  if (item.isDefault) {
    showToast("Metode pembayaran default tidak dapat dihapus.", "error");
    return;
  }
  showConfirmModal(`Apakah Anda yakin ingin menghapus metode pembayaran <strong>${item.name}</strong>?`, () => {
    state.paymentMethods = state.paymentMethods.filter((method) => method.id !== id);
    renderPaymentMethods();
    showToast("Metode pembayaran berhasil dihapus.");
  });
}

function renderReports() {
  const transactions = getReportTransactions();
  const stats = getTransactionStats(transactions);
  document.getElementById("reports-summary").innerHTML = [
    summaryCard("Total Pemasukan", stats.income, "emerald"),
    summaryCard("Total Pengeluaran", stats.expense, "rose"),
    summaryCard("Selisih Cashflow", stats.balance, stats.balance >= 0 ? "sky" : "rose"),
  ].join("");
  document.getElementById("reports-chart").innerHTML = renderChartBars(transactions);
  document.getElementById("reports-table").innerHTML = renderTransactionsTable(transactions);
}

function getReportTransactions() {
  return state.transactions.filter((item) => {
    const startMatch = !reportFilter.start || item.date >= reportFilter.start;
    const endMatch = !reportFilter.end || item.date <= reportFilter.end;
    return startMatch && endMatch;
  });
}

function applyReportFilter() {
  reportFilter.start = document.getElementById("report-start").value;
  reportFilter.end = document.getElementById("report-end").value;
  renderReports();
  showToast("Filter laporan diterapkan.");
}

function resetReportFilter() {
  reportFilter = { start: "", end: "" };
  document.getElementById("report-start").value = "";
  document.getElementById("report-end").value = "";
  renderReports();
}

function exportReport() {
  showToast("Export visual laporan berhasil disimulasikan.");
}

function renderSettings() {
  const settings = state.businessSettings;
  const form = document.getElementById("settings-form");
  form.elements.businessName.value = settings.businessName;
  form.elements.currency.value = settings.currency;
  form.elements.dateFormat.value = settings.dateFormat;
  form.elements.monthlyTarget.value = settings.monthlyTarget;
  form.elements.theme.value = settings.theme;
  form.onsubmit = saveSettings;
}

function saveSettings(event) {
  event.preventDefault();
  const form = event.currentTarget;
  state.businessSettings = {
    businessName: form.elements.businessName.value,
    currency: form.elements.currency.value,
    dateFormat: form.elements.dateFormat.value,
    monthlyTarget: Number(form.elements.monthlyTarget.value),
    theme: form.elements.theme.value,
  };
  showToast("Pengaturan berhasil disimpan.");
}

function enableSettingsEdit() {
  showToast("Mode edit pengaturan aktif.");
  document.getElementById("settings-form").querySelector("input, select").focus();
}

function resetSettings() {
  state.businessSettings = JSON.parse(JSON.stringify(initialData.businessSettings));
  renderSettings();
  showToast("Pengaturan berhasil direset.");
}

function emptyState(title, description) {
  return `
    <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <h3 class="text-base font-semibold text-slate-900">${title}</h3>
      <p class="mt-2 text-sm text-slate-500">${description}</p>
    </div>
  `;
}
