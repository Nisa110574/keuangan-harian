const initialData = {
  transactions: [
    { id: 1, date: "2026-06-06", type: "income", category: "Penjualan", paymentMethod: "QRIS", amount: 250000, note: "Penjualan harian", status: "completed" },
    { id: 2, date: "2026-06-06", type: "expense", category: "Bahan Baku", paymentMethod: "Cash", amount: 85000, note: "Belanja bahan", status: "completed" },
    { id: 3, date: "2026-06-05", type: "income", category: "Jasa", paymentMethod: "Transfer Bank", amount: 600000, note: "Proyek desain", status: "completed" },
    { id: 4, date: "2026-06-05", type: "expense", category: "Transport", paymentMethod: "E-Wallet", amount: 45000, note: "Pengiriman barang", status: "pending" },
    { id: 5, date: "2026-06-04", type: "expense", category: "Operasional", paymentMethod: "Kartu Debit", amount: 120000, note: "Internet dan listrik", status: "completed" },
  ],
  categories: [
    { id: 1, name: "Penjualan", type: "income", isDefault: true },
    { id: 2, name: "Jasa", type: "income", isDefault: true },
    { id: 3, name: "Bahan Baku", type: "expense", isDefault: true },
    { id: 4, name: "Transport", type: "expense", isDefault: false },
    { id: 5, name: "Operasional", type: "expense", isDefault: true },
  ],
  paymentMethods: [
    { id: 1, name: "Cash", icon: "CSH", isDefault: true, isActive: true },
    { id: 2, name: "Transfer Bank", icon: "BNK", isDefault: true, isActive: true },
    { id: 3, name: "QRIS", icon: "QRS", isDefault: true, isActive: true },
    { id: 4, name: "E-Wallet", icon: "EWL", isDefault: false, isActive: true },
    { id: 5, name: "Kartu Debit", icon: "DBT", isDefault: false, isActive: false },
  ],
  businessSettings: {
    businessName: "Toko Nisa Daily",
    currency: "IDR",
    dateFormat: "dd MMM yyyy",
    monthlyTarget: 12000000,
    theme: "light",
  },
};

const state = JSON.parse(JSON.stringify(initialData));
