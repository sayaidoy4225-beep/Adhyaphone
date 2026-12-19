import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Smartphone,
  ClipboardCheck,
  ShoppingCart,
  CalendarClock,
  FileText,
  ShieldCheck,
  RotateCcw,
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
  Camera,
  ArrowLeftRight,
} from "lucide-react";

const STORAGE_KEY = "adhya_phone_v3_full";
const DEFAULT_PIN = "4225";

const DEFAULT_WARRANTY_TERMS = [
  "Wajib menyertakan nomor Invoice resmi Adhya Phone dan segel garansi unit dalam kondisi utuh.",
  "Garansi mencakup kendala fungsi tertentu selama masa garansi aktif sejak tanggal pembelian.",
  "Tidak berlaku akibat human error: jatuh, terbentur, terkena air/cairan, LCD pecah/bergaris, bongkar/servis di luar toko, atau akun iCloud keluar/terkunci.",
  "Proses pengecekan unit dilakukan sesuai antrean teknisi/QC toko sebelum diputuskan perbaikan atau penggantian.",
];

const EMPTY_DATA = {
  units: [],
  sales: [],
  invoices: [],
  warranties: [],
  preorders: [],
  returns: [],
  suppliers: [],
  customers: [],
  finances: [],
  logs: [],
  pin: DEFAULT_PIN,
  storeName: "Adhya Phone",
  storeAddress: "Pasirjambu, Kab. Bandung, Jawa Barat",
  storePhone: "-",
  storeLogoUrl: "",
  warrantyTerms: DEFAULT_WARRANTY_TERMS,
};

function formatRupiah(num) {
  const n = Number(num) || 0;
  return "Rp " + n.toLocaleString("id-ID");
}

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function getWarrantyEndDate(startDate, days) {
  const base = startDate ? new Date(startDate) : new Date();
  if (isNaN(base.getTime())) return "-";
  base.setDate(base.getDate() + (Number(days) || 0));
  return base.toISOString().split("T")[0];
}

function compressImageFile(file, callback) {
  const reader = new FileReader();
  reader.onload = function (ev) {
    const img = new Image();
    img.onload = function () {
      const maxWidth = 480;
      let w = img.width;
      let h = img.height;
      if (w > maxWidth) {
        h = Math.round((h * maxWidth) / w);
        w = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.65);
      callback(dataUrl);
    };
    img.onerror = function () {
      callback("");
    };
    img.src = ev.target.result;
  };
  reader.onerror = function () {
    callback("");
  };
  reader.readAsDataURL(file);
}

function handlePrintInvoice(inv, storeInfo) {
  const terms =
    storeInfo.warrantyTerms && storeInfo.warrantyTerms.length > 0
      ? storeInfo.warrantyTerms
      : DEFAULT_WARRANTY_TERMS;

  const termsHtml = terms
    .map(function (t, i) {
      return "<div>" + (i + 1) + ". " + t + "</div>";
    })
    .join("");

  const logoHtml = storeInfo.storeLogoUrl
    ? "<img src='" +
      storeInfo.storeLogoUrl +
      "' alt='Logo' style='height:44px;width:44px;object-fit:cover;border-radius:10px;background:#fff' />"
    : "";

  const photoHtml = inv.buyerPhoto
    ? "<div style='margin-top:16px;display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e5e7eb;border-radius:12px;background:#fafafa'>" +
      "<img src='" +
      inv.buyerPhoto +
      "' alt='Foto Pembeli' style='width:84px;height:84px;object-fit:cover;border-radius:10px;border:1px solid #d1d5db' />" +
      "<div style='font-size:12px;color:#374151'><div style='font-weight:700;color:#111;margin-bottom:2px'>Bukti Foto Serah-Terima</div><div>Unit telah diperiksa dan diterima oleh <b>" +
      inv.customerName +
      "</b>.</div></div></div>"
    : "";

  const dpAmount = Number(inv.dpAmount) || 0;
  const dpRow =
    dpAmount > 0
      ? "<tr><td>Potongan DP Pre-Order</td><td style='font-size:12px;color:#6b7280'>DP Masuk</td><td class='num' style='color:#16a34a'>- " +
        formatRupiah(dpAmount) +
        "</td></tr>"
      : "";

  const tradeInRow = inv.tradeInModel
    ? "<tr><td>Tukar Tambah: " +
      inv.tradeInModel +
      "</td><td style='font-family:monospace;font-size:12px'>" +
      (inv.tradeInImei || "-") +
      "</td><td class='num' style='color:#16a34a'>- " +
      formatRupiah(inv.tradeInValue) +
      "</td></tr>"
    : "";

  const endDate = getWarrantyEndDate(inv.date, inv.warrantyDays);
  const finalPaid = inv.netPaid != null ? inv.netPaid : inv.price;

  const htmlContent =
    "<html><head><title>" +
    inv.invoiceNo +
    "</title><meta name='viewport' content='width=device-width, initial-scale=1.0' />" +
    "<style>" +
    "*{box-sizing:border-box}" +
    "body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;margin:0;padding:24px;background:#f4f4f6;color:#111111}" +
    ".sheet{max-width:680px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb}" +
    ".top{background:#111111;color:#ffffff;padding:22px 24px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}" +
    ".brand-wrap{display:flex;align-items:center;gap:12px}" +
    ".brand{font-size:20px;font-weight:700;letter-spacing:0.2px}" +
    ".sub{font-size:12px;color:#d1d5db;margin-top:3px}" +
    ".badge{display:inline-block;background:#16a34a;color:#ffffff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;margin-top:6px}" +
    ".body{padding:24px}" +
    ".meta{display:flex;justify-content:space-between;gap:16px;padding-bottom:16px;border-bottom:1px dashed #d1d5db;font-size:13px}" +
    ".label{font-size:11px;text-transform:uppercase;color:#6b7280;font-weight:600;margin-bottom:4px}" +
    "table{width:100%;border-collapse:collapse;margin-top:18px;font-size:13px}" +
    "th{text-align:left;font-size:11px;text-transform:uppercase;color:#6b7280;padding:10px 8px;border-bottom:2px solid #111111}" +
    "td{padding:11px 8px;border-bottom:1px solid #e5e7eb;vertical-align:top}" +
    ".num{text-align:right}" +
    ".total-box{margin-top:16px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:14px 16px;display:flex;justify-content:space-between;align-items:center}" +
    ".total-val{font-size:18px;font-weight:800;color:#111111}" +
    ".terms{margin-top:20px;padding-top:14px;border-top:1px solid #e5e7eb;font-size:11px;line-height:1.55;color:#4b5563}" +
    ".terms-title{font-weight:700;color:#111111;margin-bottom:4px}" +
    "@media print{body{background:#ffffff;padding:0}.sheet{border:none;border-radius:0;max-width:100%}}" +
    "</style></head><body>" +
    "<div class='sheet'>" +
    "<div class='top'>" +
    "<div class='brand-wrap'>" +
    logoHtml +
    "<div>" +
    "<div class='brand'>" +
    (storeInfo.storeName || "ADHYA PHONE") +
    "</div>" +
    "<div class='sub'>" +
    (storeInfo.storeAddress || "-") +
    "</div>" +
    "<div class='sub'>Telp/WA: " +
    (storeInfo.storePhone || "-") +
    "</div>" +
    "</div></div>" +
    "<div style='text-align:right'>" +
    "<div style='font-size:13px;font-weight:700'>" +
    inv.invoiceNo +
    "</div>" +
    "<div class='sub'>Tanggal: " +
    inv.date +
    "</div>" +
    "<span class='badge'>" +
    (inv.returnStatus ? inv.returnStatus.toUpperCase() : "LUNAS") +
    "</span>" +
    "</div></div>" +
    "<div class='body'>" +
    "<div class='meta'>" +
    "<div>" +
    "<div class='label'>Kepada Pembeli</div>" +
    "<div style='font-weight:700'>" +
    inv.customerName +
    "</div>" +
    "<div style='color:#4b5563'>" +
    inv.customerPhone +
    "</div></div>" +
    "<div style='text-align:right'>" +
    "<div class='label'>Pembayaran & Garansi</div>" +
    "<div style='font-weight:600'>Metode: " +
    (inv.paymentMethod || "-") +
    "</div>" +
    "<div style='color:#4b5563'>Garansi: " +
    inv.warrantyDays +
    " Hari (s/d " +
    endDate +
    ")</div></div></div>" +
    "<table><thead><tr><th>Unit / Keterangan</th><th>IMEI</th><th class='num'>Harga</th></tr></thead>" +
    "<tbody><tr>" +
    "<td><b>" +
    inv.model +
    "</b>" +
    (inv.storage || inv.color
      ? "<div style='font-size:11px;color:#6b7280'>" +
        (inv.storage || "") +
        (inv.color ? " - " + inv.color : "") +
        "</div>"
      : "") +
    "</td>" +
    "<td style='font-family:monospace;font-size:12px'>" +
    inv.imei +
    "</td>" +
    "<td class='num'><b>" +
    formatRupiah(inv.price) +
    "</b></td></tr>" +
    dpRow +
    tradeInRow +
    "</tbody></table>" +
    "<div class='total-box'>" +
    "<div style='font-size:13px;font-weight:600;color:#374151'>" +
    (dpAmount > 0 ? "Sisa Pelunasan Dibayar" : "Total Dibayar Pembeli") +
    "</div>" +
    "<div class='total-val'>" +
    formatRupiah(finalPaid) +
    "</div></div>" +
    photoHtml +
    "<div class='terms'>" +
    "<div class='terms-title'>Ketentuan Klaim Garansi</div>" +
    termsHtml +
    "</div></div></div>" +
    "<script>window.onload=function(){setTimeout(function(){window.print();},250);}</script>" +
    "</body></html>";

  const printWin = window.open("", "_blank");
  if (printWin) {
    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();
  }
}

