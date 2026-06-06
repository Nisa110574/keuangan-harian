const menus = [
  {
    label: "Dashboard",
    page: "dashboard",
    url: "pages/dashboard.html",
    icon: "layout-dashboard",
  },
  {
    label: "Transaksi",
    page: "transactions",
    url: "pages/transactions.html",
    icon: "receipt",
  },
  {
    label: "Tambah Transaksi",
    page: "transaction-form",
    url: "pages/transaction-form.html",
    icon: "plus-circle",
  },
  {
    label: "Kategori",
    page: "categories",
    url: "pages/categories.html",
    icon: "tags",
  },
  {
    label: "Metode Bayar",
    page: "payment-methods",
    url: "pages/payment-methods.html",
    icon: "credit-card",
  },
  {
    label: "Laporan",
    page: "reports",
    url: "pages/reports.html",
    icon: "bar-chart",
  },
  {
    label: "Pengaturan",
    page: "settings",
    url: "pages/settings.html",
    icon: "settings",
  },
];

const iconPaths = {
  "layout-dashboard": '<path d="M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z"/>',
  receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2V2Zm3 6h6M9 12h6M9 16h3"/>',
  "plus-circle": '<path d="M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm0 4v6M9 12h6"/>',
  tags: '<path d="m20 10-8 8-8-8V4h6l10 10Zm-12-3h.01M13 4h3l5 5"/>',
  "credit-card": '<path d="M3 6h18v12H3V6Zm0 4h18M7 15h4"/>',
  "bar-chart": '<path d="M4 20V4M4 20h17M8 17V9M13 17V5M18 17v-6"/>',
  settings: '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8 4a7.8 7.8 0 0 0-.1-1l2-1.5-2-3.5-2.4 1a8 8 0 0 0-1.7-1L15.5 3h-4l-.3 3a8 8 0 0 0-1.7 1L7.1 6l-2 3.5 2 1.5a7.8 7.8 0 0 0 0 2l-2 1.5 2 3.5 2.4-1a8 8 0 0 0 1.7 1l.3 3h4l.3-3a8 8 0 0 0 1.7-1l2.4 1 2-3.5-2-1.5c.1-.3.1-.7.1-1Z"/>',
};

function renderIcon(icon, className = "h-5 w-5") {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[icon] || iconPaths["layout-dashboard"]}</svg>`;
}

function renderMenus(activePage = "dashboard") {
  const sidebar = document.getElementById("sidebar");
  const mobileNav = document.getElementById("mobile-nav");
  const topbar = document.getElementById("topbar");

  sidebar.innerHTML = `
    <aside class="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-slate-200 bg-white px-5 py-6 shadow-soft lg:block">
      <div class="flex items-center gap-3">
        <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
          ${renderIcon("bar-chart", "h-6 w-6")}
        </div>
        <div>
          <p class="text-sm font-semibold text-slate-500">Cashflow</p>
          <h1 class="text-lg font-bold text-slate-900">Harian</h1>
        </div>
      </div>
      <nav class="mt-8 space-y-1" aria-label="Navigasi utama">
        ${menus.map((menu) => renderSidebarItem(menu, activePage)).join("")}
      </nav>
    </aside>
  `;

  topbar.innerHTML = `
    <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      <div class="flex items-center justify-between gap-4">
        <div class="min-w-0">
          <p class="text-xs font-semibold uppercase tracking-wide text-emerald-700">Cashflow Harian</p>
          <h2 id="page-title" class="truncate text-lg font-bold text-slate-900">Dashboard</h2>
        </div>
        <button type="button" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700" onclick="navigateTo('transaction-form')" aria-label="Tambah transaksi">
          Tambah
        </button>
      </div>
    </header>
  `;

  mobileNav.innerHTML = `
    <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white px-2 py-2 shadow-[0_-14px_35px_-28px_rgba(15,23,42,.45)] lg:hidden" aria-label="Navigasi mobile">
      <div class="flex gap-1 overflow-x-auto app-scrollbar">
        ${menus.map((menu) => renderMobileItem(menu, activePage)).join("")}
      </div>
    </nav>
  `;
}

function renderSidebarItem(menu, activePage) {
  const active = menu.page === activePage;
  const classes = active
    ? "bg-emerald-50 text-emerald-700 border-emerald-100"
    : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900";
  return `
    <button type="button" class="flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${classes}" onclick="navigateTo('${menu.page}')" aria-label="${menu.label}">
      ${renderIcon(menu.icon)}
      <span>${menu.label}</span>
    </button>
  `;
}

function renderMobileItem(menu, activePage) {
  const active = menu.page === activePage;
  const classes = active ? "text-emerald-700 bg-emerald-50" : "text-slate-500";
  return `
    <button type="button" class="flex min-h-14 min-w-[4.5rem] flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[11px] font-semibold ${classes}" onclick="navigateTo('${menu.page}')" aria-label="${menu.label}">
      ${renderIcon(menu.icon, "h-5 w-5")}
      <span class="max-w-full truncate">${menu.label.replace("Metode Bayar", "Bayar").replace("Tambah Transaksi", "Tambah")}</span>
    </button>
  `;
}
