```react
import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
} from 'firebase/firestore';
import {
  LayoutDashboard,
  Smartphone,
  ClipboardCheck,
  Truck,
  ShoppingCart,
  Users,
  FileText,
  ShieldCheck,
  Wallet,
  BarChart3,
  Settings,
  Search,
  Bell,
  Plus,
  Edit3,
  Trash2,
  Download,
  Printer,
  Share2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  History,
  CheckSquare,
  RefreshCw,
  DollarSign,
  TrendingUp,
  Package,
  CreditCard,
  Eye,
  Database,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

// ============================================================
// FIREBASE INITIALIZATION (OUTSIDE COMPONENT - MANDATORY)
// ============================================================
const firebaseConfig = JSON.parse(
  typeof __firebase_config !== 'undefined' ? __firebase_config : '{}'
);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'iphone-bms-default';

// Helper untuk path koleksi publik sesuai RULE 1
const getColRef = (name) =>
  collection(db, 'artifacts', appId, 'public', 'data', name);
const getDocRef = (name, id) =>
  doc(db, 'artifacts', appId, 'public', 'data', name, id);

// ============================================================
// FORMATTER & CONSTANTS
// ============================================================
const formatRupiah = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const formatTanggalIndo = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
};

const daysBetween = (dateStr) => {
  if (!dateStr) return 0;
  const d = new Date(dateStr);
  const now = new Date();
  return Math.max(0, Math.floor((now - d) / (1000 * 60 * 60 * 24)));
};

const todayISO = () => new Date().toISOString().split('T')[0];

const CHECKLIST_ITEMS = [
  'Face ID',
  'Touchscreen',
  'True Tone',
  'Kamera Depan',
  'Kamera Belakang',
  'Flash',
  'Speaker',
  'Mikrofon',
  'Wi-Fi',
  'Bluetooth',
  'Sinyal',
  'SIM Card',
  'Charging',
  'Wireless Charging',
  'Battery Health',
  'Kondisi Layar',
  'Kondisi Body',
  'Tombol Fisik',
  'Status iCloud',
  'Status Aktivasi',
];

const STATUS_STOK_LIST = [
  'Tersedia',
  'Dipesan',
  'Terjual',
  'Retur',
  'Servis',
  'Konsinyasi',
];

const KEPEMILIKAN_LIST = ['Milik Toko', 'Milik Supplier', 'Konsinyasi'];

const DEFAULT_SETTINGS = {
  storeName: 'iStore Second ID',
  storeTagline: 'Pusat iPhone Second Berkualitas & Bergaransi',
  address: 'Jl. Dago No. 128, Bandung, Jawa Barat',
  whatsapp: '6281234567890',
  defaultWarrantyDays: 30,
  warrantyTerms:
    '1. Garansi mencakup kendala mesin dan fungsi (non-human error).\n2. Garansi tidak berlaku jika unit terkena air, jatuh, segel rusak, atau iCloud terkunci oleh pengguna.\n3. Wajib menyertakan invoice asli saat klaim garansi.\n4. Baterai merupakan komponen habis pakai (garansi servis, bukan penggantian kapasitas).',
};

const exportToCSV = (filename, headers, rows) => {
  try {
    const safeCell = (val) => {
      const text = String(val ?? '').replace(/"/g, '""');
            return '"' + text + '"';
    };
    const csvContent = [
      headers.map(safeCell).join(','),
      ...rows.map((r) => r.map(safeCell).join(',')),
    ].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

  } catch (err) {
    console.error('Export CSV gagal:', err);
  }
};

// ============================================================
// SEED DATA REALISTIS
// ============================================================
const createDefaultChecklist = (notes = 'Semua fungsi normal dan lulus QC.') => {
  const obj = {};
  CHECKLIST_ITEMS.forEach((item) => {
    obj[item] = 'Normal';
  });
  return { items: obj, notes, serviceHistory: 'Tidak ada riwayat servis.' };
};

const seedInitialData = async () => {
  const now = new Date();
  const daysAgo = (n) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
  };

  // Settings
  await setDoc(getDocRef('settings', 'store_profile'), DEFAULT_SETTINGS);

  // Suppliers
  const sup1 = await addDoc(getColRef('suppliers'), {
    name: 'Jakarta Gadget Import',
    whatsapp: '6281299001122',
    address: 'ITC Roxi Mas Lt. 2, Jakarta Pusat',
    notes: 'Supplier utama unit Inter & Ex iBox grade A+',
    utang: 0,
    createdAt: daysAgo(90),
  });
  const sup2 = await addDoc(getColRef('suppliers'), {
    name: 'Bandung Apple Trade-In',
    whatsapp: '6281322445566',
    address: 'BEC Mall Lt. 1, Bandung',
    notes: 'Partner konsinyasi dan tukar tambah lokal',
    utang: 6500000,
    createdAt: daysAgo(60),
  });

  // Customers
  const cust1 = await addDoc(getColRef('customers'), {
    name: 'Budi Santoso',
    whatsapp: '6285711223344',
    address: 'Jl. Setiabudi No. 45, Bandung',
    notes: 'Pelanggan loyal, sudah beli 2x',
    createdAt: daysAgo(45),
  });
  const cust2 = await addDoc(getColRef('customers'), {
    name: 'Nadia Putri',
    whatsapp: '6281877665544',
    address: 'Jl. Buah Batu No. 88, Bandung',
    notes: 'Prefer unit iBox fullset',
    createdAt: daysAgo(15),
  });

  // Units
  const unitData = [
    {
      code: 'IP-2026-001',
      brand: 'Apple',
      model: 'iPhone 15 Pro',
      capacity: '256GB',
      color: 'Natural Titanium',
      imei1: '358912098765431',
      imei2: '358912098765432',
      serialNumber: 'F2L9X8K1P0Q1',
      batteryHealth: 96,
      physicalCondition: '99% Mulus Like New',
      completeness: 'Fullset Ori',
      faceId: 'Normal',
      trueTone: 'Normal',
      notes: 'Ex iBox, garansi resmi baru habis bulan lalu.',
      costPrice: 13800000,
      sellPrice: 15500000,
      purchaseDate: daysAgo(8),
      supplierId: sup1.id,
      supplierName: 'Jakarta Gadget Import',
      ownership: 'Milik Toko',
      status: 'Tersedia',
      opnameVerified: true,
      checklist: createDefaultChecklist('Kondisi sangat mulus, layar bersih.'),
      history: [{ date: daysAgo(8), text: 'Unit masuk stok (Tersedia) - Rp 15.500.000' }],
    },
    {
      code: 'IP-2026-002',
      brand: 'Apple',
      model: 'iPhone 14 Pro',
      capacity: '128GB',
      color: 'Deep Purple',
      imei1: '358912098765501',
      imei2: '358912098765502',
      serialNumber: 'G3M8Z7J2K9W2',
      batteryHealth: 89,
      physicalCondition: '96% Mulus',
      completeness: 'Unit + Kabel Ori',
      faceId: 'Normal',
      trueTone: 'Normal',
      notes: 'Lecet halus pemakaian wajar di bezel bawah.',
      costPrice: 9800000,
      sellPrice: 11200000,
      purchaseDate: daysAgo(38),
      supplierId: sup1.id,
      supplierName: 'Jakarta Gadget Import',
      ownership: 'Milik Toko',
      status: 'Tersedia',
      opnameVerified: false,
      checklist: createDefaultChecklist('Bezel bawah ada micro scratch.'),
      history: [{ date: daysAgo(38), text: 'Unit masuk stok (Tersedia) - Rp 11.200.000' }],
    },
    {
      code: 'IP-2026-003',
      brand: 'Apple',
      model: 'iPhone 13',
      capacity: '128GB',
      color: 'Midnight',
      imei1: '358912098765601',
      imei2: '358912098765602',
      serialNumber: 'H4N7Y6H3L8E3',
      batteryHealth: 91,
      physicalCondition: '97% Mulus',
      completeness: 'Fullset OEM',
      faceId: 'Normal',
      trueTone: 'Normal',
      notes: 'Titipan konsinyasi partner BEC.',
      costPrice: 6500000,
      sellPrice: 7400000,
      purchaseDate: daysAgo(12),
      supplierId: sup2.id,
      supplierName: 'Bandung Apple Trade-In',
      ownership: 'Konsinyasi',
      status: 'Tersedia',
      opnameVerified: true,
      checklist: createDefaultChecklist('Unit konsinyasi siap jual.'),
      history: [{ date: daysAgo(12), text: 'Unit konsinyasi masuk (Tersedia)' }],
    },
    {
      code: 'IP-2026-004',
      brand: 'Apple',
      model: 'iPhone 13 Pro Max',
      capacity: '256GB',
      color: 'Sierra Blue',
      imei1: '358912098765701',
      imei2: '358912098765702',
      serialNumber: 'J5P6X5G4M7R4',
      batteryHealth: 87,
      physicalCondition: '95% Mulus',
      completeness: 'Fullset Ori',
      faceId: 'Normal',
      trueTone: 'Normal',
      notes: 'Sudah terjual ke Budi Santoso.',
      costPrice: 10200000,
      sellPrice: 11800000,
      purchaseDate: daysAgo(20),
      supplierId: sup1.id,
      supplierName: 'Jakarta Gadget Import',
      ownership: 'Milik Toko',
      status: 'Terjual',
      opnameVerified: true,
      checklist: createDefaultChecklist('Normal semua.'),
      history: [
        { date: daysAgo(20), text: 'Unit masuk stok (Tersedia)' },
        { date: daysAgo(4), text: 'Unit terjual (INV-2026-001)' },
      ],
    },
    {
      code: 'IP-2026-005',
      brand: 'Apple',
      model: 'iPhone 12',
      capacity: '128GB',
      color: 'White',
      imei1: '358912098765801',
      imei2: '358912098765802',
      serialNumber: 'K6Q5W4F5N6T5',
      batteryHealth: 85,
      physicalCondition: '94% Mulus',
      completeness: 'Unit + Box',
      faceId: 'Normal',
      trueTone: 'Normal',
      notes: 'Terjual dengan DP ke Nadia Putri.',
      costPrice: 4800000,
      sellPrice: 5700000,
      purchaseDate: daysAgo(15),
      supplierId: sup2.id,
      supplierName: 'Bandung Apple Trade-In',
      ownership: 'Milik Toko',
      status: 'Terjual',
      opnameVerified: true,
      checklist: createDefaultChecklist('Normal semua.'),
      history: [
        { date: daysAgo(15), text: 'Unit masuk stok (Tersedia)' },
        { date: daysAgo(0), text: 'Unit terjual DP (INV-2026-002)' },
      ],
    },
  ];

  const createdUnits = [];
  for (const u of unitData) {
    const ref = await addDoc(getColRef('units'), u);
    createdUnits.push({ id: ref.id, ...u });
  }

  // Sales
  const sale1 = await addDoc(getColRef('sales'), {
    invoiceNumber: 'INV-2026-001',
    date: daysAgo(4),
    customerId: cust1.id,
    customerName: 'Budi Santoso',
    customerWhatsapp: '6285711223344',
    unitId: createdUnits[3].id,
    unitCode: 'IP-2026-004',
    model: 'iPhone 13 Pro Max',
    capacity: '256GB',
    color: 'Sierra Blue',
    imei1: '358912098765701',
    condition: '95% Mulus',
    price: 11800000,
    discount: 200000,
    additionalFee: 0,
    total: 11600000,
    costPrice: 10200000,
    profit: 1400000,
    paymentMethod: 'Transfer',
    dpAmount: 11600000,
    remainingAmount: 0,
    paymentStatus: 'Lunas',
    warrantyDays: 30,
    warrantyEnd: (() => {
      const d = new Date(daysAgo(4));
      d.setDate(d.getDate() + 30);
      return d.toISOString().split('T')[0];
    })(),
    notes: 'Bonus tempered glass & softcase.',
  });

  await addDoc(getColRef('sales'), {
    invoiceNumber: 'INV-2026-002',
    date: daysAgo(0),
    customerId: cust2.id,
    customerName: 'Nadia Putri',
    customerWhatsapp: '6281877665544',
    unitId: createdUnits[4].id,
    unitCode: 'IP-2026-005',
    model: 'iPhone 12',
    capacity: '128GB',
    color: 'White',
    imei1: '358912098765801',
    condition: '94% Mulus',
    price: 5700000,
    discount: 100000,
    additionalFee: 50000,
    total: 5650000,
    costPrice: 4800000,
    profit: 850000,
    paymentMethod: 'Transfer',
    dpAmount: 3000000,
    remainingAmount: 2650000,
    paymentStatus: 'DP',
    warrantyDays: 30,
    warrantyEnd: (() => {
      const d = new Date(daysAgo(0));
      d.setDate(d.getDate() + 30);
      return d.toISOString().split('T')[0];
    })(),
    notes: 'Sisa pelunasan saat pengambilan kabel charger ori.',
  });

  // Finances
  await addDoc(getColRef('finances'), {
    date: daysAgo(4),
    type: 'Pemasukan',
    category: 'Penjualan iPhone',
    amount: 11600000,
    description: 'Pelunasan INV-2026-001 (iPhone 13 Pro Max)',
  });
  await addDoc(getColRef('finances'), {
    date: daysAgo(0),
    type: 'Pemasukan',
    category: 'Penjualan iPhone',
    amount: 3000000,
    description: 'DP INV-2026-002 (iPhone 12)',
  });
  await addDoc(getColRef('finances'), {
    date: daysAgo(2),
    type: 'Pengeluaran',
    category: 'Operasional',
    amount: 350000,
    description: 'Pembelian tempered glass, softcase & packing',
  });
  await addDoc(getColRef('finances'), {
    date: daysAgo(1),
    type: 'Pengeluaran',
    category: 'Promosi',
    amount: 200000,
    description: 'Iklan Instagram Ads Bandung',
  });

  // Warranty Claim sample
  await addDoc(getColRef('claims'), {
    saleId: sale1.id,
    invoiceNumber: 'INV-2026-001',
    customerName: 'Budi Santoso',
    unitModel: 'iPhone 13 Pro Max 256GB',
    imei1: '358912098765701',
    date: daysAgo(1),
    complaint: 'Speaker atas sedikit pelan saat telepon',
    status: 'Diproses',
    notes: 'Pembersihan mesh speaker sedang dilakukan teknisi.',
  });

  // Audit Log
  await addDoc(getColRef('auditLogs'), {
    timestamp: new Date().toISOString(),
    user: 'Admin Demo',
    action: 'Inisialisasi Data',
    details: 'Data awal sistem berhasil dimuat ke database.',
  });
};

// ============================================================
// REUSABLE UI COMPONENTS
// ============================================================
const Badge = ({ children, variant = 'neutral' }) => {
  const styles = {
    neutral: 'bg-[#F5F5F7] text-[#111111] border-[#E5E5E7]',
    dark: 'bg-[#111111] text-white border-[#111111]',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[variant] || styles.neutral
      }`}
    >
      {children}
    </span>
  );
};

