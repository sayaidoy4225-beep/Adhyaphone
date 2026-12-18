import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Smartphone,
  ClipboardCheck,
  ShoppingCart,
  FileText,
  ShieldCheck,
  Users,
  UserCheck,
  Wallet,
  BarChart3,
  Boxes,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  Search,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const STORAGE_KEY = "adhya_phone_v2_clean";
const DEFAULT_PIN = "4225";

const EMPTY_DATA = {
  units: [],
  sales: [],
  invoices: [],
  warranties: [],
  suppliers: [],
  customers: [],
  finances: [],
  logs: [],
  pin: DEFAULT_PIN,
};

function formatRupiah(num) {
  const n = Number(num) || 0;
  return "Rp " + n.toLocaleString("id-ID");
}

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function handlePrintInvoice(inv) {
  const htmlContent =
    "<html><head><title>" +
    inv.invoiceNo +
    "</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#111}h2{margin:0 0 6px}table{width:100%;border-collapse:collapse;margin-top:16px}td{padding:8px;border-bottom:1px solid #ddd}</style></head><body>" +
    "<h2>Adhya Phone</h2>" +
    "<div>No. Invoice: <b>" +
    inv.invoiceNo +
    "</b> | Tanggal: " +
    inv.date +
    "</div>" +
    "<table>" +
    "<tr><td>Model iPhone</td><td><b>" +
    inv.model +
    "</b></td></tr>" +
    "<tr><td>IMEI</td><td>" +
    inv.imei +
    "</td></tr>" +
    "<tr><td>Pembeli</td><td>" +
    inv.customerName +
    " (" +
    inv.customerPhone +
    ")</td></tr>" +
    "<tr><td>Pembayaran</td><td>" +
    (inv.paymentMethod || "-") +
    "</td></tr>" +
    "<tr><td>Garansi</td><td>" +
    inv.warrantyDays +
    " Hari</td></tr>" +
    "<tr><td>Total Bayar</td><td><b>" +
    formatRupiah(inv.price) +
    "</b></td></tr>" +
    "</table>" +
    "<script>window.onload=function(){window.print();}</script>" +
    "</body></html>";

  const printWin = window.open("", "_blank");
  if (printWin) {
    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();
  }
}

function handleSendWA(inv) {
  const cleanPhone = String(inv.customerPhone || "").replace(/\D/g, "");
  const waPhone = cleanPhone.startsWith("0")
    ? "62" + cleanPhone.slice(1)
    : cleanPhone;

  const message =
    "Halo " +
    inv.customerName +
    ", berikut detail Invoice dari *Adhya Phone*:%0A" +
    "No. Invoice: *" +
    inv.invoiceNo +
    "*%0A" +
    "Tanggal: " +
    inv.date +
    "%0A" +
    "Unit: " +
    inv.model +
    "%0A" +
    "IMEI: " +
    inv.imei +
    "%0A" +
    "Pembayaran: " +
    (inv.paymentMethod || "-") +
    "%0A" +
    "Total: *" +
    formatRupiah(inv.price) +
    "*%0A" +
    "Garansi: " +
    inv.warrantyDays +
    " Hari%0A" +
    "Terima kasih sudah belanja di Adhya Phone.";

  const url = waPhone
    ? "https://wa.me/" + waPhone + "?text=" + message
    : "https://wa.me/?text=" + message;

  window.open(url, "_blank");
}