function handleSendWA(inv, storeInfo) {
  const cleanPhone = String(inv.customerPhone || "").replace(/\D/g, "");
  const waPhone = cleanPhone.startsWith("0")
    ? "62" + cleanPhone.slice(1)
    : cleanPhone;

  const endDate = getWarrantyEndDate(inv.date, inv.warrantyDays);
  const net = inv.netPaid != null ? inv.netPaid : inv.price;
  const dpAmount = Number(inv.dpAmount) || 0;

  const dpLine =
    dpAmount > 0 ? "Potongan DP: -" + formatRupiah(dpAmount) + "%0A" : "";

  const message =
    "Halo " +
    inv.customerName +
    ", berikut detail Invoice dari *" +
    (storeInfo.storeName || "Adhya Phone") +
    "*:%0A" +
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
    "Harga Unit: " +
    formatRupiah(inv.price) +
    "%0A" +
    dpLine +
    (inv.tradeInValue
      ? "Tukar Tambah: -" + formatRupiah(inv.tradeInValue) + "%0A"
      : "") +
    "Total Bayar: *" +
    formatRupiah(net) +
    "*%0A" +
    "Garansi: " +
    inv.warrantyDays +
    " Hari (s/d " +
    endDate +
    ")%0A" +
    "Alamat Toko: " +
    (storeInfo.storeAddress || "-") +
    "%0A" +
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
    dpAmount: "",
    codExpense: "",
    paymentMethod: "Transfer",
    warrantyDays: "30",
    buyerPhoto: "",
    isTradeIn: false,
    tradeInModel: "",
    tradeInImei: "",
    tradeInBattery: "85",
    tradeInValue: "",
    fromPoId: "",
  });

  const [returnForm, setReturnForm] = useState({
    invoiceId: "",
    returnType: "refund",
    replacementUnitId: "",
    priceDiff: "",
    reason: "",
  });

  const [poForm, setPoForm] = useState({
    customerName: "",
    customerPhone: "",
    model: "",
    storage: "128GB",
    targetPrice: "",
    dpAmount: "",
    paymentMethod: "Transfer",
    note: "",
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

  const [storeForm, setStoreForm] = useState({
    storeAddress: data.storeAddress || "",
    storePhone: data.storePhone || "",
    storeLogoUrl: data.storeLogoUrl || "",
  });

  const [newTermInput, setNewTermInput] = useState("");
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
    }, 2600);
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
            return Object.assign({}, u, { qcPassed: !u.qcPassed });
          }
          return u;
        }),
      });
    });
    addLog("Update status QC unit " + id);
  }

  function handleBuyerPhotoChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    compressImageFile(file, function (dataUrl) {
      if (dataUrl) {
        setSaleForm(function (prev) {
          return Object.assign({}, prev, { buyerPhoto: dataUrl });
        });
        showToast("Foto pembeli siap dilampirkan.");
      } else {
        showToast("Gagal memproses foto.");
      }
    });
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
    if (!saleForm.buyerPhoto) {
      showToast("Wajib lampirkan foto pembeli sebelum proses invoice!");
      return;
    }

    const salePrice = Number(saleForm.price) || selectedUnit.sellPrice || 0;
    const dpVal = Number(saleForm.dpAmount) || 0;
    const codVal = Number(saleForm.codExpense) || 0;
    const tradeVal = saleForm.isTradeIn
      ? Number(saleForm.tradeInValue) || 0
      : 0;
    const netPaid = Math.max(0, salePrice - dpVal - tradeVal);
    const profit = salePrice - (Number(selectedUnit.buyPrice) || 0);
    const invNo = "INV-" + String(Date.now()).slice(-6);
    const days = Number(saleForm.warrantyDays) || 0;

    const newSale = {
      id: "SALE-" + Date.now(),
      invoiceNo: invNo,
      date: getToday(),
      unitId: selectedUnit.id,
      model: selectedUnit.model,
      storage: selectedUnit.storage || "",
      color: selectedUnit.color || "",
      imei: selectedUnit.imei,
      customerName: saleForm.customerName || "Umum",
      customerPhone: saleForm.customerPhone || "-",
      buyPrice: selectedUnit.buyPrice,
      price: salePrice,
      dpAmount: dpVal,
      codExpense: codVal,
      netPaid: netPaid,
      profit: profit,
      paymentMethod: saleForm.paymentMethod || "Transfer",
      warrantyDays: days,
      warrantyStatus: "Aktif",
      buyerPhoto: saleForm.buyerPhoto,
      tradeInModel: saleForm.isTradeIn ? saleForm.tradeInModel : "",
      tradeInImei: saleForm.isTradeIn ? saleForm.tradeInImei : "",
      tradeInValue: tradeVal,
    };

    const codFinEntry =
      codVal > 0
        ? {
            id: "FIN-COD-" + Date.now(),
            date: getToday(),
            type: "Pengeluaran",
            category: "Operasional COD",
            amount: codVal,
            note:
              "Biaya COD " +
              selectedUnit.model +
              " (" +
              (saleForm.customerName || "Umum") +
              " - " +
              invNo +
              ")",
          }
        : null;

    const tradeInUnit =
      saleForm.isTradeIn && saleForm.tradeInModel
        ? {
            id: "UNIT-TI-" + Date.now(),
            model: saleForm.tradeInModel,
            storage: "-",
            color: "Trade-In",
            imei: saleForm.tradeInImei || "TI-" + Date.now(),
            battery: saleForm.tradeInBattery || "85",
            buyPrice: tradeVal,
            sellPrice: tradeVal + 300000,
            condition: "Ex Trade-In",
            status: "Tersedia",
            qcPassed: false,
            createdAt: getToday(),
          }
        : null;

    const newCustomer =
      saleForm.customerName &&
      !(data.customers || []).some(function (c) {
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
      let nextUnits = prev.units.map(function (u) {
        if (u.id === selectedUnit.id) {
          return Object.assign({}, u, { status: "Terjual" });
        }
        return u;
      });
      if (tradeInUnit) {
        nextUnits = [tradeInUnit].concat(nextUnits);
      }

      const nextPreorders = saleForm.fromPoId
        ? (prev.preorders || []).map(function (p) {
            if (p.id === saleForm.fromPoId) {
              return Object.assign({}, p, { status: "Selesai" });
            }
            return p;
          })
        : prev.preorders || [];

      return Object.assign({}, prev, {
        sales: [newSale].concat(prev.sales),
        invoices: [newSale].concat(prev.invoices),
        warranties: [newSale].concat(prev.warranties || []),
        finances: codFinEntry
          ? [codFinEntry].concat(prev.finances || [])
          : prev.finances || [],
        preorders: nextPreorders,
        customers: newCustomer
          ? [newCustomer].concat(prev.customers || [])
          : prev.customers || [],
        units: nextUnits,
      });
    });

    addLog(
      "Penjualan " +
        invNo +
        " - " +
        selectedUnit.model +
        (codVal > 0 ? " (Biaya COD: " + formatRupiah(codVal) + ")" : "")
    );
    setSaleForm({
      unitId: "",
      customerName: "",
      customerPhone: "",
      price: "",
      dpAmount: "",
      codExpense: "",
      paymentMethod: "Transfer",
      warrantyDays: "30",
      buyerPhoto: "",
      isTradeIn: false,
      tradeInModel: "",
      tradeInImei: "",
      tradeInBattery: "85",
      tradeInValue: "",
      fromPoId: "",
    });
    showToast(
      "Transaksi tercatat: " +
        invNo +
        (codVal > 0 ? " & biaya COD masuk Keuangan" : "")
    );
  }

  function handleProcessReturn(e) {
    e.preventDefault();
    const targetInv = data.invoices.find(function (inv) {
      return inv.id === returnForm.invoiceId;
    });
    if (!targetInv) {
      showToast("Pilih invoice transaksi yang diretur.");
      return;
    }

    const reasonText = returnForm.reason.trim() || "Barang cacat / kendala unit";
    const paidAmount =
      targetInv.netPaid != null
        ? Number(targetInv.netPaid)
        : Number(targetInv.price) || 0;

    if (returnForm.returnType === "refund") {
      const finEntry = {
        id: "FIN-RET-" + Date.now(),
        date: getToday(),
        type: "Pengeluaran",
        category: "Retur Refund",
        amount: paidAmount,
        note:
          "Refund 100% " +
          targetInv.invoiceNo +
          " (" +
          targetInv.model +
          " - " +
          targetInv.customerName +
          ")",
      };

      const returnRecord = {
        id: "RET-" + Date.now(),
        date: getToday(),
        invoiceNo: targetInv.invoiceNo,
        customerName: targetInv.customerName,
        oldModel: targetInv.model,
        oldImei: targetInv.imei,
        type: "Refund 100%",
        replacementModel: "-",
        amountImpact: -paidAmount,
        reason: reasonText,
      };

      setData(function (prev) {
        const nextUnits = prev.units.map(function (u) {
          if (u.id === targetInv.unitId || u.imei === targetInv.imei) {
            return Object.assign({}, u, { status: "Retur" });
          }
          return u;
        });

        const nextInvoices = prev.invoices.map(function (inv) {
          if (inv.id === targetInv.id) {
            return Object.assign({}, inv, {
              returnStatus: "Refund 100%",
              warrantyStatus: "Diretur (Refund)",
            });
          }
          return inv;
        });

        const nextSales = prev.sales.map(function (s) {
          if (s.id === targetInv.id) {
            return Object.assign({}, s, {
              returnStatus: "Refund 100%",
              warrantyStatus: "Diretur (Refund)",
            });
          }
          return s;
        });

        const nextWarranties = (prev.warranties || []).map(function (w) {
          if (w.id === targetInv.id) {
            return Object.assign({}, w, { warrantyStatus: "Diretur (Refund)" });
          }
          return w;
        });

        return Object.assign({}, prev, {
          units: nextUnits,
          invoices: nextInvoices,
          sales: nextSales,
          warranties: nextWarranties,
          finances: [finEntry].concat(prev.finances || []),
          returns: [returnRecord].concat(prev.returns || []),
        });
      });

      addLog(
        "Retur Refund 100% " +
          targetInv.invoiceNo +
          " (" +
          formatRupiah(paidAmount) +
          ")"
      );
      setReturnForm({
        invoiceId: "",
        returnType: "refund",
        replacementUnitId: "",
        priceDiff: "",
        reason: "",
      });
      showToast(
        "Retur Refund 100% tercatat; omzet, profit & kas diperbarui."
      );
      return;
    }

    const replacementUnit = data.units.find(function (u) {
      return u.id === returnForm.replacementUnitId && u.status === "Tersedia";
    });
    if (!replacementUnit) {
      showToast("Pilih unit pengganti yang berstatus Tersedia.");
      return;
    }

    const diffVal = Number(returnForm.priceDiff) || 0;
    const diffFinEntry =
      diffVal !== 0
        ? {
            id: "FIN-TUKAR-" + Date.now(),
            date: getToday(),
            type: diffVal > 0 ? "Pemasukan" : "Pengeluaran",
            category: "Selisih Tukar Unit",
            amount: Math.abs(diffVal),
            note:
              (diffVal > 0
                ? "Tambah bayar tukar unit "
                : "Kembalian selisih tukar unit ") +
              targetInv.invoiceNo +
              " (" +
              replacementUnit.model +
              ")",
          }
        : null;

    const returnRecord = {
      id: "RET-" + Date.now(),
      date: getToday(),
      invoiceNo: targetInv.invoiceNo,
      customerName: targetInv.customerName,
      oldModel: targetInv.model,
      oldImei: targetInv.imei,
      type: "Tukar Unit",
      replacementModel: replacementUnit.model + " (" + replacementUnit.imei + ")",
      amountImpact: diffVal,
      reason: reasonText,
    };

    setData(function (prev) {
      const nextUnits = prev.units.map(function (u) {
        if (u.id === targetInv.unitId || u.imei === targetInv.imei) {
          return Object.assign({}, u, { status: "Retur" });
        }
        if (u.id === replacementUnit.id) {
          return Object.assign({}, u, { status: "Terjual" });
        }
        return u;
      });

      const nextInvoices = prev.invoices.map(function (inv) {
        if (inv.id === targetInv.id) {
          return Object.assign({}, inv, {
            unitId: replacementUnit.id,
            model: replacementUnit.model,
            storage: replacementUnit.storage || inv.storage,
            color: replacementUnit.color || inv.color,
            imei: replacementUnit.imei,
            returnStatus: "Tukar Unit",
            warrantyStatus: "Tukar Unit",
          });
        }
        return inv;
      });

      const nextSales = prev.sales.map(function (s) {
        if (s.id === targetInv.id) {
          return Object.assign({}, s, {
            unitId: replacementUnit.id,
            model: replacementUnit.model,
            storage: replacementUnit.storage || s.storage,
            color: replacementUnit.color || s.color,
            imei: replacementUnit.imei,
            returnStatus: "Tukar Unit",
            warrantyStatus: "Tukar Unit",
          });
        }
        return s;
      });

      const nextWarranties = (prev.warranties || []).map(function (w) {
        if (w.id === targetInv.id) {
          return Object.assign({}, w, {
            model: replacementUnit.model,
            imei: replacementUnit.imei,
            warrantyStatus: "Tukar Unit",
          });
        }
        return w;
      });

      return Object.assign({}, prev, {
        units: nextUnits,
        invoices: nextInvoices,
        sales: nextSales,
        warranties: nextWarranties,
        finances: diffFinEntry
          ? [diffFinEntry].concat(prev.finances || [])
          : prev.finances || [],
        returns: [returnRecord].concat(prev.returns || []),
      });
    });

    addLog(
      "Retur Tukar Unit " +
        targetInv.invoiceNo +
        " -> " +
        replacementUnit.model +
        " (" +
        replacementUnit.imei +
        ")"
    );
    setReturnForm({
      invoiceId: "",
      returnType: "refund",
      replacementUnitId: "",
      priceDiff: "",
      reason: "",
    });
    showToast("Retur Tukar Unit berhasil diproses.");
  }

  function handleAddPreorder(e) {
    e.preventDefault();
    if (!poForm.customerName || !poForm.model) {
      showToast("Nama pembeli dan model wajib diisi.");
      return;
    }
    const target = Number(poForm.targetPrice) || 0;
    const dp = Number(poForm.dpAmount) || 0;
    const item = {
      id: "PO-" + Date.now(),
      date: getToday(),
      customerName: poForm.customerName,
      customerPhone: poForm.customerPhone || "-",
      model: poForm.model,
      storage: poForm.storage || "128GB",
      targetPrice: target,
      dpAmount: dp,
      remaining: Math.max(0, target - dp),
      paymentMethod: poForm.paymentMethod || "Transfer",
      note: poForm.note || "",
      status: "Menunggu Barang",
    };

    const finEntry =
      dp > 0
        ? {
            id: "FIN-PO-" + Date.now(),
            date: getToday(),
            type: "Pemasukan",
            category: "DP PO",
            amount: dp,
            note: "DP PO " + item.model + " - " + item.customerName,
          }
        : null;

    setData(function (prev) {
      return Object.assign({}, prev, {
        preorders: [item].concat(prev.preorders || []),
        finances: finEntry
          ? [finEntry].concat(prev.finances || [])
          : prev.finances || [],
      });
    });
    addLog("PO baru: " + item.model + " (" + item.customerName + ")");
    setPoForm({
      customerName: "",
      customerPhone: "",
      model: "",
      storage: "128GB",
      targetPrice: "",
      dpAmount: "",
      paymentMethod: "Transfer",
      note: "",
    });
    showToast("Pre-Order berhasil disimpan.");
  }

  function handleUpdatePoStatus(id, nextStatus) {
    setData(function (prev) {
      return Object.assign({}, prev, {
        preorders: (prev.preorders || []).map(function (p) {
          if (p.id === id) {
            return Object.assign({}, p, { status: nextStatus });
          }
          return p;
        }),
      });
    });
    showToast("Status PO diperbarui: " + nextStatus);
  }

  function handleSendPoToKasir(po) {
    setSaleForm(function (prev) {
      return Object.assign({}, prev, {
        customerName: po.customerName,
        customerPhone: po.customerPhone,
        price: String(po.targetPrice || ""),
        dpAmount: String(po.dpAmount || ""),
        paymentMethod: po.paymentMethod || "Transfer",
        fromPoId: po.id,
      });
    });
    setActiveTab("kasir");
    showToast(
      "Data PO ditarik ke Kasir (Harga Unit & DP terisi). Pilih unit & lampirkan foto pembeli."
    );
  }

  function handleToggleWarrantyClaim(id) {
    setData(function (prev) {
      const list =
        prev.warranties && prev.warranties.length > 0
          ? prev.warranties
          : prev.invoices;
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

  function handleSaveStoreProfile(e) {
    e.preventDefault();
    setData(function (prev) {
      return Object.assign({}, prev, {
        storeAddress: storeForm.storeAddress,
        storePhone: storeForm.storePhone,
        storeLogoUrl: storeForm.storeLogoUrl,
      });
    });
    addLog("Profil alamat & kontak toko diperbarui.");
    showToast("Profil toko berhasil disimpan.");
  }

  function handleAddWarrantyTerm(e) {
    e.preventDefault();
    if (!newTermInput.trim()) return;
    setData(function (prev) {
      const current = prev.warrantyTerms || DEFAULT_WARRANTY_TERMS;
      return Object.assign({}, prev, {
        warrantyTerms: current.concat(newTermInput.trim()),
      });
    });
    setNewTermInput("");
    showToast("Poin ketentuan garansi ditambahkan.");
  }

  function handleDeleteWarrantyTerm(idx) {
    setData(function (prev) {
      const current = prev.warrantyTerms || DEFAULT_WARRANTY_TERMS;
      return Object.assign({}, prev, {
        warrantyTerms: current.filter(function (_, i) {
          return i !== idx;
        }),
      });
    });
    showToast("Poin ketentuan dihapus.");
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

  const totalRevenue = useMemo(
    function () {
      const gross = data.sales.reduce(function (sum, s) {
        return sum + (Number(s.price) || 0);
      }, 0);
      const refunded = data.sales.reduce(function (sum, s) {
        if (s.returnStatus === "Refund 100%") {
          return sum + (Number(s.price) || 0);
        }
        return sum;
      }, 0);
      return Math.max(0, gross - refunded);
    },
    [data.sales]
  );

  const totalProfit = useMemo(
    function () {
      const grossProfit = data.sales.reduce(function (sum, s) {
        return sum + (Number(s.profit) || 0);
      }, 0);
      const refundedProfit = data.sales.reduce(function (sum, s) {
        if (s.returnStatus === "Refund 100%") {
          return sum + (Number(s.profit) || 0);
        }
        return sum;
      }, 0);
      return Math.max(0, grossProfit - refundedProfit);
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

  const currentTerms =
    data.warrantyTerms && data.warrantyTerms.length > 0
      ? data.warrantyTerms
      : DEFAULT_WARRANTY_TERMS;

  const storeInfo = {
    storeName: data.storeName || "Adhya Phone",
    storeAddress: data.storeAddress || "-",
    storePhone: data.storePhone || "-",
    storeLogoUrl: data.storeLogoUrl || "",
    warrantyTerms: currentTerms,
  };

  const estimatedNetPay = Math.max(
    0,
    (Number(saleForm.price) || 0) -
      (Number(saleForm.dpAmount) || 0) -
      (saleForm.isTradeIn ? Number(saleForm.tradeInValue) || 0 : 0)
  );

  const selectedReturnInvoice = useMemo(
    function () {
      return data.invoices.find(function (inv) {
        return inv.id === returnForm.invoiceId;
      });
    },
    [data.invoices, returnForm.invoiceId]
  );

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "stok", label: "Stok iPhone", icon: Smartphone },
    { id: "qc", label: "Checklist QC", icon: ClipboardCheck },
    { id: "po", label: "PO & DP", icon: CalendarClock },
    { id: "kasir", label: "Kasir & Jual", icon: ShoppingCart },
    { id: "invoice", label: "Invoice", icon: FileText },
    { id: "garansi", label: "Garansi", icon: ShieldCheck },
    { id: "retur", label: "Retur", icon: RotateCcw },
    { id: "supplier", label: "Supplier", icon: Users },
    { id: "pelanggan", label: "Pelanggan", icon: UserCheck },
    { id: "keuangan", label: "Keuangan", icon: Wallet },
    { id: "laporan", label: "Laporan", icon: BarChart3 },
    { id: "opname", label: "Stock Opname", icon: Boxes },
    { id: "pengaturan", label: "Pengaturan & Log", icon: Settings },
  ];

  const tabAnimStyle =
    "@keyframes adhyaTabIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}.adhya-tab-enter{animation:adhyaTabIn 0.18s ease-out both}";

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center p-4">
        <style>{tabAnimStyle}</style>
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg border border-gray-200 p-6 adhya-tab-enter">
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
      <style>{tabAnimStyle}</style>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden transition-opacity"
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
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 " +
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
            className="bg-black text-white px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Transaksi Baru
          </button>
        </header>

        {toast && (
          <div className="fixed bottom-4 right-4 z-50 bg-black text-white px-4 py-2.5 rounded-xl shadow-lg text-sm flex items-center gap-2 adhya-tab-enter">
            <CheckCircle2 className="w-4 h-4 text-green-400" />
            {toast}
          </div>
        )}

        <main className="flex-1 p-4 md:p-6 max-w-6xl w-full mx-auto">
          <div key={activeTab} className="adhya-tab-enter">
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
                    <div className="text-xs text-gray-500">PO Aktif</div>
                    <div className="text-2xl font-bold mt-1">
                      {(data.preorders || []).filter(function (p) {
                        return p.status !== "Selesai" && p.status !== "Batal";
                      }).length}{" "}
                      PO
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
                                <td className="py-2 font-medium">
                                  {s.invoiceNo}
                                </td>
                                <td className="py-2">{s.model}</td>
                                <td className="py-2">{s.customerName}</td>
                                <td className="py-2 text-right font-semibold">
                                  {formatRupiah(
                                    s.netPaid != null ? s.netPaid : s.price
                                  )}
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
                    placeholder="Model (mis. iPhone 13)"
                    value={unitForm.model}
                    onChange={function (e) {
                      setUnitForm(
                        Object.assign({}, unitForm, { model: e.target.value })
                      );
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <select
                    value={unitForm.storage}
                    onChange={function (e) {
                      setUnitForm(
                        Object.assign({}, unitForm, { storage: e.target.value })
                      );
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  >
                    <option value="64GB">64GB</option>
                    <option value="128GB">128GB</option>
                    <option value="256GB">256GB</option>
                    <option value="512GB">512GB</option>
                    <option value="1TB">1TB</option>
                  </select>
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
                    type="text"
                    placeholder="Kondisi (mis. Mulus 98%)"
                    value={unitForm.condition}
                    onChange={function (e) {
                      setUnitForm(
                        Object.assign({}, unitForm, {
                          condition: e.target.value,
                        })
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
                        Object.assign({}, unitForm, {
                          buyPrice: e.target.value,
                        })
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
                        Object.assign({}, unitForm, {
                          sellPrice: e.target.value,
                        })
                      );
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <button
                    type="submit"
                    className="bg-black text-white py-2.5 rounded-xl text-sm font-semibold"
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
                              <td className="py-2 font-medium">
                                <div>{u.model}</div>
                                <div className="text-[11px] text-gray-500">
                                  {u.storage} | {u.color || "-"} |{" "}
                                  {u.condition || "-"}
                                </div>
                              </td>
                              <td className="py-2 text-xs text-gray-500">
                                {u.imei}
                              </td>
                              <td className="py-2">{u.battery}%</td>
                              <td className="py-2">
                                {formatRupiah(u.buyPrice)}
                              </td>
                              <td className="py-2 font-semibold">
                                {formatRupiah(u.sellPrice)}
                              </td>
                              <td className="py-2">
                                <span
                                  className={
                                    "px-2 py-0.5 rounded-full text-xs font-medium " +
                                    (u.status === "Tersedia"
                                      ? "bg-green-100 text-green-700"
                                      : u.status === "Retur"
                                      ? "bg-amber-100 text-amber-700"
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
                  Menampilkan unit yang masih Tersedia saja. Cek LCD/True Tone,
                  Face ID/Touch ID, kamera, sinyal/IMEI, speaker, tombol, dan
                  Battery Health sebelum dijual.
                </p>
                <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2">
                  {availableUnits.length === 0 ? (
                    <p className="text-sm text-gray-400 py-6 text-center">
                      Belum ada unit tersedia untuk di-QC.
                    </p>
                  ) : (
                    availableUnits.map(function (u) {
                      return (
                        <div
                          key={u.id}
                          className="flex items-center justify-between p-3 rounded-xl border border-gray-100"
                        >
                          <div>
                            <div className="font-medium text-sm">
                              {u.model} ({u.storage})
                            </div>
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

            {activeTab === "po" && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold">Pre-Order (PO) & DP</h2>

                <form
                  onSubmit={handleAddPreorder}
                  className="bg-white rounded-2xl border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-3 gap-3"
                >
                  <input
                    type="text"
                    placeholder="Nama Pembeli"
                    value={poForm.customerName}
                    onChange={function (e) {
                      setPoForm(
                        Object.assign({}, poForm, {
                          customerName: e.target.value,
                        })
                      );
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    placeholder="No. WA Pembeli"
                    value={poForm.customerPhone}
                    onChange={function (e) {
                      setPoForm(
                        Object.assign({}, poForm, {
                          customerPhone: e.target.value,
                        })
                      );
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Model iPhone Pesanan"
                    value={poForm.model}
                    onChange={function (e) {
                      setPoForm(
                        Object.assign({}, poForm, { model: e.target.value })
                      );
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Estimasi Harga Total"
                    value={poForm.targetPrice}
                    onChange={function (e) {
                      setPoForm(
                        Object.assign({}, poForm, {
                          targetPrice: e.target.value,
                        })
                      );
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Nominal DP Masuk"
                    value={poForm.dpAmount}
                    onChange={function (e) {
                      setPoForm(
                        Object.assign({}, poForm, { dpAmount: e.target.value })
                      );
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <button
                    type="submit"
                    className="bg-black text-white py-2 rounded-xl text-sm font-semibold"
                  >
                    Simpan PO & DP
                  </button>
                </form>

                <div className="bg-white rounded-2xl border border-gray-200 p-4 overflow-x-auto">
                  {(data.preorders || []).length === 0 ? (
                    <p className="text-sm text-gray-400 py-6 text-center">
                      Belum ada pesanan Pre-Order.
                    </p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-gray-500 border-b">
                          <th className="pb-2">Pembeli</th>
                          <th className="pb-2">Unit Pesanan</th>
                          <th className="pb-2">DP</th>
                          <th className="pb-2">Sisa</th>
                          <th className="pb-2">Status</th>
                          <th className="pb-2 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(data.preorders || []).map(function (p) {
                          return (
                            <tr key={p.id} className="border-b last:border-0">
                              <td className="py-2">
                                <div className="font-medium">
                                  {p.customerName}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {p.customerPhone}
                                </div>
                              </td>
                              <td className="py-2">{p.model}</td>
                              <td className="py-2 text-green-600 font-medium">
                                {formatRupiah(p.dpAmount)}
                              </td>
                              <td className="py-2 font-semibold">
                                {formatRupiah(p.remaining)}
                              </td>
                              <td className="py-2">
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                                  {p.status}
                                </span>
                              </td>
                              <td className="py-2 text-right space-x-1.5 whitespace-nowrap">
                                {p.status !== "Selesai" &&
                                  p.status !== "Batal" && (
                                    <button
                                      type="button"
                                      onClick={function () {
                                        handleSendPoToKasir(p);
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-black text-white text-xs font-medium"
                                    >
                                      Ke Kasir
                                    </button>
                                  )}
                                {p.status === "Menunggu Barang" && (
                                  <button
                                    type="button"
                                    onClick={function () {
                                      handleUpdatePoStatus(p.id, "Unit Ready");
                                    }}
                                    className="px-2 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs"
                                  >
                                    Ready
                                  </button>
                                )}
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
                            price:
                              found && !saleForm.fromPoId
                                ? String(found.sellPrice)
                                : saleForm.price,
                          })
                        );
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                    >
                      <option value="">-- Pilih unit --</option>
                      {availableUnits.map(function (u) {
                        return (
                          <option key={u.id} value={u.id}>
                            {u.model} ({u.storage}) - {u.imei} -{" "}
                            {formatRupiah(u.sellPrice)}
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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        Harga Unit
                      </label>
                      <input
                        type="number"
                        placeholder="Harga Unit"
                        value={saleForm.price}
                        onChange={function (e) {
                          setSaleForm(
                            Object.assign({}, saleForm, {
                              price: e.target.value,
                            })
                          );
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        Potongan DP (jika ada)
                      </label>
                      <input
                        type="number"
                        placeholder="0"
                        value={saleForm.dpAmount}
                        onChange={function (e) {
                          setSaleForm(
                            Object.assign({}, saleForm, {
                              dpAmount: e.target.value,
                            })
                          );
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Biaya Operasional COD (bensin, parkir, jalan - opsional)
                    </label>
                    <input
                      type="number"
                      placeholder="0 (otomatis masuk Pengeluaran di Keuangan)"
                      value={saleForm.codExpense}
                      onChange={function (e) {
                        setSaleForm(
                          Object.assign({}, saleForm, {
                            codExpense: e.target.value,
                          })
                        );
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
                    <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saleForm.isTradeIn}
                        onChange={function (e) {
                          setSaleForm(
                            Object.assign({}, saleForm, {
                              isTradeIn: e.target.checked,
                            })
                          );
                        }}
                      />
                      <ArrowLeftRight className="w-4 h-4" />
                      Tukar Tambah (Trade-In)
                    </label>
                    {saleForm.isTradeIn && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Model HP Lama"
                          value={saleForm.tradeInModel}
                          onChange={function (e) {
                            setSaleForm(
                              Object.assign({}, saleForm, {
                                tradeInModel: e.target.value,
                              })
                            );
                          }}
                          className="px-3 py-2 border border-gray-300 rounded-xl text-xs bg-white"
                        />
                        <input
                          type="text"
                          placeholder="IMEI HP Lama"
                          value={saleForm.tradeInImei}
                          onChange={function (e) {
                            setSaleForm(
                              Object.assign({}, saleForm, {
                                tradeInImei: e.target.value,
                              })
                            );
                          }}
                          className="px-3 py-2 border border-gray-300 rounded-xl text-xs bg-white"
                        />
                        <input
                          type="number"
                          placeholder="BH HP Lama (%)"
                          value={saleForm.tradeInBattery}
                          onChange={function (e) {
                            setSaleForm(
                              Object.assign({}, saleForm, {
                                tradeInBattery: e.target.value,
                              })
                            );
                          }}
                          className="px-3 py-2 border border-gray-300 rounded-xl text-xs bg-white"
                        />
                        <input
                          type="number"
                          placeholder="Nilai Taksiran (Potongan)"
                          value={saleForm.tradeInValue}
                          onChange={function (e) {
                            setSaleForm(
                              Object.assign({}, saleForm, {
                                tradeInValue: e.target.value,
                              })
                            );
                          }}
                          className="px-3 py-2 border border-gray-300 rounded-xl text-xs bg-white"
                        />
                      </div>
                    )}
                  </div>

                  <div className="p-3 rounded-xl border border-dashed border-gray-300 bg-gray-50 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                      <Camera className="w-4 h-4" />
                      Foto Pembeli (Wajib sebelum invoice diproses)
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBuyerPhotoChange}
                      className="w-full text-xs"
                    />
                    {saleForm.buyerPhoto && (
                      <img
                        src={saleForm.buyerPhoto}
                        alt="Preview Pembeli"
                        className="w-24 h-24 object-cover rounded-xl border border-gray-300"
                      />
                    )}
                  </div>

                  <div className="flex justify-between items-center text-sm bg-gray-100 px-3 py-2 rounded-xl">
                    <span className="text-gray-600">Total Dibayar Pembeli</span>
                    <span className="font-bold">
                      {formatRupiah(estimatedNetPay)}
                    </span>
                  </div>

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
                          <th className="pb-2 text-right">Total</th>
                          <th className="pb-2 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.invoices.map(function (inv) {
                          return (
                            <tr key={inv.id} className="border-b last:border-0">
                              <td className="py-2 font-medium">
                                <div>{inv.invoiceNo}</div>
                                {inv.returnStatus && (
                                  <div className="text-[11px] text-amber-600 font-semibold">
                                    {inv.returnStatus}
                                  </div>
                                )}
                              </td>
                              <td className="py-2">{inv.date}</td>
                              <td className="py-2">{inv.model}</td>
                              <td className="py-2">{inv.customerName}</td>
                              <td className="py-2 text-right font-semibold">
                                {formatRupiah(
                                  inv.netPaid != null ? inv.netPaid : inv.price
                                )}
                              </td>
                              <td className="py-2 text-right space-x-2 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={function () {
                                    handlePrintInvoice(inv, storeInfo);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium"
                                >
                                  Cetak
                                </button>
                                <button
                                  type="button"
                                  onClick={function () {
                                    handleSendWA(inv, storeInfo);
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
                <h2 className="text-xl font-bold">Garansi & Ketentuan Klaim</h2>

                <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2">
                  <div className="font-semibold text-sm">
                    Ketentuan Klaim Garansi (Ubah di Pengaturan)
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-gray-600 leading-relaxed">
                    {currentTerms.map(function (term, idx) {
                      return <li key={idx}>{term}</li>;
                    })}
                  </ul>
                </div>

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
                          <th className="pb-2">Berlaku s/d</th>
                          <th className="pb-2">Status</th>
                          <th className="pb-2 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {warrantyList.map(function (w) {
                          const st = w.warrantyStatus || "Aktif";
                          const endDate = getWarrantyEndDate(
                            w.date,
                            w.warrantyDays
                          );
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
                              <td className="py-2">
                                <div>{endDate}</div>
                                <div className="text-xs text-gray-500">
                                  ({w.warrantyDays} Hari)
                                </div>
                              </td>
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
                                  {st === "Aktif"
                                    ? "Tandai Klaim"
                                    : "Aktifkan"}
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

            {activeTab === "retur" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold">
                    Retur Unit (Refund / Tukar)
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Balikin dana 100% (mengurangi omzet, profit & masuk
                    pengeluaran) atau ganti unit lain yang Tersedia.
                  </p>
                </div>

                <form
                  onSubmit={handleProcessReturn}
                  className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 max-w-xl"
                >
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Pilih Invoice Transaksi
                    </label>
                    <select
                      value={returnForm.invoiceId}
                      onChange={function (e) {
                        setReturnForm(
                          Object.assign({}, returnForm, {
                            invoiceId: e.target.value,
                          })
                        );
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                    >
                      <option value="">-- Pilih invoice --</option>
                      {data.invoices.map(function (inv) {
                        const paidVal =
                          inv.netPaid != null ? inv.netPaid : inv.price;
                        return (
                          <option key={inv.id} value={inv.id}>
                            {inv.invoiceNo} - {inv.model} ({inv.customerName}) -{" "}
                            {formatRupiah(paidVal)}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {selectedReturnInvoice && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-1">
                      <div>
                        <span className="text-gray-500">Pembeli: </span>
                        <span className="font-semibold">
                          {selectedReturnInvoice.customerName}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Unit Awal: </span>
                        <span className="font-semibold">
                          {selectedReturnInvoice.model} (IMEI:{" "}
                          {selectedReturnInvoice.imei})
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Nominal Dibayar: </span>
                        <span className="font-bold text-gray-900">
                          {formatRupiah(
                            selectedReturnInvoice.netPaid != null
                              ? selectedReturnInvoice.netPaid
                              : selectedReturnInvoice.price
                          )}
                        </span>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Jenis Retur
                    </label>
                    <select
                      value={returnForm.returnType}
                      onChange={function (e) {
                        setReturnForm(
                          Object.assign({}, returnForm, {
                            returnType: e.target.value,
                            replacementUnitId: "",
                            priceDiff: "",
                          })
                        );
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                    >
                      <option value="refund">
                        Balikin Duit 100% (Refund)
                      </option>
                      <option value="swap">Tukar Unit Pengganti</option>
                    </select>
                  </div>

                  {returnForm.returnType === "swap" && (
                    <div className="space-y-3 p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Pilih Unit Pengganti (Stok Tersedia)
                        </label>
                        <select
                          value={returnForm.replacementUnitId}
                          onChange={function (e) {
                            setReturnForm(
                              Object.assign({}, returnForm, {
                                replacementUnitId: e.target.value,
                              })
                            );
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm bg-white"
                        >
                          <option value="">-- Pilih unit pengganti --</option>
                          {availableUnits.map(function (u) {
                            return (
                              <option key={u.id} value={u.id}>
                                {u.model} ({u.storage}) - {u.imei} -{" "}
                                {formatRupiah(u.sellPrice)}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Selisih Harga (positif = pembeli tambah bayar, minus =
                          kembalian ke pembeli)
                        </label>
                        <input
                          type="number"
                          placeholder="0 (mis. 200000 atau -150000)"
                          value={returnForm.priceDiff}
                          onChange={function (e) {
                            setReturnForm(
                              Object.assign({}, returnForm, {
                                priceDiff: e.target.value,
                              })
                            );
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm bg-white"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Alasan Retur / Kendala Unit
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Face ID error / baterai drop / layar bermasalah"
                      value={returnForm.reason}
                      onChange={function (e) {
                        setReturnForm(
                          Object.assign({}, returnForm, {
                            reason: e.target.value,
                          })
                        );
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-black text-white py-2.5 rounded-xl text-sm font-semibold"
                  >
                    Proses Retur
                  </button>
                </form>

                <div className="bg-white rounded-2xl border border-gray-200 p-4 overflow-x-auto">
                  <h3 className="font-semibold text-sm mb-3">Riwayat Retur</h3>
                  {(data.returns || []).length === 0 ? (
                    <p className="text-sm text-gray-400 py-6 text-center">
                      Belum ada riwayat retur.
                    </p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-gray-500 border-b">
                          <th className="pb-2">Tanggal</th>
                          <th className="pb-2">Invoice</th>
                          <th className="pb-2">Unit Awal</th>
                          <th className="pb-2">Jenis</th>
                          <th className="pb-2">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(data.returns || []).map(function (r) {
                          return (
                            <tr key={r.id} className="border-b last:border-0">
                              <td className="py-2">{r.date}</td>
                              <td className="py-2 font-medium">
                                {r.invoiceNo}
                              </td>
                              <td className="py-2">
                                <div>{r.oldModel}</div>
                                <div className="text-xs text-gray-500">
                                  {r.oldImei}
                                </div>
                              </td>
                              <td className="py-2">
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                  {r.type}
                                </span>
                              </td>
                              <td className="py-2 text-xs">
                                <div>{r.reason}</div>
                                {r.replacementModel &&
                                  r.replacementModel !== "-" && (
                                    <div className="text-gray-600 mt-0.5">
                                      Pengganti: {r.replacementModel}
                                    </div>
                                  )}
                                {Number(r.amountImpact) !== 0 && (
                                  <div className="font-semibold mt-0.5">
                                    Kas: {formatRupiah(r.amountImpact)}
                                  </div>
                                )}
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
                        Object.assign({}, supplierForm, {
                          name: e.target.value,
                        })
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
                        Object.assign({}, supplierForm, {
                          phone: e.target.value,
                        })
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
                        Object.assign({}, customerForm, {
                          name: e.target.value,
                        })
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
                        Object.assign({}, customerForm, {
                          phone: e.target.value,
                        })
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
                        Object.assign({}, financeForm, {
                          type: e.target.value,
                        })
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
                        Object.assign({}, financeForm, {
                          note: e.target.value,
                        })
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
                                {f.category ? " (" + f.category + ")" : ""}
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
                    <span className="font-bold">
                      {availableUnits.length} Unit
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Penjualan</span>
                    <span className="font-bold">
                      {data.sales.length} Transaksi
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Retur</span>
                    <span className="font-bold">
                      {(data.returns || []).length} Retur
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Omzet</span>
                    <span className="font-bold">
                      {formatRupiah(totalRevenue)}
                    </span>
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
                <div>
                  <h2 className="text-xl font-bold">Stock Opname</h2>
                  <p className="text-xs text-gray-500">
                    Cocokkan fisik unit tersedia: {opnameCheckedIds.length} /{" "}
                    {availableUnits.length} unit cocok
                  </p>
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
              <div className="space-y-6 max-w-2xl">
                <h2 className="text-xl font-bold">Pengaturan & Log</h2>

                <form
                  onSubmit={handleSaveStoreProfile}
                  className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3"
                >
                  <div className="font-semibold text-sm">
                    Profil Toko (Tampil di Invoice)
                  </div>
                  <input
                    type="text"
                    placeholder="Alamat Toko"
                    value={storeForm.storeAddress}
                    onChange={function (e) {
                      setStoreForm(
                        Object.assign({}, storeForm, {
                          storeAddress: e.target.value,
                        })
                      );
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Nomor HP / WhatsApp Toko"
                    value={storeForm.storePhone}
                    onChange={function (e) {
                      setStoreForm(
                        Object.assign({}, storeForm, {
                          storePhone: e.target.value,
                        })
                      );
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    placeholder="URL Logo Adhya Phone (opsional)"
                    value={storeForm.storeLogoUrl}
                    onChange={function (e) {
                      setStoreForm(
                        Object.assign({}, storeForm, {
                          storeLogoUrl: e.target.value,
                        })
                      );
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <button
                    type="submit"
                    className="bg-black text-white px-4 py-2 rounded-xl text-sm font-semibold"
                  >
                    Simpan Profil Toko
                  </button>
                </form>

                <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3">
                  <div className="font-semibold text-sm">
                    Ubah Ketentuan Klaim Garansi
                  </div>
                  <div className="space-y-2">
                    {currentTerms.map(function (term, idx) {
                      return (
                        <div
                          key={idx}
                          className="flex items-start justify-between gap-2 text-xs bg-gray-50 p-2.5 rounded-xl"
                        >
                          <span>
                            {idx + 1}. {term}
                          </span>
                          <button
                            type="button"
                            onClick={function () {
                              handleDeleteWarrantyTerm(idx);
                            }}
                            className="text-red-500 shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <form onSubmit={handleAddWarrantyTerm} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Tambah poin ketentuan baru..."
                      value={newTermInput}
                      onChange={function (e) {
                        setNewTermInput(e.target.value);
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-xl text-xs"
                    />
                    <button
                      type="submit"
                      className="bg-black text-white px-3 py-2 rounded-xl text-xs font-semibold"
                    >
                      Tambah
                    </button>
                  </form>
                </div>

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
                    Menghapus seluruh stok, PO, penjualan, invoice, garansi,
                    retur, supplier, pelanggan, keuangan, dan log di browser
                    ini.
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
          </div>
        </main>
      </div>
    </div>
  );
}