const statusVariant = (status) => {
  switch (status) {
    case 'Tersedia':
    case 'Lunas':
    case 'Normal':
    case 'Selesai':
    case 'Aktif':
      return 'success';
    case 'Dipesan':
    case 'DP':
    case 'Menunggu':
    case 'Diproses':
    case 'Konsinyasi':
      return 'warning';
    case 'Terjual':
      return 'dark';
    case 'Retur':
    case 'Servis':
    case 'Belum Lunas':
    case 'Bermasalah':
    case 'Ditolak':
    case 'Berakhir':
      return 'danger';
    default:
      return 'neutral';
  }
};

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-2xl' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs no-print">
      <div
        className={`bg-white w-full ${maxWidth} rounded-2xl border border-[#E5E5E7] shadow-xl max-h-[90vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E7]">
          <h3 className="text-lg font-semibold text-[#111111]">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F5F5F7] text-[#6E6E73] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

// ============================================================
// MAIN APPLICATION
// ============================================================
export default function App() {
  // Auth state
  const [fbUser, setFbUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionUser, setSessionUser] = useState(null); // { name, role: 'Admin' | 'Karyawan' }

  // Login Form
  const [loginName, setLoginName] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginRole, setLoginRole] = useState('Admin');

  // Navigation & UI
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotif, setShowNotif] = useState(false);
  const [toast, setToast] = useState(null);
  const [chartRange, setChartRange] = useState('mingguan'); // harian | mingguan | bulanan

  // Firestore Data
  const [units, setUnits] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [sales, setSales] = useState([]);
  const [finances, setFinances] = useState([]);
  const [claims, setClaims] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [dataLoading, setDataLoading] = useState(true);

  // Modals & Selected items
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);
  const [historyUnit, setHistoryUnit] = useState(null);
  const [checklistUnitId, setChecklistUnitId] = useState('');
  const [invoiceSale, setInvoiceSale] = useState(null);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [financeModalOpen, setFinanceModalOpen] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);

  // Inventory filters
  const [invSearch, setInvSearch] = useState('');
  const [invStatusFilter, setInvStatusFilter] = useState('Semua');
  const [invSort, setInvSort] = useState('newest');

  // Warranty search
  const [warrantySearch, setWarrantySearch] = useState('');

  // Report date range
  const [reportStart, setReportStart] = useState('');
  const [reportEnd, setReportEnd] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const logActivity = async (action, details) => {
    try {
      await addDoc(getColRef('auditLogs'), {
        timestamp: new Date().toISOString(),
        user: sessionUser?.name || 'System',
        action,
        details,
      });
    } catch (e) {
      console.error('Audit log error:', e);
    }
  };

  // ============================================================
  // EFFECT 1: FIREBASE AUTH (MANDATORY RULE 3)
  // ============================================================
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== 'undefined' &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
      } finally {
        setAuthReady(true);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setFbUser(u);
    });
    return () => unsubscribe();
  }, []);

  // ============================================================
  // EFFECT 2: FIRESTORE REAL-TIME LISTENERS
  // ============================================================
  useEffect(() => {
    if (!fbUser) return;

    const handleErr = (name) => (err) => {
      console.error(`Error listening to ${name}:`, err);
    };

    const unsubs = [
      onSnapshot(
        getColRef('units'),
        (snap) => {
          setUnits(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          setDataLoading(false);
        },
        handleErr('units')
      ),
      onSnapshot(
        getColRef('suppliers'),
        (snap) =>
          setSuppliers(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        handleErr('suppliers')
      ),
      onSnapshot(
        getColRef('customers'),
        (snap) =>
          setCustomers(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        handleErr('customers')
      ),
      onSnapshot(
        getColRef('sales'),
        (snap) => setSales(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        handleErr('sales')
      ),
      onSnapshot(
        getColRef('finances'),
        (snap) =>
          setFinances(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        handleErr('finances')
      ),
      onSnapshot(
        getColRef('claims'),
        (snap) => setClaims(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        handleErr('claims')
      ),
      onSnapshot(
        getColRef('auditLogs'),
        (snap) =>
          setAuditLogs(
            snap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''))
          ),
        handleErr('auditLogs')
      ),
      onSnapshot(
        getDocRef('settings', 'store_profile'),
        (snap) => {
          if (snap.exists()) {
            setSettings({ ...DEFAULT_SETTINGS, ...snap.data() });
          }
        },
        handleErr('settings')
      ),
    ];

    return () => unsubs.forEach((fn) => fn());
  }, [fbUser]);

  // ============================================================
  // COMPUTED METRICS (SEMUA DIHITUNG OTOMATIS DARI DATABASE)
  // ============================================================
  const metrics = useMemo(() => {
    const availableUnits = units.filter((u) => u.status === 'Tersedia');
    const soldUnits = units.filter((u) => u.status === 'Terjual');

    // Nilai modal stok HANYA untuk milik toko sendiri (tidak termasuk konsinyasi/supplier)
    const ownedStockValue = availableUnits
      .filter((u) => u.ownership === 'Milik Toko')
      .reduce((sum, u) => sum + (Number(u.costPrice) || 0), 0);

    const totalOmzet = sales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
    const totalGrossProfit = sales.reduce(
      (sum, s) => sum + (Number(s.profit) || 0),
      0
    );

    const totalExpenses = finances
      .filter((f) => f.type === 'Pengeluaran')
      .reduce((sum, f) => sum + (Number(f.amount) || 0), 0);

    const totalCashIn = finances
      .filter((f) => f.type === 'Pemasukan')
      .reduce((sum, f) => sum + (Number(f.amount) || 0), 0);

    const totalNetProfit = totalGrossProfit - totalExpenses;

    const totalReceivables = sales.reduce(
      (sum, s) => sum + (Number(s.remainingAmount) || 0),
      0
    );

    const totalSupplierDebt = suppliers.reduce(
      (sum, sp) => sum + (Number(sp.utang) || 0),
      0
    );

    const today = todayISO();
    const todayTxCount = sales.filter((s) => s.date === today).length;

    const oldStockUnits = availableUnits
      .filter((u) => daysBetween(u.purchaseDate) >= 30)
      .sort((a, b) => daysBetween(b.purchaseDate) - daysBetween(a.purchaseDate));

    const expiringWarranties = sales.filter((s) => {
      if (!s.warrantyEnd) return false;
      const diff =
        (new Date(s.warrantyEnd) - new Date()) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 7;
    });

    const unpaidSales = sales.filter((s) => (Number(s.remainingAmount) || 0) > 0);

    return {
      availableCount: availableUnits.length,
      soldCount: soldUnits.length,
      ownedStockValue,
      totalOmzet,
      totalGrossProfit,
      totalNetProfit,
      totalExpenses,
      totalCashIn,
      cashFlow: totalCashIn - totalExpenses,
      totalReceivables,
      totalSupplierDebt,
      todayTxCount,
      oldStockUnits,
      expiringWarranties,
      unpaidSales,
    };
  }, [units, sales, finances, suppliers]);

  // Chart data dynamically derived from sales
  const chartData = useMemo(() => {
    const grouped = {};
    sales.forEach((s) => {
      let key = s.date || todayISO();
      if (chartRange === 'bulanan' && key.length >= 7) {
        key = key.slice(0, 7);
      } else if (chartRange === 'mingguan') {
        const d = new Date(key);
        const weekNum = Math.ceil(d.getDate() / 7);
        key = `Mgg ${weekNum} (${d.toLocaleString('id-ID', { month: 'short' })})`;
      }
      if (!grouped[key]) {
        grouped[key] = { label: key, omzet: 0, profit: 0 };
      }
      grouped[key].omzet += Number(s.total) || 0;
      grouped[key].profit += Number(s.profit) || 0;
    });
    const arr = Object.values(grouped).sort((a, b) =>
      a.label.localeCompare(b.label)
    );
    return arr.length > 0
      ? arr
      : [{ label: 'Belum ada data', omzet: 0, profit: 0 }];
  }, [sales, chartRange]);

  // Global search filter results
  const globalSearchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;
    return {
      units: units.filter(
        (u) =>
          (u.model || '').toLowerCase().includes(q) ||
          (u.imei1 || '').toLowerCase().includes(q) ||
          (u.serialNumber || '').toLowerCase().includes(q) ||
          (u.code || '').toLowerCase().includes(q)
      ),
      customers: customers.filter(
        (c) =>
          (c.name || '').toLowerCase().includes(q) ||
          (c.whatsapp || '').includes(q)
      ),
      sales: sales.filter(
        (s) =>
          (s.invoiceNumber || '').toLowerCase().includes(q) ||
          (s.customerName || '').toLowerCase().includes(q) ||
          (s.imei1 || '').includes(q)
      ),
    };
  }, [globalSearch, units, customers, sales]);

  // ============================================================
  // AUTH / LOGIN SCREEN
  // ============================================================
  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginName.trim()) {
      showToast('Masukkan nama pengguna terlebih dahulu.', 'error');
      return;
    }
    setSessionUser({ name: loginName.trim(), role: loginRole });
    showToast(`Selamat datang, ${loginName.trim()} (${loginRole})`);
  };

  const handleDemoLogin = async () => {
    setSessionUser({ name: 'Demo Admin', role: 'Admin' });
    if (units.length === 0 && fbUser) {
      await seedInitialData();
      showToast('Berhasil masuk! Data contoh awal telah dimuat.');
    } else {
      showToast('Berhasil masuk sebagai Demo Admin.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F7] text-[#111111]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[#6E6E73]">Menyiapkan sistem...</p>
        </div>
      </div>
    );
  }

  if (!sessionUser) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-[#E5E5E7] rounded-3xl p-8 shadow-sm">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-[#111111] text-white flex items-center justify-center mb-4">
              <Smartphone className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-[#111111]">
              iPhone Business Management
            </h1>
            <p className="text-sm text-[#6E6E73] mt-1">
              Sistem manajemen stok, POS, garansi & keuangan toko iPhone second.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#6E6E73] mb-1.5">
                Nama Pengguna
              </label>
              <input
                type="text"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                placeholder="Contoh: Rizky"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E7] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6E73] mb-1.5">
                Kata Sandi
              </label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E7] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6E73] mb-1.5">
                Hak Akses
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['Admin', 'Karyawan'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setLoginRole(role)}
                    className={`py-2 rounded-xl text-sm font-medium border transition-all ${
                      loginRole === role
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#6E6E73] border-[#E5E5E7] hover:bg-[#F5F5F7]'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#111111] text-white text-sm font-medium hover:bg-black/85 transition-colors mt-2"
            >
              Masuk ke Sistem
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5E5E7]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-[#6E6E73]">atau coba cepat</span>
            </div>
          </div>

          <button
            onClick={handleDemoLogin}
            className="w-full py-2.5 rounded-xl bg-[#F5F5F7] text-[#111111] border border-[#E5E5E7] text-sm font-medium hover:bg-[#E5E5E7]/60 transition-colors"
          >
            Masuk sebagai Demo Admin
          </button>
        </div>
      </div>
    );
  }

  // ============================================================
  // NAVIGATION MENU
  // ============================================================
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Stok Unit', icon: Smartphone },
    { id: 'checklist', label: 'Checklist QC', icon: ClipboardCheck },
    { id: 'pos', label: 'Kasir / Penjualan', icon: ShoppingCart },
    { id: 'suppliers', label: 'Supplier', icon: Truck },
    { id: 'customers', label: 'Pelanggan', icon: Users },
    { id: 'invoices', label: 'Invoice', icon: FileText },
    { id: 'warranties', label: 'Garansi', icon: ShieldCheck },
    { id: 'finances', label: 'Keuangan', icon: Wallet },
    { id: 'reports', label: 'Laporan', icon: BarChart3 },
    { id: 'opname', label: 'Stock Opname', icon: CheckSquare },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  // ============================================================
  // SUB-VIEWS
  // ============================================================

  // 1. DASHBOARD
  const renderDashboard = () => {
    const recentSales = [...sales]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 5);
    const unsoldUnits = units
      .filter((u) => u.status === 'Tersedia')
      .sort((a, b) => daysBetween(b.purchaseDate) - daysBetween(a.purchaseDate))
      .slice(0, 5);

    const kpis = [
      {
        label: 'Unit Tersedia',
        value: `${metrics.availableCount} Unit`,
        icon: Package,
        sub: `${metrics.oldStockUnits.length} unit > 30 hari`,
      },
      {
        label: 'Unit Terjual',
        value: `${metrics.soldCount} Unit`,
        icon: CheckCircle2,
        sub: `${metrics.todayTxCount} transaksi hari ini`,
      },
      {
        label: 'Modal Stok Toko',
        value: formatRupiah(metrics.ownedStockValue),
        icon: Smartphone,
        sub: 'Excl. konsinyasi/supplier',
      },
      {
        label: 'Total Omzet',
        value: formatRupiah(metrics.totalOmzet),
        icon: TrendingUp,
        sub: `${sales.length} total invoice`,
      },
      {
        label: 'Laba Kotor',
        value: formatRupiah(metrics.totalGrossProfit),
        icon: ArrowUpRight,
        sub: 'Penjualan - harga modal',
      },
      {
        label: 'Laba Bersih',
        value: formatRupiah(metrics.totalNetProfit),
        icon: DollarSign,
        sub: 'Setelah dikurangi beban',
      },
      {
        label: 'Total Pengeluaran',
        value: formatRupiah(metrics.totalExpenses),
        icon: ArrowDownRight,
        sub: 'Operasional & promosi',
      },
      {
        label: 'Piutang Pelanggan',
        value: formatRupiah(metrics.totalReceivables),
        icon: CreditCard,
        sub: `${metrics.unpaidSales.length} belum lunas/DP`,
      },
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
              Dashboard Bisnis
            </h2>
            <p className="text-sm text-[#6E6E73]">
              Ringkasan real-time seluruh operasional {settings.storeName}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {units.length === 0 && (
              <button
                onClick={async () => {
                  await seedInitialData();
                  showToast('Data contoh realistis berhasil dimuat!');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] text-sm font-medium text-[#111111] hover:bg-[#E5E5E7]"
              >
                <Database className="w-4 h-4" /> Muat Data Contoh
              </button>
            )}
            <button
              onClick={() => setActiveTab('pos')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-sm font-medium hover:bg-black/85"
            >
              <Plus className="w-4 h-4" /> Transaksi Baru
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((k, idx) => {
            const Icon = k.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-[#E5E5E7] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-[#6E6E73]">
                    {k.label}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#F5F5F7] flex items-center justify-center text-[#111111]">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xl font-semibold tracking-tight text-[#111111]">
                    {k.value}
                  </p>
                  <p className="text-xs text-[#6E6E73] mt-1">{k.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E5E5E7] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[#111111]">
                Grafik Penjualan (Omzet)
              </h3>
              <div className="flex bg-[#F5F5F7] p-0.5 rounded-lg border border-[#E5E5E7]">
                {['harian', 'mingguan', 'bulanan'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setChartRange(r)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-all ${
                      chartRange === r
                        ? 'bg-white text-[#111111] shadow-xs'
                        : 'text-[#6E6E73]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E7" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6E6E73' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#6E6E73' }}
                    tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`}
                  />
                  <Tooltip
                    formatter={(val) => [formatRupiah(val), 'Omzet']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E5E5E7',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="omzet" fill="#111111" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#E5E5E7] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[#111111]">
                Tren Keuntungan Kotor
              </h3>
              <span className="text-xs text-[#6E6E73]">Otomatis dari transaksi</span>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E7" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6E6E73' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#6E6E73' }}
                    tickFormatter={(v) => `${(v / 1000000).toFixed(1)}jt`}
                  />
                  <Tooltip
                    formatter={(val) => [formatRupiah(val), 'Keuntungan']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E5E5E7',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    stroke="#111111"
                    fill="#F5F5F7"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E5E5E7] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E5E7] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#111111]">
                Transaksi Terbaru
              </h3>
              <button
                onClick={() => setActiveTab('invoices')}
                className="text-xs text-[#6E6E73] hover:text-[#111111]"
              >
                Lihat Semua
              </button>
            </div>
            <div className="divide-y divide-[#E5E5E7]">
              {recentSales.length === 0 ? (
                <p className="p-5 text-sm text-[#6E6E73] text-center">
                  Belum ada transaksi.
                </p>
              ) : (
                recentSales.map((s) => (
                  <div
                    key={s.id}
                    className="px-5 py-3.5 flex items-center justify-between hover:bg-[#F5F5F7]/50"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#111111]">
                        {s.model} {s.capacity}
                      </p>
                      <p className="text-xs text-[#6E6E73]">
                        {s.invoiceNumber} • {s.customerName} •{' '}
                        {formatTanggalIndo(s.date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-[#111111]">
                        {formatRupiah(s.total)}
                      </p>
                      <Badge variant={statusVariant(s.paymentStatus)}>
                        {s.paymentStatus}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white border border-[#E5E5E7] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E5E7] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#111111]">
                Stok Belum Terjual (Terlama)
              </h3>
              <button
                onClick={() => setActiveTab('inventory')}
                className="text-xs text-[#6E6E73] hover:text-[#111111]"
              >
                Kelola Stok
              </button>
            </div>
            <div className="divide-y divide-[#E5E5E7]">
              {unsoldUnits.length === 0 ? (
                <p className="p-5 text-sm text-[#6E6E73] text-center">
                  Tidak ada stok tersedia.
                </p>
              ) : (
                unsoldUnits.map((u) => {
                  const age = daysBetween(u.purchaseDate);
                  return (
                    <div
                      key={u.id}
                      className="px-5 py-3.5 flex items-center justify-between hover:bg-[#F5F5F7]/50"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#111111]">
                          {u.model} {u.capacity} • {u.color}
                        </p>
                        <p className="text-xs text-[#6E6E73]">
                          BH {u.batteryHealth}% • {u.ownership} • IMEI{' '}
                          {u.imei1.slice(-6)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-[#111111]">
                          {formatRupiah(u.sellPrice)}
                        </p>
                        <Badge variant={age >= 30 ? 'danger' : 'neutral'}>
                          <Clock className="w-3 h-3 mr-1" /> {age} hari
                        </Badge>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 2. INVENTORY / STOK
  const renderInventory = () => {
    const filtered = units
      .filter((u) => {
        const q = invSearch.toLowerCase();
        const matchQ =
          !q ||
          (u.model || '').toLowerCase().includes(q) ||
          (u.imei1 || '').includes(q) ||
          (u.imei2 || '').includes(q) ||
          (u.serialNumber || '').toLowerCase().includes(q) ||
          (u.code || '').toLowerCase().includes(q);
        const matchStatus =
          invStatusFilter === 'Semua' || u.status === invStatusFilter;
        return matchQ && matchStatus;
      })
      .sort((a, b) => {
        if (invSort === 'price-asc')
          return (Number(a.sellPrice) || 0) - (Number(b.sellPrice) || 0);
        if (invSort === 'price-desc')
          return (Number(b.sellPrice) || 0) - (Number(a.sellPrice) || 0);
        if (invSort === 'oldest')
          return (a.purchaseDate || '').localeCompare(b.purchaseDate || '');
        return (b.purchaseDate || '').localeCompare(a.purchaseDate || '');
      });

    const handleExport = () => {
      exportToCSV(
        `stok-iphone-${todayISO()}`,
        [
          'ID Unit',
          'Model',
          'Kapasitas',
          'Warna',
          'IMEI 1',
          'IMEI 2',
          'Serial Number',
          'BH %',
          'Kepemilikan',
          'Harga Modal',
          'Harga Jual',
          'Tanggal Masuk',
          'Supplier',
          'Status',
        ],
        filtered.map((u) => [
          u.code,
          u.model,
          u.capacity,
          u.color,
          u.imei1,
          u.imei2,
          u.serialNumber,
          u.batteryHealth,
          u.ownership,
          u.costPrice,
          u.sellPrice,
          u.purchaseDate,
          u.supplierName,
          u.status,
        ])
      );
      showToast('File CSV stok berhasil diunduh.');
    };

    const handleDeleteUnit = async (u) => {
      try {
        await deleteDoc(getDocRef('units', u.id));
        await logActivity('Hapus Unit', `Menghapus ${u.code} (${u.model})`);
        showToast('Unit berhasil dihapus.');
      } catch (err) {
        showToast('Gagal menghapus unit.', 'error');
      }
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
              Manajemen Inventory
            </h2>
            <p className="text-sm text-[#6E6E73]">
              {units.length} total unit tercatat secara individual.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E5E5E7] text-sm font-medium text-[#111111] hover:bg-[#F5F5F7]"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
            <button
              onClick={() => {
                setEditingUnit(null);
                setUnitModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-sm font-medium hover:bg-black/85"
            >
              <Plus className="w-4 h-4" /> Tambah Unit
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6E73]" />
            <input
              type="text"
              value={invSearch}
              onChange={(e) => setInvSearch(e.target.value)}
              placeholder="Cari model, IMEI 1/2, serial number, atau kode unit..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#E5E5E7] text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>
          <select
            value={invStatusFilter}
            onChange={(e) => setInvStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E5E5E7] text-sm bg-white focus:outline-none"
          >
            <option value="Semua">Semua Status</option>
            {STATUS_STOK_LIST.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <select
            value={invSort}
            onChange={(e) => setInvSort(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E5E5E7] text-sm bg-white focus:outline-none"
          >
            <option value="newest">Terbaru Masuk</option>
            <option value="oldest">Terlama Masuk</option>
            <option value="price-asc">Harga Terendah</option>
            <option value="price-desc">Harga Tertinggi</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white border border-[#E5E5E7] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F5F7] text-xs font-medium text-[#6E6E73] border-b border-[#E5E5E7]">
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">IMEI / Serial</th>
                  <th className="px-4 py-3">BH & Kondisi</th>
                  <th className="px-4 py-3">Kepemilikan</th>
                  <th className="px-4 py-3">Modal / Jual</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E7] text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-[#6E6E73]"
                    >
                      Tidak ada unit yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F5F5F7]/40">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#111111]">
                          {u.model} {u.capacity}
                        </p>
                        <p className="text-xs text-[#6E6E73]">
                          {u.code} • {u.color}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-xs text-[#111111]">
                          {u.imei1}
                        </p>
                        <p className="text-xs text-[#6E6E73]">
                          SN: {u.serialNumber || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-medium text-[#111111]">
                          BH {u.batteryHealth}% • {u.completeness}
                        </p>
                        <p className="text-xs text-[#6E6E73]">
                          {u.physicalCondition}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            u.ownership === 'Milik Toko' ? 'neutral' : 'warning'
                          }
                        >
                          {u.ownership}
                        </Badge>
                        <p className="text-[11px] text-[#6E6E73] mt-1">
                          {u.supplierName || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs text-[#6E6E73]">
                          Modal: {formatRupiah(u.costPrice)}
                        </p>
                        <p className="font-semibold text-[#111111]">
                          {formatRupiah(u.sellPrice)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusVariant(u.status)}>
                          {u.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            title="Checklist QC"
                            onClick={() => {
                              setChecklistUnitId(u.id);
                              setActiveTab('checklist');
                            }}
                            className="p-1.5 rounded-lg hover:bg-[#F5F5F7] text-[#6E6E73] hover:text-[#111111]"
                          >
                            <ClipboardCheck className="w-4 h-4" />
                          </button>
                          <button
                            title="Riwayat Perubahan"
                            onClick={() => setHistoryUnit(u)}
                            className="p-1.5 rounded-lg hover:bg-[#F5F5F7] text-[#6E6E73] hover:text-[#111111]"
                          >
                            <History className="w-4 h-4" />
                          </button>
                          <button
                            title="Edit Unit"
                            onClick={() => {
                              setEditingUnit(u);
                              setUnitModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg hover:bg-[#F5F5F7] text-[#6E6E73] hover:text-[#111111]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            title="Hapus Unit"
                            onClick={() => handleDeleteUnit(u)}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-[#6E6E73] hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // 3. CHECKLIST KONDISI IPHONE
  const renderChecklist = () => {
    const selectedUnit =
      units.find((u) => u.id === checklistUnitId) || units[0] || null;
    const currentChecklist =
      selectedUnit?.checklist || createDefaultChecklist('');

    const updateCheckItem = async (item, status) => {
      if (!selectedUnit) return;
      const updated = {
        ...currentChecklist,
        items: { ...currentChecklist.items, [item]: status },
      };
      await updateDoc(getDocRef('units', selectedUnit.id), {
        checklist: updated,
        ...(item === 'Face ID' ? { faceId: status } : {}),
        ...(item === 'True Tone' ? { trueTone: status } : {}),
      });
    };

    const updateNotes = async (field, val) => {
      if (!selectedUnit) return;
      const updated = { ...currentChecklist, [field]: val };
      await updateDoc(getDocRef('units', selectedUnit.id), {
        checklist: updated,
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
              Checklist Kondisi iPhone
            </h2>
            <p className="text-sm text-[#6E6E73]">
              Pemeriksaan QC mendetail per unit (20 titik pengecekan).
            </p>
          </div>
          <select
            value={selectedUnit?.id || ''}
            onChange={(e) => setChecklistUnitId(e.target.value)}
            className="px-4 py-2 rounded-xl border border-[#E5E5E7] bg-white text-sm font-medium focus:outline-none"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.code} — {u.model} {u.capacity} ({u.imei1.slice(-6)})
              </option>
            ))}
          </select>
        </div>

        {!selectedUnit ? (
          <div className="bg-white border border-[#E5E5E7] rounded-2xl p-10 text-center text-sm text-[#6E6E73]">
            Belum ada unit di stok untuk diperiksa.
          </div>
        ) : (
          <div className="bg-white border border-[#E5E5E7] rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E5E7]">
              <div>
                <h3 className="text-lg font-semibold text-[#111111]">
                  {selectedUnit.model} {selectedUnit.capacity} —{' '}
                  {selectedUnit.color}
                </h3>
                <p className="text-xs text-[#6E6E73] font-mono mt-0.5">
                  IMEI: {selectedUnit.imei1} • SN: {selectedUnit.serialNumber} •
                  BH: {selectedUnit.batteryHealth}%
                </p>
              </div>
              <Badge variant={statusVariant(selectedUnit.status)}>
                {selectedUnit.status}
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CHECKLIST_ITEMS.map((item) => {
                const val = currentChecklist.items?.[item] || 'Tidak Diketahui';
                return (
                  <div
                    key={item}
                    className="flex items-center justify-between p-3 rounded-xl border border-[#E5E5E7] bg-[#F5F5F7]/30"
                  >
                    <span className="text-sm font-medium text-[#111111]">
                      {item}
                    </span>
                    <div className="flex items-center gap-1">
                      {['Normal', 'Bermasalah', 'Tidak Diketahui'].map((opt) => (
                        <button
                          key={opt}
                          onClick={() => updateCheckItem(item, opt)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                            val === opt
                              ? opt === 'Normal'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : opt === 'Bermasalah'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-white text-[#6E6E73] border-[#E5E5E7]'
                          }`}
                        >
                          {opt === 'Tidak Diketahui' ? 'N/A' : opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] mb-1.5">
                  Catatan Pemeriksaan Tambahan
                </label>
                <textarea
                  rows={3}
                  defaultValue={currentChecklist.notes}
                  onBlur={(e) => updateNotes('notes', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E7] text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="Tulis catatan fisik, minus kecil, atau keterangan QC..."
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] mb-1.5">
                  Riwayat Servis & Penggantian Komponen
                </label>
                <textarea
                  rows={3}
                  defaultValue={currentChecklist.serviceHistory}
                  onBlur={(e) => updateNotes('serviceHistory', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E7] text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="Contoh: Belum pernah servis / Ganti baterai original..."
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 4. POS / PENJUALAN
  const POSView = () => {
    const availableUnits = units.filter((u) => u.status === 'Tersedia');
    const [unitId, setUnitId] = useState(availableUnits[0]?.id || '');
    const selectedUnit = availableUnits.find((u) => u.id === unitId);

    const [customerMode, setCustomerMode] = useState('existing'); // existing | new
    const [customerId, setCustomerId] = useState(customers[0]?.id || '');
    const [newCustName, setNewCustName] = useState('');
    const [newCustWa, setNewCustWa] = useState('');
    const [newCustAddr, setNewCustAddr] = useState('');

    const [price, setPrice] = useState(selectedUnit?.sellPrice || 0);
    const [discount, setDiscount] = useState(0);
    const [fee, setFee] = useState(0);
    const [method, setMethod] = useState('Transfer');
    const [payStatus, setPayStatus] = useState('Lunas');
    const [dpAmount, setDpAmount] = useState(0);
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
      if (selectedUnit) {
        setPrice(Number(selectedUnit.sellPrice) || 0);
      }
    }, [unitId]);

    const total = Math.max(0, (Number(price) || 0) - (Number(discount) || 0) + (Number(fee) || 0));
    const paidNow = payStatus === 'Lunas' ? total : Number(dpAmount) || 0;
    const remaining = Math.max(0, total - paidNow);
    const estimatedProfit = selectedUnit
      ? total - (Number(selectedUnit.costPrice) || 0)
      : 0;

    const handleSubmitSale = async (e) => {
      e.preventDefault();
      if (!selectedUnit) {
        showToast('Pilih unit yang tersedia terlebih dahulu.', 'error');
        return;
      }
      if (selectedUnit.status !== 'Tersedia') {
        showToast('Unit ini sudah terjual!', 'error');
        return;
      }
      setSaving(true);
      try {
        let finalCustId = customerId;
        let finalCustName =
          customers.find((c) => c.id === customerId)?.name || 'Pelanggan Umum';
        let finalCustWa =
          customers.find((c) => c.id === customerId)?.whatsapp || '';

        if (customerMode === 'new') {
          if (!newCustName.trim()) {
            showToast('Masukkan nama pelanggan baru.', 'error');
            setSaving(false);
            return;
          }
          const cRef = await addDoc(getColRef('customers'), {
            name: newCustName.trim(),
            whatsapp: newCustWa.trim(),
            address: newCustAddr.trim(),
            notes: 'Ditambahkan dari POS Kasir',
            createdAt: todayISO(),
          });
          finalCustId = cRef.id;
          finalCustName = newCustName.trim();
          finalCustWa = newCustWa.trim();
        }

        const invNumber = `INV-${new Date().getFullYear()}-${String(
          sales.length + 1
        ).padStart(3, '0')}`;
        const wDays = Number(settings.defaultWarrantyDays) || 30;
        const wEnd = new Date();
        wEnd.setDate(wEnd.getDate() + wDays);

        const salePayload = {
          invoiceNumber: invNumber,
          date: todayISO(),
          customerId: finalCustId,
          customerName: finalCustName,
          customerWhatsapp: finalCustWa,
          unitId: selectedUnit.id,
          unitCode: selectedUnit.code,
          model: selectedUnit.model,
          capacity: selectedUnit.capacity,
          color: selectedUnit.color,
          imei1: selectedUnit.imei1,
          condition: selectedUnit.physicalCondition,
          price: Number(price) || 0,
          discount: Number(discount) || 0,
          additionalFee: Number(fee) || 0,
          total,
          costPrice: Number(selectedUnit.costPrice) || 0,
          profit: estimatedProfit,
          paymentMethod: method,
          dpAmount: paidNow,
          remainingAmount: remaining,
          paymentStatus: remaining === 0 ? 'Lunas' : paidNow > 0 ? 'DP' : 'Belum Lunas',
          warrantyDays: wDays,
          warrantyEnd: wEnd.toISOString().split('T')[0],
          notes,
        };

        const saleRef = await addDoc(getColRef('sales'), salePayload);

        // Update status unit -> Terjual
        await updateDoc(getDocRef('units', selectedUnit.id), {
          status: 'Terjual',
          history: [
            ...(selectedUnit.history || []),
            {
              date: todayISO(),
              text: `Unit terjual (${invNumber}) ke ${finalCustName}`,
            },
          ],
        });

        // Catat arus kas riil yang benar-benar diterima
        if (paidNow > 0) {
          await addDoc(getColRef('finances'), {
            date: todayISO(),
            type: 'Pemasukan',
            category: 'Penjualan iPhone',
            amount: paidNow,
            description: `${
              remaining === 0 ? 'Pelunasan' : 'DP'
            } ${invNumber} (${selectedUnit.model})`,
          });
        }

        await logActivity(
          'Penjualan Baru',
          `${invNumber} - ${selectedUnit.model} ke ${finalCustName}`
        );

        showToast(`Transaksi ${invNumber} berhasil disimpan!`);
        setInvoiceSale({ id: saleRef.id, ...salePayload });
      } catch (err) {
        console.error(err);
        showToast('Terjadi kesalahan saat menyimpan transaksi.', 'error');
      } finally {
        setSaving(false);
      }
    };

    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
            Kasir / Transaksi Penjualan
          </h2>
          <p className="text-sm text-[#6E6E73]">
            Pilih unit tersedia, otomatis membuat invoice & garansi.
          </p>
        </div>

        <form
          onSubmit={handleSubmitSale}
          className="grid grid-cols-1 lg:grid-cols-3 gap-5"
        >
          <div className="lg:col-span-2 space-y-5">
            {/* Unit Selection */}
            <div className="bg-white border border-[#E5E5E7] rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-[#111111]">
                1. Pilih Unit Tersedia
              </h3>
              {availableUnits.length === 0 ? (
                <p className="text-sm text-rose-600">
                  Tidak ada unit berstatus Tersedia saat ini.
                </p>
              ) : (
                <select
                  value={unitId}
                  onChange={(e) => setUnitId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E7] text-sm bg-white focus:outline-none focus:border-[#111111]"
                >
                  {availableUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.code} — {u.model} {u.capacity} ({u.color}) | IMEI{' '}
                      {u.imei1} | {formatRupiah(u.sellPrice)}
                    </option>
                  ))}
                </select>
              )}
              {selectedUnit && (
                <div className="p-3.5 rounded-xl bg-[#F5F5F7] text-xs text-[#6E6E73] grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <span className="block">Battery Health</span>
                    <strong className="text-[#111111]">
                      {selectedUnit.batteryHealth}%
                    </strong>
                  </div>
                  <div>
                    <span className="block">Kondisi</span>
                    <strong className="text-[#111111]">
                      {selectedUnit.physicalCondition}
                    </strong>
                  </div>
                  <div>
                    <span className="block">Kepemilikan</span>
                    <strong className="text-[#111111]">
                      {selectedUnit.ownership}
                    </strong>
                  </div>
                  <div>
                    <span className="block">Harga Modal</span>
                    <strong className="text-[#111111]">
                      {formatRupiah(selectedUnit.costPrice)}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            {/* Customer Selection */}
            <div className="bg-white border border-[#E5E5E7] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#111111]">
                  2. Data Pelanggan
                </h3>
                <div className="flex bg-[#F5F5F7] p-0.5 rounded-lg border border-[#E5E5E7]">
                  <button
                    type="button"
                    onClick={() => setCustomerMode('existing')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      customerMode === 'existing'
                        ? 'bg-white text-[#111111] shadow-xs'
                        : 'text-[#6E6E73]'
                    }`}
                  >
                    Pelanggan Lama
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomerMode('new')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      customerMode === 'new'
                        ? 'bg-white text-[#111111] shadow-xs'
                        : 'text-[#6E6E73]'
                    }`}
                  >
                    + Pelanggan Baru
                  </button>
                </div>
              </div>

              {customerMode === 'existing' ? (
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E7] text-sm bg-white focus:outline-none"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.whatsapp}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Nama Lengkap"
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-[#E5E5E7] text-sm"
                  />
                  <input
                    type="text"
                    placeholder="No WhatsApp (628...)"
                    value={newCustWa}
                    onChange={(e) => setNewCustWa(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-[#E5E5E7] text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Alamat"
                    value={newCustAddr}
                    onChange={(e) => setNewCustAddr(e.target.value)}
                    className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#E5E5E7] text-sm"
                  />
                </div>
              )}
            </div>

            {/* Pricing & Payment */}
            <div className="bg-white border border-[#E5E5E7] rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-[#111111]">
                3. Pembayaran
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#6E6E73] mb-1">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E5E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E6E73] mb-1">
                    Diskon (Rp)
                  </label>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E5E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E6E73] mb-1">
                    Biaya Tambahan (Rp)
                  </label>
                  <input
                    type="number"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E5E7] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#6E6E73] mb-1">
                    Metode Pembayaran
                  </label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E5E7] text-sm bg-white"
                  >
                    <option value="Transfer">Transfer Bank</option>
                    <option value="Tunai">Tunai</option>
                    <option value="QRIS">QRIS</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#6E6E73] mb-1">
                    Status Pembayaran
                  </label>
                  <select
                    value={payStatus}
                    onChange={(e) => setPayStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E5E7] text-sm bg-white"
                  >
                    <option value="Lunas">Lunas</option>
                    <option value="DP">DP / Cicil</option>
                    <option value="Belum Lunas">Belum Lunas</option>
                  </select>
                </div>
                {payStatus === 'DP' && (
                  <div>
                    <label className="block text-xs text-[#6E6E73] mb-1">
                      Nominal DP (Rp)
                    </label>
                    <input
                      type="number"
                      value={dpAmount}
                      onChange={(e) => setDpAmount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5E5E7] text-sm"
                    />
                  </div>
                )}
              </div>

              <textarea
                rows={2}
                placeholder="Catatan transaksi (misal: bonus softcase, tempered glass)..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E7] text-sm"
              />
            </div>
          </div>

          {/* Summary Card */}
          <div className="bg-white border border-[#E5E5E7] rounded-2xl p-5 h-fit space-y-4">
            <h3 className="text-sm font-semibold text-[#111111] pb-3 border-b border-[#E5E5E7]">
              Ringkasan Transaksi
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#6E6E73]">Harga Unit</span>
                <span>{formatRupiah(price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6E73]">Diskon</span>
                <span className="text-rose-600">-{formatRupiah(discount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6E73]">Biaya Tambahan</span>
                <span>{formatRupiah(fee)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E5E5E7] text-base font-semibold text-[#111111]">
                <span>Total Tagihan</span>
                <span>{formatRupiah(total)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6E6E73]">Dibayar Sekarang</span>
                <span className="font-medium text-emerald-700">
                  {formatRupiah(paidNow)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6E6E73]">Sisa Pembayaran</span>
                <span className="font-medium text-rose-600">
                  {formatRupiah(remaining)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F5F7] flex justify-between items-center mt-2">
                <span className="text-xs font-medium text-[#6E6E73]">
                  Estimasi Laba Bersih
                </span>
                <span className="text-sm font-semibold text-emerald-700">
                  {formatRupiah(estimatedProfit)}
                </span>
              </div>
            </div>
            <button
              type="submit"
              disabled={saving || !selectedUnit}
              className="w-full py-3 rounded-xl bg-[#111111] text-white text-sm font-medium hover:bg-black/85 disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan & Buat Invoice'}
            </button>
          </div>
        </form>
      </div>
    );
  };

  // 5. SUPPLIERS
  const renderSuppliers = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
            Manajemen Supplier
          </h2>
          <p className="text-sm text-[#6E6E73]">
            Database supplier & pemisahan stok milik toko vs konsinyasi.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingSupplier(null);
            setSupplierModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Tambah Supplier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suppliers.map((sp) => {
          const spUnits = units.filter((u) => u.supplierId === sp.id);
          const totalBeli = spUnits.reduce(
            (s, u) => s + (Number(u.costPrice) || 0),
            0
          );
          const ownedCount = spUnits.filter(
            (u) => u.ownership === 'Milik Toko'
          ).length;
          const consignCount = spUnits.filter(
            (u) => u.ownership !== 'Milik Toko'
          ).length;
          return (
            <div
              key={sp.id}
              className="bg-white border border-[#E5E5E7] rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-[#111111]">{sp.name}</h3>
                  <p className="text-xs text-[#6E6E73]">{sp.whatsapp}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditingSupplier(sp);
                      setSupplierModalOpen(true);
                    }}
                    className="p-1.5 rounded-lg hover:bg-[#F5F5F7] text-[#6E6E73]"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      await deleteDoc(getDocRef('suppliers', sp.id));
                      showToast('Supplier dihapus.');
                    }}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-[#6E6E73] hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#6E6E73]">{sp.address}</p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E5E5E7] text-xs">
                <div>
                  <span className="text-[#6E6E73] block">Total Beli</span>
                  <strong className="text-[#111111]">
                    {formatRupiah(totalBeli)}
                  </strong>
                </div>
                <div>
                  <span className="text-[#6E6E73] block">Milik Toko / Kons.</span>
                  <strong className="text-[#111111]">
                    {ownedCount} / {consignCount} unit
                  </strong>
                </div>
                <div>
                  <span className="text-[#6E6E73] block">Utang Supplier</span>
                  <strong className="text-rose-600">
                    {formatRupiah(sp.utang || 0)}
                  </strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // 6. CUSTOMERS
  const renderCustomers = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
            Database Pelanggan
          </h2>
          <p className="text-sm text-[#6E6E73]">
            Riwayat pembelian dan kontak pelanggan.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingCustomer(null);
            setCustomerModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Tambah Pelanggan
        </button>
      </div>

      <div className="bg-white border border-[#E5E5E7] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F5F7] text-xs font-medium text-[#6E6E73] border-b border-[#E5E5E7]">
                <th className="px-4 py-3">Nama Pelanggan</th>
                <th className="px-4 py-3">No. WhatsApp</th>
                <th className="px-4 py-3">Alamat</th>
                <th className="px-4 py-3">Total Transaksi</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7] text-sm">
              {customers.map((c) => {
                const cSales = sales.filter((s) => s.customerId === c.id);
                const cTotal = cSales.reduce(
                  (sum, s) => sum + (Number(s.total) || 0),
                  0
                );
                return (
                  <tr key={c.id} className="hover:bg-[#F5F5F7]/40">
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      {c.name}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6E6E73]">
                      {c.whatsapp}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6E6E73]">
                      {c.address}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-[#111111]">
                        {formatRupiah(cTotal)}
                      </span>{' '}
                      <span className="text-xs text-[#6E6E73]">
                        ({cSales.length}x)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          setEditingCustomer(c);
                          setCustomerModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg hover:bg-[#F5F5F7] text-[#6E6E73]"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          await deleteDoc(getDocRef('customers', c.id));
                          showToast('Pelanggan dihapus.');
                        }}
                        className="p-1.5 rounded-lg hover:bg-rose-50 text-[#6E6E73] hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // 7. INVOICES
  const renderInvoices = () => (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
          Daftar Invoice
        </h2>
        <p className="text-sm text-[#6E6E73]">
          Cetak PDF atau bagikan invoice resmi ke WhatsApp pelanggan.
        </p>
      </div>
      <div className="bg-white border border-[#E5E5E7] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F5F7] text-xs font-medium text-[#6E6E73] border-b border-[#E5E5E7]">
                <th className="px-4 py-3">No. Invoice</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Total / Sisa</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7] text-sm">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-[#F5F5F7]/40">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-[#111111]">
                    {s.invoiceNumber}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6E6E73]">
                    {formatTanggalIndo(s.date)}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#111111]">
                    {s.customerName}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6E6E73]">
                    {s.model} {s.capacity}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#111111]">
                      {formatRupiah(s.total)}
                    </p>
                    {s.remainingAmount > 0 && (
                      <p className="text-[11px] text-rose-600">
                        Sisa: {formatRupiah(s.remainingAmount)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusVariant(s.paymentStatus)}>
                      {s.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setInvoiceSale(s)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F5F7] hover:bg-[#E5E5E7] text-xs font-medium text-[#111111]"
                    >
                      <Eye className="w-3.5 h-3.5" /> Lihat & Cetak
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // 8. WARRANTIES
  const renderWarranties = () => {
    const q = warrantySearch.toLowerCase();
    const filtered = sales.filter(
      (s) =>
        !q ||
        (s.imei1 || '').includes(q) ||
        (s.invoiceNumber || '').toLowerCase().includes(q) ||
        (s.customerName || '').toLowerCase().includes(q)
    );

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
              Manajemen Garansi & Klaim
            </h2>
            <p className="text-sm text-[#6E6E73]">
              Cek status garansi dengan cepat berdasarkan IMEI atau No. Invoice.
            </p>
          </div>
          <button
            onClick={() => setClaimModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Catat Klaim Baru
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E6E73]" />
          <input
            type="text"
            value={warrantySearch}
            onChange={(e) => setWarrantySearch(e.target.value)}
            placeholder="Cari garansi via IMEI, nomor invoice, atau nama pelanggan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5E5E7] bg-white text-sm focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div className="bg-white border border-[#E5E5E7] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F5F7] text-xs font-medium text-[#6E6E73] border-b border-[#E5E5E7]">
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">Unit / IMEI</th>
                  <th className="px-4 py-3">Masa Berlaku</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E7] text-sm">
                {filtered.map((s) => {
                  const active = new Date(s.warrantyEnd) >= new Date();
                  return (
                    <tr key={s.id}>
                      <td className="px-4 py-3 font-mono text-xs">
                        {s.invoiceNumber}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {s.customerName}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {s.model} {s.capacity}
                        <span className="block font-mono text-[#6E6E73]">
                          {s.imei1}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6E6E73]">
                        {formatTanggalIndo(s.date)} s/d{' '}
                        {formatTanggalIndo(s.warrantyEnd)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={active ? 'success' : 'danger'}>
                          {active ? 'Aktif' : 'Berakhir'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Klaim List */}
        <div className="bg-white border border-[#E5E5E7] rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#111111]">
            Riwayat Klaim Garansi
          </h3>
          {claims.length === 0 ? (
            <p className="text-sm text-[#6E6E73]">Belum ada klaim garansi.</p>
          ) : (
            <div className="space-y-3">
              {claims.map((cl) => (
                <div
                  key={cl.id}
                  className="p-4 rounded-xl border border-[#E5E5E7] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#111111]">
                      {cl.unitModel} — {cl.customerName}
                    </p>
                    <p className="text-xs text-[#6E6E73]">
                      {cl.invoiceNumber} • {formatTanggalIndo(cl.date)} •
                      Keluhan: {cl.complaint}
                    </p>
                  </div>
                  <select
                    value={cl.status}
                    onChange={async (e) => {
                      await updateDoc(getDocRef('claims', cl.id), {
                        status: e.target.value,
                      });
                      showToast('Status klaim diperbarui.');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[#E5E5E7] text-xs font-medium bg-white"
                  >
                    {['Menunggu', 'Diproses', 'Selesai', 'Ditolak'].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // 9. FINANCES
  const renderFinances = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
            Manajemen Keuangan
          </h2>
          <p className="text-sm text-[#6E6E73]">
            Arus kas riil, laba kotor, laba bersih, piutang & utang supplier.
          </p>
        </div>
        <button
          onClick={() => setFinanceModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Catat Kas
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
          <p className="text-xs text-[#6E6E73]">Arus Kas Masuk</p>
          <p className="text-lg font-semibold text-emerald-700 mt-1">
            {formatRupiah(metrics.totalCashIn)}
          </p>
        </div>
        <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
          <p className="text-xs text-[#6E6E73]">Total Pengeluaran</p>
          <p className="text-lg font-semibold text-rose-600 mt-1">
            {formatRupiah(metrics.totalExpenses)}
          </p>
        </div>
        <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
          <p className="text-xs text-[#6E6E73]">Saldo Arus Kas Bersih</p>
          <p className="text-lg font-semibold text-[#111111] mt-1">
            {formatRupiah(metrics.cashFlow)}
          </p>
        </div>
        <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
          <p className="text-xs text-[#6E6E73]">Utang Supplier</p>
          <p className="text-lg font-semibold text-amber-700 mt-1">
            {formatRupiah(metrics.totalSupplierDebt)}
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#E5E5E7] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F5F7] text-xs font-medium text-[#6E6E73] border-b border-[#E5E5E7]">
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Keterangan</th>
                <th className="px-4 py-3 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7] text-sm">
              {[...finances]
                .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
                .map((f) => (
                  <tr key={f.id}>
                    <td className="px-4 py-3 text-xs text-[#6E6E73]">
                      {formatTanggalIndo(f.date)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={f.type === 'Pemasukan' ? 'success' : 'danger'}
                      >
                        {f.type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {f.category}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6E6E73]">
                      {f.description}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-semibold ${
                        f.type === 'Pemasukan'
                          ? 'text-emerald-700'
                          : 'text-rose-600'
                      }`}
                    >
                      {f.type === 'Pemasukan' ? '+' : '-'}
                      {formatRupiah(f.amount)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // 10. REPORTS
  const renderReports = () => {
    const filteredSales = sales.filter((s) => {
      if (reportStart && s.date < reportStart) return false;
      if (reportEnd && s.date > reportEnd) return false;
      return true;
    });

    const byModel = {};
    filteredSales.forEach((s) => {
      if (!byModel[s.model]) {
        byModel[s.model] = { model: s.model, qty: 0, omzet: 0, profit: 0 };
      }
      byModel[s.model].qty += 1;
      byModel[s.model].omzet += Number(s.total) || 0;
      byModel[s.model].profit += Number(s.profit) || 0;
    });
    const modelStats = Object.values(byModel).sort(
      (a, b) => b.profit - a.profit
    );

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
              Laporan & Analisis Bisnis
            </h2>
            <p className="text-sm text-[#6E6E73]">
              Keuntungan per model, produk terlaris & performa periode.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E5E5E7] text-sm font-medium"
            >
              <Printer className="w-4 h-4" /> Cetak PDF
            </button>
            <button
              onClick={() => {
                exportToCS