export default function App() {
  const [data, setData] = useState(function () {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Object.assign({}, EMPTY_DATA, parsed);
      }
    } catch (e) {
      return EMPTY_DATA;
    }
    return EMPTY_DATA;
  });

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState("");

  const [unitForm, setUnitForm] = useState({
    model: "",
    storage: "128GB",
    color: "",
    imei: "",
    battery: "100",
    buyPrice: "",
    sellPrice: "",
    condition: "Mulus 98%",
    status: "Tersedia",
  });

  const [saleForm, setSaleForm] = useState({
    unitId: "",
    customerName: "",
    customerPhone: "",
    price: "",
    paymentMethod: "Transfer",
    warrantyDays: "30",
  });

  const [supplierForm, setSupplierForm] = useState({
    name: "",
    phone: "",
    origin: "",
    note: "",
  });

  const [customerForm, setCustomerForm] = useState({
    name: "",
    phone: "",
    note: "",
  });

  const [financeForm, setFinanceForm] = useState({
    type: "Pemasukan",
    category: "Lainnya",
    amount: "",
    note: "",
  });

  const [opnameCheckedIds, setOpnameCheckedIds] = useState([]);
  const [newPin, setNewPin] = useState("");

  useEffect(
    function () {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        // ignore storage error
      }
    },
    [data]
  );

  function showToast(msg) {
    setToast(msg);
    setTimeout(function () {
      setToast("");
    }, 2500);
  }

  function addLog(action) {
    const entry = {
      id: Date.now().toString(),
      date: new Date().toLocaleString("id-ID"),
      action: action,
    };
    setData(function (prev) {
      return Object.assign({}, prev, {
        logs: [entry].concat(prev.logs || []).slice(0, 100),
      });
    });
  }

  function handleLogin(e) {
    e.preventDefault();
    const activePin = data.pin || DEFAULT_PIN;
    if (pinInput === activePin) {
      setIsLoggedIn(true);
      setLoginError("");
      setPinInput("");
      addLog("Login ke sistem Adhya Phone.");
    } else {
      setLoginError("PIN salah. Gunakan PIN yang benar.");
    }
  }

  function handleAddUnit(e) {
    e.preventDefault();
    if (!unitForm.model || !unitForm.imei) {
      showToast("Model dan IMEI wajib diisi.");
      return;
    }
    const newUnit = Object.assign({}, unitForm, {
      id: "UNIT-" + Date.now(),
      buyPrice: Number(unitForm.buyPrice) || 0,
      sellPrice: Number(unitForm.sellPrice) || 0,
      qcPassed: false,
      qcNotes: "",
      createdAt: getToday(),
    });
    setData(function (prev) {
      return Object.assign({}, prev, {
        units: [newUnit].concat(prev.units),
      });
    });
    addLog("Tambah unit: " + newUnit.model + " (" + newUnit.imei + ")");
    setUnitForm({
      model: "",
      storage: "128GB",
      color: "",
      imei: "",
      battery: "100",
      buyPrice: "",
      sellPrice: "",
      condition: "Mulus 98%",
      status: "Tersedia",
    });
    showToast("Unit berhasil ditambahkan.");
  }

  function handleDeleteUnit(id) {
    const target = data.units.find(function (u) {
      return u.id === id;
    });
    setData(function (prev) {
      return Object.assign({}, prev, {
        units: prev.units.filter(function (u) {
          return u.id !== id;
        }),
      });
    });
    if (target) {
      addLog("Hapus unit: " + target.model + " (" + target.imei + ")");
    }
    showToast("Unit dihapus.");
  }

  function handleToggleQC(id) {
    setData(function (prev) {
      return Object.assign({}, prev, {
        units: prev.units.map(function (u) {
          if (u.id === id) {
            const nextStatus = !u.qcPassed;
            return Object.assign({}, u, { qcPassed: nextStatus });
          }
          return u;
        }),
      });
    });
    addLog("Update status QC unit " + id);
  }

  function handleCreateSale(e) {
    e.preventDefault();
    const selectedUnit = data.units.find(function (u) {
      return u.id === saleForm.unitId;
    });
    if (!selectedUnit) {
      showToast("Pilih unit yang akan dijual.");
      return;
    }
    const salePrice = Number(saleForm.price) || selectedUnit.sellPrice || 0;
    const profit = salePrice - (Number(selectedUnit.buyPrice) || 0);
    const invNo = "INV-" + String(Date.now()).slice(-6);
    const days = Number(saleForm.warrantyDays) || 0;

    const newSale = {
      id: "SALE-" + Date.now(),
      invoiceNo: invNo,
      date: getToday(),
      unitId: selectedUnit.id,
      model: selectedUnit.model,
      imei: selectedUnit.imei,
      customerName: saleForm.customerName || "Umum",
      customerPhone: saleForm.customerPhone || "-",
      buyPrice: selectedUnit.buyPrice,
      price: salePrice,
      profit: profit,
      paymentMethod: saleForm.paymentMethod || "Transfer",
      warrantyDays: days,
      warrantyStatus: "Aktif",
    };

    const newCustomer =
      saleForm.customerName &&
      !data.customers.some(function (c) {
        return (
          c.name.toLowerCase() === saleForm.customerName.trim().toLowerCase()
        );
      })
        ? {
            id: "CUST-" + Date.now(),
            name: saleForm.customerName.trim(),
            phone: saleForm.customerPhone || "-",
            note: "Pembeli " + selectedUnit.model + " (" + invNo + ")",
          }
        : null;

    setData(function (prev) {
      return Object.assign({}, prev, {
        sales: [newSale].concat(prev.sales),
        invoices: [newSale].concat(prev.invoices),
        warranties: [newSale].concat(prev.warranties || []),
        customers: newCustomer
          ? [newCustomer].concat(prev.customers || [])
          : prev.customers || [],
        units: prev.units.map(function (u) {
          if (u.id === selectedUnit.id) {
            return Object.assign({}, u, { status: "Terjual" });
          }
          return u;
        }),
      });
    });

    addLog("Penjualan " + invNo + " - " + selectedUnit.model);
    setSaleForm({
      unitId: "",
      customerName: "",
      customerPhone: "",
      price: "",
      paymentMethod: "Transfer",
      warrantyDays: "30",
    });
    showToast("Transaksi berhasil dicatat: " + invNo);
  }

  function handleToggleWarrantyClaim(id) {
    setData(function (prev) {
      const list = prev.warranties && prev.warranties.length > 0 ? prev.warranties : prev.invoices;
      const updated = list.map(function (w) {
        if (w.id === id) {
          const nextSt = w.warrantyStatus === "Diklaim" ? "Aktif" : "Diklaim";
          return Object.assign({}, w, { warrantyStatus: nextSt });
        }
        return w;
      });
      return Object.assign({}, prev, { warranties: updated });
    });
    showToast("Status garansi diperbarui.");
  }

  function handleAddSupplier(e) {
    e.preventDefault();
    if (!supplierForm.name) {
      showToast("Nama supplier wajib diisi.");
      return;
    }
    const item = {
      id: "SUP-" + Date.now(),
      name: supplierForm.name,
      phone: supplierForm.phone || "-",
      origin: supplierForm.origin || "-",
      note: supplierForm.note || "-",
    };
    setData(function (prev) {
      return Object.assign({}, prev, {
        suppliers: [item].concat(prev.suppliers || []),
      });
    });
    addLog("Tambah supplier: " + item.name);
    setSupplierForm({ name: "", phone: "", origin: "", note: "" });
    showToast("Supplier disimpan.");
  }

  function handleDeleteSupplier(id) {
    setData(function (prev) {
      return Object.assign({}, prev, {
        suppliers: (prev.suppliers || []).filter(function (s) {
          return s.id !== id;
        }),
      });
    });
    showToast("Supplier dihapus.");
  }

  function handleAddCustomer(e) {
    e.preventDefault();
    if (!customerForm.name) {
      showToast("Nama pelanggan wajib diisi.");
      return;
    }
    const item = {
      id: "CUST-" + Date.now(),
      name: customerForm.name,
      phone: customerForm.phone || "-",
      note: customerForm.note || "-",
    };
    setData(function (prev) {
      return Object.assign({}, prev, {
        customers: [item].concat(prev.customers || []),
      });
    });
    addLog("Tambah pelanggan: " + item.name);
    setCustomerForm({ name: "", phone: "", note: "" });
    showToast("Pelanggan disimpan.");
  }

  function handleDeleteCustomer(id) {
    setData(function (prev) {
      return Object.assign({}, prev, {
        customers: (prev.customers || []).filter(function (c) {
          return c.id !== id;
        }),
      });
    });
    showToast("Pelanggan dihapus.");
  }

  function handleAddFinance(e) {
    e.preventDefault();
    if (!financeForm.amount) {
      showToast("Nominal wajib diisi.");
      return;
    }
    const entry = {
      id: "FIN-" + Date.now(),
      date: getToday(),
      type: financeForm.type,
      category: financeForm.category,
      amount: Number(financeForm.amount) || 0,
      note: financeForm.note || "-",
    };
    setData(function (prev) {
      return Object.assign({}, prev, {
        finances: [entry].concat(prev.finances),
      });
    });
    addLog("Catat " + entry.type + ": " + formatRupiah(entry.amount));
    setFinanceForm({
      type: "Pemasukan",
      category: "Lainnya",
      amount: "",
      note: "",
    });
    showToast("Catatan keuangan disimpan.");
  }

  function handleChangePin(e) {
    e.preventDefault();
    if (!newPin || newPin.length < 4) {
      showToast("PIN minimal 4 angka.");
      return;
    }
    setData(function (prev) {
      return Object.assign({}, prev, { pin: newPin });
    });
    setNewPin("");
    addLog("PIN login diperbarui.");
    showToast("PIN berhasil diubah.");
  }

  function handleResetAllData() {
    localStorage.removeItem(STORAGE_KEY);
    setData(EMPTY_DATA);
    setOpnameCheckedIds([]);
    showToast("Semua data berhasil direset ke nol.");
  }

  function toggleOpnameItem(id) {
    setOpnameCheckedIds(function (prev) {
      if (prev.includes(id)) {
        return prev.filter(function (item) {
          return item !== id;
        });
      }
      return prev.concat(id);
    });
  }

  const availableUnits = useMemo(
    function () {
      return data.units.filter(function (u) {
        return u.status === "Tersedia";
      });
    },
    [data.units]
  );

  const soldUnits = useMemo(
    function () {
      return data.units.filter(function (u) {
        return u.status === "Terjual";
      });
    },
    [data.units]
  );

  const totalRevenue = useMemo(
    function () {
      return data.sales.reduce(function (sum, s) {
        return sum + (Number(s.price) || 0);
      }, 0);
    },
    [data.sales]
  );

  const totalProfit = useMemo(
    function () {
      return data.sales.reduce(function (sum, s) {
        return sum + (Number(s.profit) || 0);
      }, 0);
    },
    [data.sales]
  );

  const filteredUnits = useMemo(
    function () {
      const q = searchQuery.toLowerCase();
      if (!q) return data.units;
      return data.units.filter(function (u) {
        return (
          (u.model || "").toLowerCase().includes(q) ||
          (u.imei || "").toLowerCase().includes(q) ||
          (u.color || "").toLowerCase().includes(q)
        );
      });
    },
    [data.units, searchQuery]
  );

  const warrantyList =
    data.warranties && data.warranties.length > 0
      ? data.warranties
      : data.invoices;

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "stok", label: "Stok iPhone", icon: Smartphone },
    { id: "qc", label: "Checklist QC", icon: ClipboardCheck },
    { id: "kasir", label: "Kasir & Jual", icon: ShoppingCart },
    { id: "invoice", label: "Invoice", icon: FileText },
    { id: "garansi", label: "Garansi", icon: ShieldCheck },
    { id: "supplier", label: "Supplier", icon: Users },
    { id: "pelanggan", label: "Pelanggan", icon: UserCheck },
    { id: "keuangan", label: "Keuangan", icon: Wallet },
    { id: "laporan", label: "Laporan", icon: BarChart3 },
    { id: "opname", label: "Stock Opname", icon: Boxes },
    { id: "pengaturan", label: "Pengaturan & Log", icon: Settings },
  ];

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
          <div className="flex flex-col items-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center mb-3">
              <Smartphone className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Adhya Phone</h1>
            <p className="text-xs text-gray-500 mt-1">
              iPhone Business Management System
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                PIN Akses Admin
              </label>
              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={function (e) {
                  setPinInput(e.target.value);
                }}
                placeholder="Masukkan PIN"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black"
                autoFocus
              />
            </div>
            {loginError && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {loginError}
              </p>
            )}
            <button
              type="submit"
              className="w-full bg-black text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition"
            >
              Masuk ke Sistem
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#111111] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={function () {
            setSidebarOpen(false);
          }}
        />
      )}

      <aside
        className={
          "fixed md:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-200 " +
          (sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0")
        }
      >
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm leading-tight">Adhya Phone</div>
              <div className="text-[11px] text-gray-500">Admin Panel</div>
            </div>
          </div>
          <button
            className="md:hidden p-1 text-gray-500"
            onClick={function () {
              setSidebarOpen(false);
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menuItems.map(function (item) {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={function () {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition " +
                  (active
                    ? "bg-black text-white"
                    : "text-gray-700 hover:bg-gray-100")
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-gray-100">
          <button
            onClick={function () {
              setIsLoggedIn(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              className="md:hidden p-2 rounded-lg border border-gray-200"
              onClick={function () {
                setSidebarOpen(true);
              }}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={function (e) {
                  setSearchQuery(e.target.value);
                }}
                placeholder="Cari model atau IMEI..."
                className="w-full pl-9 pr-3 py-2 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          </div>
          <button
            onClick={function () {
              setActiveTab("kasir");
            }}
            className="bg-black text-white px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Transaksi Baru
          </button>
        </header>

        {toast && (
          <div className="fixed bottom-4 right-4 z-50 bg-black text-white px-4 py-2.5 rounded-xl shadow-lg text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-400" />
            {toast}
          </div>
        )}

        <main className="flex-1 p-4 md:p-6 max-w-6xl w-full mx-auto">
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">Ringkasan Bisnis</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Perhitungan otomatis real-time (data bersih)
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white p-4 rounded-2xl border border-gray-200">
                  <div className="text-xs text-gray-500">Unit Tersedia</div>
                  <div className="text-2xl font-bold mt-1">
                    {availableUnits.length} Unit
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-200">
                  <div className="text-xs text-gray-500">Unit Terjual</div>
                  <div className="text-2xl font-bold mt-1">
                    {soldUnits.length} Unit
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-200">
                  <div className="text-xs text-gray-500">Total Omzet</div>
                  <div className="text-lg font-bold mt-1">
                    {formatRupiah(totalRevenue)}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-200">
                  <div className="text-xs text-gray-500">Total Profit</div>
                  <div className="text-lg font-bold text-green-600 mt-1">
                    {formatRupiah(totalProfit)}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-sm">Transaksi Terbaru</h3>
                  <button
                    onClick={function () {
                      setActiveTab("stok");
                    }}
                    className="text-xs text-blue-600 font-medium"
                  >
                    + Tambah Unit
                  </button>
                </div>
                {data.sales.length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    Belum ada transaksi penjualan.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-gray-500 border-b">
                          <th className="pb-2">Invoice</th>
                          <th className="pb-2">Model</th>
                          <th className="pb-2">Pembeli</th>
                          <th className="pb-2 text-right">Harga</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.sales.slice(0, 5).map(function (s) {
                          return (
                            <tr key={s.id} className="border-b last:border-0">
                              <td className="py-2 font-medium">{s.invoiceNo}</td>
                              <td className="py-2">{s.model}</td>
                              <td className="py-2">{s.customerName}</td>
                              <td className="py-2 text-right font-semibold">
                                {formatRupiah(s.price)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "stok" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">Stok iPhone</h2>

              <form
                onSubmit={handleAddUnit}
                className="bg-white rounded-2xl border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-3 gap-3"
              >
                <input
                  type="text"
                  placeholder="Model (mis. iPhone 13 128GB)"
                  value={unitForm.model}
                  onChange={function (e) {
                    setUnitForm(
                      Object.assign({}, unitForm, { model: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  placeholder="IMEI"
                  value={unitForm.imei}
                  onChange={function (e) {
                    setUnitForm(
                      Object.assign({}, unitForm, { imei: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  placeholder="Warna"
                  value={unitForm.color}
                  onChange={function (e) {
                    setUnitForm(
                      Object.assign({}, unitForm, { color: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="number"
                  placeholder="Battery Health (%)"
                  value={unitForm.battery}
                  onChange={function (e) {
                    setUnitForm(
                      Object.assign({}, unitForm, { battery: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="number"
                  placeholder="Harga Beli (Modal)"
                  value={unitForm.buyPrice}
                  onChange={function (e) {
                    setUnitForm(
                      Object.assign({}, unitForm, { buyPrice: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="number"
                  placeholder="Harga Jual"
                  value={unitForm.sellPrice}
                  onChange={function (e) {
                    setUnitForm(
                      Object.assign({}, unitForm, { sellPrice: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <button
                  type="submit"
                  className="md:col-span-3 bg-black text-white py-2.5 rounded-xl text-sm font-semibold"
                >
                  Simpan Unit ke Stok
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-gray-200 p-4 overflow-x-auto">
                {filteredUnits.length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    Belum ada stok unit.
                  </p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 border-b">
                        <th className="pb-2">Model</th>
                        <th className="pb-2">IMEI</th>
                        <th className="pb-2">BH</th>
                        <th className="pb-2">Modal</th>
                        <th className="pb-2">Jual</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUnits.map(function (u) {
                        return (
                          <tr key={u.id} className="border-b last:border-0">
                            <td className="py-2 font-medium">{u.model}</td>
                            <td className="py-2 text-xs text-gray-500">{u.imei}</td>
                            <td className="py-2">{u.battery}%</td>
                            <td className="py-2">{formatRupiah(u.buyPrice)}</td>
                            <td className="py-2 font-semibold">
                              {formatRupiah(u.sellPrice)}
                            </td>
                            <td className="py-2">
                              <span
                                className={
                                  "px-2 py-0.5 rounded-full text-xs font-medium " +
                                  (u.status === "Tersedia"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-100 text-gray-600")
                                }
                              >
                                {u.status}
                              </span>
                            </td>
                            <td className="py-2 text-right">
                              <button
                                onClick={function () {
                                  handleDeleteUnit(u.id);
                                }}
                                className="text-red-500 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === "qc" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Checklist QC Unit</h2>
              <p className="text-xs text-gray-500">
                Cek LCD/True Tone, Face ID/Touch ID, kamera, sinyal/IMEI, speaker, dan Battery Health sebelum dijual.
              </p>
              <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2">
                {data.units.length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    Belum ada unit untuk di-QC.
                  </p>
                ) : (
                  data.units.map(function (u) {
                    return (
                      <div
                        key={u.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-gray-100"
                      >
                        <div>
                          <div className="font-medium text-sm">{u.model}</div>
                          <div className="text-xs text-gray-500">
                            IMEI: {u.imei} | BH: {u.battery}% | Warna:{" "}
                            {u.color || "-"}
                          </div>
                        </div>
                        <button
                          onClick={function () {
                            handleToggleQC(u.id);
                          }}
                          className={
                            "px-3 py-1.5 rounded-xl text-xs font-semibold " +
                            (u.qcPassed
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700")
                          }
                        >
                          {u.qcPassed ? "Lulus QC" : "Tandai Lulus"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTab === "kasir" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Kasir & Penjualan</h2>
              <form
                onSubmit={handleCreateSale}
                className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 max-w-xl"
              >
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    Pilih Unit Tersedia
                  </label>
                  <select
                    value={saleForm.unitId}
                    onChange={function (e) {
                      const uid = e.target.value;
                      const found = availableUnits.find(function (u) {
                        return u.id === uid;
                      });
                      setSaleForm(
                        Object.assign({}, saleForm, {
                          unitId: uid,
                          price: found ? String(found.sellPrice) : "",
                        })
                      );
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  >
                    <option value="">-- Pilih unit --</option>
                    {availableUnits.map(function (u) {
                      return (
                        <option key={u.id} value={u.id}>
                          {u.model} ({u.imei}) - {formatRupiah(u.sellPrice)}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Nama Pembeli"
                  value={saleForm.customerName}
                  onChange={function (e) {
                    setSaleForm(
                      Object.assign({}, saleForm, {
                        customerName: e.target.value,
                      })
                    );
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  placeholder="No. HP / WhatsApp Pembeli (mis. 0812...)"
                  value={saleForm.customerPhone}
                  onChange={function (e) {
                    setSaleForm(
                      Object.assign({}, saleForm, {
                        customerPhone: e.target.value,
                      })
                    );
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <select
                    value={saleForm.paymentMethod}
                    onChange={function (e) {
                      setSaleForm(
                        Object.assign({}, saleForm, {
                          paymentMethod: e.target.value,
                        })
                      );
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  >
                    <option value="Transfer">Transfer Bank</option>
                    <option value="QRIS">QRIS</option>
                    <option value="Cash">Tunai / Cash</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Garansi (hari)"
                    value={saleForm.warrantyDays}
                    onChange={function (e) {
                      setSaleForm(
                        Object.assign({}, saleForm, {
                          warrantyDays: e.target.value,
                        })
                      );
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
                <input
                  type="number"
                  placeholder="Harga Deal"
                  value={saleForm.price}
                  onChange={function (e) {
                    setSaleForm(
                      Object.assign({}, saleForm, { price: e.target.value })
                    );
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-black text-white py-2.5 rounded-xl text-sm font-semibold"
                >
                  Proses Transaksi & Buat Invoice
                </button>
              </form>
            </div>
          )}

          {activeTab === "invoice" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Daftar Invoice</h2>
              <div className="bg-white rounded-2xl border border-gray-200 p-4 overflow-x-auto">
                {data.invoices.length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    Belum ada invoice.
                  </p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 border-b">
                        <th className="pb-2">Invoice</th>
                        <th className="pb-2">Tanggal</th>
                        <th className="pb-2">Model</th>
                        <th className="pb-2">Pembeli</th>
                        <th className="pb-2">Garansi</th>
                        <th className="pb-2 text-right">Total</th>
                        <th className="pb-2 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.invoices.map(function (inv) {
                        return (
                          <tr key={inv.id} className="border-b last:border-0">
                            <td className="py-2 font-medium">{inv.invoiceNo}</td>
                            <td className="py-2">{inv.date}</td>
                            <td className="py-2">{inv.model}</td>
                            <td className="py-2">{inv.customerName}</td>
                            <td className="py-2">{inv.warrantyDays} Hari</td>
                            <td className="py-2 text-right font-semibold">
                              {formatRupiah(inv.price)}
                            </td>
                            <td className="py-2 text-right space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={function () {
                                  handlePrintInvoice(inv);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium"
                              >
                                Cetak
                              </button>
                              <button
                                type="button"
                                onClick={function () {
                                  handleSendWA(inv);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-green-600 text-white hover:bg-green-700 text-xs font-medium"
                              >
                                Kirim WA
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === "garansi" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Data Garansi</h2>
              <div className="bg-white rounded-2xl border border-gray-200 p-4 overflow-x-auto">
                {warrantyList.length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    Belum ada data garansi.
                  </p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 border-b">
                        <th className="pb-2">Invoice</th>
                        <th className="pb-2">Model & IMEI</th>
                        <th className="pb-2">Pembeli</th>
                        <th className="pb-2">Masa</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {warrantyList.map(function (w) {
                        const st = w.warrantyStatus || "Aktif";
                        return (
                          <tr key={w.id} className="border-b last:border-0">
                            <td className="py-2 font-medium">{w.invoiceNo}</td>
                            <td className="py-2">
                              <div>{w.model}</div>
                              <div className="text-xs text-gray-500">
                                {w.imei}
                              </div>
                            </td>
                            <td className="py-2">{w.customerName}</td>
                            <td className="py-2">{w.warrantyDays} Hari</td>
                            <td className="py-2">
                              <span
                                className={
                                  "px-2 py-0.5 rounded-full text-xs font-medium " +
                                  (st === "Aktif"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-amber-100 text-amber-700")
                                }
                              >
                                {st}
                              </span>
                            </td>
                            <td className="py-2 text-right">
                              <button
                                type="button"
                                onClick={function () {
                                  handleToggleWarrantyClaim(w.id);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium"
                              >
                                {st === "Aktif" ? "Tandai Klaim" : "Aktifkan"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === "supplier" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Supplier</h2>
              <form
                onSubmit={handleAddSupplier}
                className="bg-white rounded-2xl border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  placeholder="Nama Supplier / Toko"
                  value={supplierForm.name}
                  onChange={function (e) {
                    setSupplierForm(
                      Object.assign({}, supplierForm, { name: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  placeholder="No. WA / Kontak"
                  value={supplierForm.phone}
                  onChange={function (e) {
                    setSupplierForm(
                      Object.assign({}, supplierForm, { phone: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  placeholder="Asal / Kota"
                  value={supplierForm.origin}
                  onChange={function (e) {
                    setSupplierForm(
                      Object.assign({}, supplierForm, {
                        origin: e.target.value,
                      })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <button
                  type="submit"
                  className="bg-black text-white py-2 rounded-xl text-sm font-semibold"
                >
                  Tambah Supplier
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                {(data.suppliers || []).length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    Belum ada data supplier.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {(data.suppliers || []).map(function (s) {
                      return (
                        <div
                          key={s.id}
                          className="flex items-center justify-between border-b last:border-0 pb-2 text-sm"
                        >
                          <div>
                            <div className="font-medium">{s.name}</div>
                            <div className="text-xs text-gray-500">
                              {s.phone} | {s.origin}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={function () {
                              handleDeleteSupplier(s.id);
                            }}
                            className="text-red-500 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "pelanggan" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Pelanggan</h2>
              <form
                onSubmit={handleAddCustomer}
                className="bg-white rounded-2xl border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-3 gap-3"
              >
                <input
                  type="text"
                  placeholder="Nama Pelanggan"
                  value={customerForm.name}
                  onChange={function (e) {
                    setCustomerForm(
                      Object.assign({}, customerForm, { name: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  placeholder="No. WhatsApp"
                  value={customerForm.phone}
                  onChange={function (e) {
                    setCustomerForm(
                      Object.assign({}, customerForm, { phone: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <button
                  type="submit"
                  className="bg-black text-white py-2 rounded-xl text-sm font-semibold"
                >
                  Tambah Pelanggan
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                {(data.customers || []).length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    Belum ada data pelanggan.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {(data.customers || []).map(function (c) {
                      return (
                        <div
                          key={c.id}
                          className="flex items-center justify-between border-b last:border-0 pb-2 text-sm"
                        >
                          <div>
                            <div className="font-medium">{c.name}</div>
                            <div className="text-xs text-gray-500">
                              {c.phone} | {c.note}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={function () {
                              handleDeleteCustomer(c.id);
                            }}
                            className="text-red-500 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "keuangan" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Keuangan</h2>
              <form
                onSubmit={handleAddFinance}
                className="bg-white rounded-2xl border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
              >
                <select
                  value={financeForm.type}
                  onChange={function (e) {
                    setFinanceForm(
                      Object.assign({}, financeForm, { type: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                >
                  <option value="Pemasukan">Pemasukan</option>
                  <option value="Pengeluaran">Pengeluaran</option>
                </select>
                <input
                  type="number"
                  placeholder="Nominal"
                  value={financeForm.amount}
                  onChange={function (e) {
                    setFinanceForm(
                      Object.assign({}, financeForm, {
                        amount: e.target.value,
                      })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  placeholder="Keterangan"
                  value={financeForm.note}
                  onChange={function (e) {
                    setFinanceForm(
                      Object.assign({}, financeForm, { note: e.target.value })
                    );
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <button
                  type="submit"
                  className="bg-black text-white py-2 rounded-xl text-sm font-semibold"
                >
                  Catat
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                {data.finances.length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    Belum ada catatan keuangan.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {data.finances.map(function (f) {
                      return (
                        <div
                          key={f.id}
                          className="flex items-center justify-between border-b last:border-0 pb-2 text-sm"
                        >
                          <div>
                            <div className="font-medium">{f.note}</div>
                            <div className="text-xs text-gray-500">
                              {f.date} | {f.type}
                            </div>
                          </div>
                          <div
                            className={
                              "font-semibold " +
                              (f.type === "Pemasukan"
                                ? "text-green-600"
                                : "text-red-600")
                            }
                          >
                            {f.type === "Pemasukan" ? "+" : "-"}{" "}
                            {formatRupiah(f.amount)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "laporan" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Laporan Singkat</h2>
              <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Unit Terdaftar</span>
                  <span className="font-bold">{data.units.length} Unit</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Unit Tersedia</span>
                  <span className="font-bold">{availableUnits.length} Unit</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Penjualan</span>
                  <span className="font-bold">{data.sales.length} Transaksi</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Omzet</span>
                  <span className="font-bold">{formatRupiah(totalRevenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estimasi Laba Bersih</span>
                  <span className="font-bold text-green-600">
                    {formatRupiah(totalProfit)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "opname" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">Stock Opname</h2>
                  <p className="text-xs text-gray-500">
                    Cocokkan fisik unit tersedia di etalase/lemari: {opnameCheckedIds.length} /{" "}
                    {availableUnits.length} unit cocok
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2">
                {availableUnits.length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    Belum ada unit tersedia untuk di-opname.
                  </p>
                ) : (
                  availableUnits.map(function (u) {
                    const checked = opnameCheckedIds.includes(u.id);
                    return (
                      <div
                        key={u.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-gray-100"
                      >
                        <div>
                          <div className="font-medium text-sm">{u.model}</div>
                          <div className="text-xs text-gray-500">
                            IMEI: {u.imei}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={function () {
                            toggleOpnameItem(u.id);
                          }}
                          className={
                            "px-3 py-1.5 rounded-xl text-xs font-semibold " +
                            (checked
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700")
                          }
                        >
                          {checked ? "Cocok (Fisik Ada)" : "Cek Fisik"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTab === "pengaturan" && (
            <div className="space-y-6 max-w-xl">
              <h2 className="text-xl font-bold">Pengaturan & Log</h2>

              <form
                onSubmit={handleChangePin}
                className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3"
              >
                <div className="font-semibold text-sm">Ubah PIN Login</div>
                <input
                  type="password"
                  inputMode="numeric"
                  placeholder="PIN Baru (minimal 4 angka)"
                  value={newPin}
                  onChange={function (e) {
                    setNewPin(e.target.value);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <button
                  type="submit"
                  className="bg-black text-white px-4 py-2 rounded-xl text-sm font-semibold"
                >
                  Simpan PIN Baru
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3">
                <div className="font-semibold text-sm text-red-600">
                  Reset Semua Data
                </div>
                <p className="text-xs text-gray-500">
                  Menghapus seluruh stok, penjualan, invoice, garansi, supplier,
                  pelanggan, keuangan, dan log di browser ini.
                </p>
                <button
                  type="button"
                  onClick={handleResetAllData}
                  className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Hapus & Reset ke Nol
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2">
                <div className="font-semibold text-sm">Log Aktivitas</div>
                {(data.logs || []).length === 0 ? (
                  <p className="text-xs text-gray-400 py-4 text-center">
                    Belum ada log aktivitas.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-60 overflow-y-auto text-xs">
                    {(data.logs || []).map(function (l) {
                      return (
                        <div
                          key={l.id}
                          className="flex items-center justify-between border-b last:border-0 pb-1.5"
                        >
                          <span>{l.action}</span>
                          <span className="text-gray-400 shrink-0 ml-2">
                            {l.date}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
