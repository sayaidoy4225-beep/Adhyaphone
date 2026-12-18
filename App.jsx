import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Smartphone,
  ClipboardCheck,
  Users,
  ShoppingCart,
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
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Menu,
  X,
  LogOut,
  History,
  PackageCheck,
  Database,
  RefreshCw,
  UserCheck,
  CreditCard,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Filter
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';

const STORAGE_KEY = 'adhya_phone_db_v1';

const STATUS_STOK_LIST = [
  'Tersedia',
  'Dipesan',
  'Terjual',
  'Retur',
  'Servis',
  'Konsinyasi'
];

const KEPEMILIKAN_LIST = [
  'Milik Toko',
  'Milik Supplier',
  'Barang Konsinyasi'
];

const QC_ITEMS = [
  { key: 'faceId', label: 'Face ID' },
  { key: 'touchscreen', label: 'Touchscreen' },
  { key: 'trueTone', label: 'True Tone' },
  { key: 'frontCam', label: 'Kamera Depan' },
  { key: 'backCam', label: 'Kamera Belakang' },
  { key: 'flash', label: 'Flash' },
  { key: 'speaker', label: 'Speaker' },
  { key: 'mic', label: 'Mikrofon' },
  { key: 'wifi', label: 'Wi-Fi' },
  { key: 'bluetooth', label: 'Bluetooth' },
  { key: 'signal', label: 'Sinyal' },
  { key: 'simCard', label: 'SIM Card' },
  { key: 'charging', label: 'Charging' },
  { key: 'wirelessCharging', label: 'Wireless Charging' },
  { key: 'batteryHealth', label: 'Battery Health' },
  { key: 'screenCond', label: 'Kondisi Layar' },
  { key: 'bodyCond', label: 'Kondisi Body' },
  { key: 'buttons', label: 'Tombol Fisik' },
  { key: 'icloudStatus', label: 'Status iCloud' },
  { key: 'activationStatus', label: 'Status Aktivasi' },
  { key: 'serviceHistory', label: 'Riwayat Servis & Komponen' }
];

const DEFAULT_SETTINGS = {
  storeName: 'Adhya Phone',
  storeTagline: 'Pusat Jual Beli iPhone Second Bergaransi',
  address: 'Jl. Raya Soreang - Ciwidey, Bandung, Jawa Barat',
  whatsapp: '6281234567890',
  defaultWarrantyDays: 30,
  warrantyTerms:
    '1. Garansi mencakup kendala mesin dan fungsi utama sesuai nota.\n' +
    '2. Garansi batal jika segel rusak, terkena cairan, jatuh/terbentur, atau iCloud terkait akun pribadi.\n' +
    '3. Proses klaim wajib menyertakan nomor invoice dan unit beserta dus/kelengkapan bila ada.'
};

const formatRupiah = (amount) => {
  const num = Number(amount || 0);
  return 'Rp ' + Math.round(num).toLocaleString('id-ID');
};

const formatDateID = (isoOrDate) => {
  if (!isoOrDate) return '-';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
};

const formatShortDate = (isoOrDate) => {
  if (!isoOrDate) return '-';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const toIsoDateInput = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
};

const createDefaultChecklist = (overrides = {}) => {
  const base = {};
  QC_ITEMS.forEach((item) => {
    base[item.key] = overrides[item.key] || 'Normal';
  });
  return base;
};

const INITIAL_DB = {
  settings: DEFAULT_SETTINGS,
  users: [
    { id: 'u-1', name: 'Admin Adhya', role: 'Admin', pin: '1234', active: true },
    { id: 'u-2', name: 'Kasir Toko', role: 'Karyawan', pin: '0000', active: true }
  ],
  suppliers: [
    {
      id: 'sup-1',
      name: 'Bima Jaya Cellular',
      whatsapp: '628122000111',
      address: 'Jl. Otto Iskandar Dinata, Bandung',
      notes: 'Supplier unit ex-iBox dan inter resmi',
      payables: 0
    },
    {
      id: 'sup-2',
      name: 'Raka Konsinyasi',
      whatsapp: '628579000222',
      address: 'Cibiru, Kota Bandung',
      notes: 'Titip jual unit konsinyasi bagi hasil',
      payables: 4200000
    }
  ],
  customers: [
    {
      id: 'cust-1',
      name: 'Fajar Pratama',
      whatsapp: '6281321004455',
      address: 'Ciwidey, Kab. Bandung',
      notes: 'Pelanggan tetap, suka unit mulus fullset'
    },
    {
      id: 'cust-2',
      name: 'Nadia Kusuma',
      whatsapp: '6282118889900',
      address: 'Soreang, Kab. Bandung',
      notes: 'Pembeli cicilan/DP toko'
    }
  ],
  units: [
    {
      id: 'UNIT-1001',
      brand: 'Apple',
      model: 'iPhone 13',
      storage: '128GB',
      color: 'Midnight',
      imei1: '358471092817361',
      imei2: '358471092817362',
      serialNumber: 'F2LXL901P912',
      batteryHealth: 89,
      physicalCondition: 'Mulus 98%',
      accessories: 'Unit + Kabel + Box',
      faceId: 'Normal',
      trueTone: 'Normal',
      qcNotes: 'Semua fungsi normal, kamera jernih, baterai awet.',
      photoUrl: '',
      costPrice: 6450000,
      sellPrice: 7350000,
      purchaseDate: toIsoDateInput(-6),
      supplierId: 'sup-1',
      supplierName: 'Bima Jaya Cellular',
      ownership: 'Milik Toko',
      status: 'Tersedia',
      history: [
        {
          date: toIsoDateInput(-6),
          note: 'Unit masuk stok dari Bima Jaya Cellular (Modal Rp 6.450.000)'
        }
      ]
    },
    {
      id: 'UNIT-1002',
      brand: 'Apple',
      model: 'iPhone 14 Pro',
      storage: '256GB',
      color: 'Space Black',
      imei1: '359918273645109',
      imei2: '359918273645110',
      serialNumber: 'H9K2M441X021',
      batteryHealth: 91,
      physicalCondition: 'Like New 99%',
      accessories: 'Fullset Ori',
      faceId: 'Normal',
      trueTone: 'Normal',
      qcNotes: 'ProMotion 120Hz mulus, tanpa lecet berarti.',
      photoUrl: '',
      costPrice: 10200000,
      sellPrice: 11500000,
      purchaseDate: toIsoDateInput(-4),
      supplierId: 'sup-1',
      supplierName: 'Bima Jaya Cellular',
      ownership: 'Milik Toko',
      status: 'Tersedia',
      history: [
        {
          date: toIsoDateInput(-4),
          note: 'Unit masuk stok dari Bima Jaya Cellular (Modal Rp 10.200.000)'
        }
      ]
    },
    {
      id: 'UNIT-1003',
      brand: 'Apple',
      model: 'iPhone 12',
      storage: '128GB',
      color: 'Blue',
      imei1: '354819203948571',
      imei2: '354819203948572',
      serialNumber: 'C7P1Q882N334',
      batteryHealth: 86,
      physicalCondition: 'Lecet pemakaian 94%',
      accessories: 'Unit Only',
      faceId: 'Normal',
      trueTone: 'Normal',
      qcNotes: 'Ada dent halus di bezel bawah, fungsi aman.',
      photoUrl: '',
      costPrice: 4200000,
      sellPrice: 4850000,
      purchaseDate: toIsoDateInput(-12),
      supplierId: 'sup-2',
      supplierName: 'Raka Konsinyasi',
      ownership: 'Barang Konsinyasi',
      status: 'Konsinyasi',
      history: [
        {
          date: toIsoDateInput(-12),
          note: 'Unit konsinyasi masuk dari Raka Konsinyasi'
        }
      ]
    },
    {
      id: 'UNIT-1004',
      brand: 'Apple',
      model: 'iPhone 13 Pro',
      storage: '128GB',
      color: 'Sierra Blue',
      imei1: '356718293041526',
      imei2: '356718293041527',
      serialNumber: 'D8M4R551K772',
      batteryHealth: 88,
      physicalCondition: 'Mulus 97%',
      accessories: 'Unit + Kabel',
      faceId: 'Normal',
      trueTone: 'Normal',
      qcNotes: 'Sudah terjual ke Fajar Pratama.',
      photoUrl: '',
      costPrice: 7800000,
      sellPrice: 8900000,
      purchaseDate: toIsoDateInput(-10),
      supplierId: 'sup-1',
      supplierName: 'Bima Jaya Cellular',
      ownership: 'Milik Toko',
      status: 'Terjual',
      history: [
        { date: toIsoDateInput(-10), note: 'Unit masuk stok' },
        { date: toIsoDateInput(-2), note: 'Terjual via INV-2026-001' }
      ]
    }
  ],
  sales: [
    {
      id: 'SALE-001',
      invoiceNumber: 'INV-2026-001',
      date: toIsoDateInput(-2),
      customerId: 'cust-1',
      customerName: 'Fajar Pratama',
      customerWhatsapp: '6281321004455',
      customerAddress: 'Ciwidey, Kab. Bandung',
      unitId: 'UNIT-1004',
      unitSummary: 'Apple iPhone 13 Pro 128GB Sierra Blue',
      imei: '356718293041526',
      conditionSummary: 'Mulus 97% | BH 88% | Face ID Normal | True Tone Normal',
      costPrice: 7800000,
      sellPrice: 8900000,
      discount: 100000,
      extraFee: 0,
      totalAmount: 8800000,
      dpAmount: 8800000,
      paidAmount: 8800000,
      remainingBalance: 0,
      paymentMethod: 'Transfer Bank',
      paymentStatus: 'Lunas',
      notes: 'Bonus tempered glass & case',
      warrantyDays: 30,
      warrantyEndDate: toIsoDateInput(28)
    },
    {
      id: 'SALE-002',
      invoiceNumber: 'INV-2026-002',
      date: toIsoDateInput(0),
      customerId: 'cust-2',
      customerName: 'Nadia Kusuma',
      customerWhatsapp: '6282118889900',
      customerAddress: 'Soreang, Kab. Bandung',
      unitId: 'UNIT-1005',
      unitSummary: 'Apple iPhone 11 128GB Black',
      imei: '351234567890123',
      conditionSummary: 'Mulus 96% | BH 87% | Face ID Normal | True Tone Normal',
      costPrice: 3600000,
      sellPrice: 4300000,
      discount: 0,
      extraFee: 0,
      totalAmount: 4300000,
      dpAmount: 2300000,
      paidAmount: 2300000,
      remainingBalance: 2000000,
      paymentMethod: 'Transfer Bank',
      paymentStatus: 'DP / Belum Lunas',
      notes: 'Sisa pelunasan dijanjikan 7 hari',
      warrantyDays: 30,
      warrantyEndDate: toIsoDateInput(30)
    }
  ],
  finances: [
    {
      id: 'FIN-1',
      type: 'Pemasukan',
      category: 'Penjualan iPhone',
      amount: 8800000,
      date: toIsoDateInput(-2),
      description: 'Pembayaran lunas INV-2026-001 (Fajar Pratama)',
      refId: 'INV-2026-001'
    },
    {
      id: 'FIN-2',
      type: 'Pemasukan',
      category: 'Penjualan iPhone',
      amount: 2300000,
      date: toIsoDateInput(0),
      description: 'DP transaksi INV-2026-002 (Nadia Kusuma)',
      refId: 'INV-2026-002'
    },
    {
      id: 'FIN-3',
      type: 'Pengeluaran',
      category: 'Pembelian Stok',
      amount: 16650000,
      date: toIsoDateInput(-6),
      description: 'Pembelian unit stok milik toko (UNIT-1001 & UNIT-1002)',
      refId: 'STOK'
    },
    {
      id: 'FIN-4',
      type: 'Pengeluaran',
      category: 'Biaya Operasional',
      amount: 350000,
      date: toIsoDateInput(-1),
      description: 'Plastik bubble, plastik packing, dan listrik toko',
      refId: 'OPS'
    }
  ],
  claims: [
    {
      id: 'CLM-1',
      invoiceNumber: 'INV-2026-001',
      customerName: 'Fajar Pratama',
      unitSummary: 'Apple iPhone 13 Pro 128GB Sierra Blue',
      imei: '356718293041526',
      date: toIsoDateInput(-1),
      complaint: 'Cek speaker bawah saat volume maksimal',
      status: 'Selesai',
      resolution: 'Sudah dibersihkan mesh speaker, suara normal kembali'
    }
  ],
  auditLogs: [
    {
      id: 'LOG-1',
      time: new Date().toISOString(),
      user: 'Admin Adhya',
      action: 'Inisialisasi sistem Adhya Phone'
    }
  ],
  stockOpname: []
};

const exportToCSV = (filename, headers, rows) => {
  try {
    const safeCell = (val) => {
      const text = String(val === undefined || val === null ? '' : val).replace(
        /"/g,
        '""'
      );
      return '"' + text + '"';
    };
    const csvContent = [
      headers.map(safeCell).join(','),
      ...rows.map((r) => r.map(safeCell).join(','))
    ].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Export CSV gagal:', err);
  }
};

const Badge = ({ text, tone = 'neutral' }) => {
  const map = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    info: 'bg-sky-50 text-sky-700 border-sky-200',
    neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200'
  };
  const cls = map[tone] || map.neutral;
  return (
    <span
      className={
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ' +
        cls
      }
    >
      {text}
    </span>
  );
};

const getStatusTone = (status) => {
  if (status === 'Tersedia' || status === 'Lunas' || status === 'Aktif' || status === 'Selesai') {
    return 'success';
  }
  if (
    status === 'Dipesan' ||
    status === 'Konsinyasi' ||
    status === 'DP / Belum Lunas' ||
    status === 'Menunggu' ||
    status === 'Diproses' ||
    status === 'Servis'
  ) {
    return 'warning';
  }
  if (status === 'Retur' || status === 'Ditolak' || status === 'Berakhir') {
    return 'danger';
  }
  return 'info';
};

export default function App() {
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_DB,
          ...parsed,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) }
        };
      }
    } catch (e) {
      console.error('Gagal baca storage:', e);
    }
    return INITIAL_DB;
  });

  const [currentUser, setCurrentUser] = useState(null);
  const [loginName, setLoginName] = useState('Admin Adhya');
  const [loginPin, setLoginPin] = useState('1234');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  // Inventory state
  const [invSearch, setInvSearch] = useState('');
  const [invModelFilter, setInvModelFilter] = useState('ALL');
  const [invStorageFilter, setInvStorageFilter] = useState('ALL');
  const [invStatusFilter, setInvStatusFilter] = useState('ALL');
  const [invSort, setInvSort] = useState('newest');
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [editingUnitId, setEditingUnitId] = useState(null);
  const [unitError, setUnitError] = useState('');
  const [unitForm, setUnitForm] = useState({
    brand: 'Apple',
    model: 'iPhone 13',
    storage: '128GB',
    color: 'Midnight',
    imei1: '',
    imei2: '',
    serialNumber: '',
    batteryHealth: 90,
    physicalCondition: 'Mulus 98%',
    accessories: 'Unit + Kabel + Box',
    faceId: 'Normal',
    trueTone: 'Normal',
    qcNotes: '',
    photoUrl: '',
    costPrice: '',
    sellPrice: '',
    purchaseDate: toIsoDateInput(0),
    supplierId: 'sup-1',
    ownership: 'Milik Toko',
    status: 'Tersedia'
  });

  // QC checklist state
  const [selectedQcUnitId, setSelectedQcUnitId] = useState('');
  const [qcDraft, setQcDraft] = useState(createDefaultChecklist());
  const [qcNotesDraft, setQcNotesDraft] = useState('');
  const [qcPhotoDraft, setQcPhotoDraft] = useState('');
  const [qcSavedBanner, setQcSavedBanner] = useState('');

  // Supplier state
  const [supplierForm, setSupplierForm] = useState({
    name: '',
    whatsapp: '',
    address: '',
    notes: '',
    payables: ''
  });

  // Sales / POS state
  const [saleUnitId, setSaleUnitId] = useState('');
  const [saleCustomerId, setSaleCustomerId] = useState('cust-1');
  const [newCustName, setNewCustName] = useState('');
  const [newCustWa, setNewCustWa] = useState('');
  const [newCustAddr, setNewCustAddr] = useState('');
  const [salePriceInput, setSalePriceInput] = useState('');
  const [discountInput, setDiscountInput] = useState('0');
  const [extraFeeInput, setExtraFeeInput] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
  const [dpInput, setDpInput] = useState('');
  const [saleNotes, setSaleNotes] = useState('');
  const [warrantyDaysInput, setWarrantyDaysInput] = useState(30);
  const [saleMessage, setSaleMessage] = useState({ type: '', text: '' });

  // Customer state
  const [custSearch, setCustSearch] = useState('');
  const [custForm, setCustForm] = useState({
    name: '',
    whatsapp: '',
    address: '',
    notes: ''
  });

  // Invoice modal/selected state
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');

  // Warranty state
  const [warrantySearch, setWarrantySearch] = useState('');
  const [claimForm, setClaimForm] = useState({
    invoiceNumber: '',
    complaint: '',
    status: 'Menunggu',
    resolution: ''
  });

  // Finance state
  const [finForm, setFinForm] = useState({
    type: 'Pengeluaran',
    category: 'Biaya Operasional',
    amount: '',
    date: toIsoDateInput(0),
    description: ''
  });

  // Report date filter
  const [reportStart, setReportStart] = useState(toIsoDateInput(-30));
  const [reportEnd, setReportEnd] = useState(toIsoDateInput(0));
  const [chartPeriod, setChartPeriod] = useState('harian');

  // Stock opname state
  const [opnameNotes, setOpnameNotes] = useState('');
  const [opnameCheckedIds, setOpnameCheckedIds] = useState([]);

  // Settings state
  const [settingsDraft, setSettingsDraft] = useState(db.settings);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error('Gagal simpan storage:', e);
    }
  }, [db]);

  useEffect(() => {
    setSettingsDraft(db.settings);
    setWarrantyDaysInput(db.settings.defaultWarrantyDays || 30);
  }, [db.settings]);

  const addAudit = (action, actorName) => {
    const actor = actorName || (currentUser ? currentUser.name : 'Sistem');
    setDb((prev) => ({
      ...prev,
      auditLogs: [
        {
          id: 'LOG-' + Date.now(),
          time: new Date().toISOString(),
          user: actor,
          action: action
        },
        ...prev.auditLogs
      ]
    }));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const found = db.users.find(
      (u) =>
        u.name.toLowerCase() === loginName.trim().toLowerCase() &&
        u.pin === loginPin.trim() &&
        u.active
    );
    if (!found) {
      setLoginError('Nama pengguna atau PIN tidak cocok.');
      return;
    }
    setCurrentUser(found);
    setLoginError('');
    addAudit('Login ke sistem (' + found.role + ')', found.name);
  };

  const handleDemoAdminLogin = () => {
    const admin = db.users[0];
    setCurrentUser(admin);
    setLoginError('');
    addAudit('Masuk via akun demo Admin', admin.name);
  };

  // Calculations (strictly excluding supplier/consignment from store stock capital)
  const metrics = useMemo(() => {
    const availableUnits = db.units.filter((u) => u.status === 'Tersedia');
    const soldUnits = db.units.filter((u) => u.status === 'Terjual');

    const storeStockCapital = db.units
      .filter((u) => u.ownership === 'Milik Toko' && u.status !== 'Terjual')
      .reduce((sum, u) => sum + Number(u.costPrice || 0), 0);

    const totalRevenue = db.sales.reduce(
      (sum, s) => sum + Number(s.totalAmount || 0),
      0
    );

    const grossProfit = db.sales.reduce((sum, s) => {
      const unitProfit =
        Number(s.totalAmount || 0) - Number(s.costPrice || 0);
      return sum + unitProfit;
    }, 0);

    const totalExpenses = db.finances
      .filter((f) => f.type === 'Pengeluaran')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);

    const nonStockExpenses = db.finances
      .filter(
        (f) => f.type === 'Pengeluaran' && f.category !== 'Pembelian Stok'
      )
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);

    const netProfit = grossProfit - nonStockExpenses;

    const totalIncomeCash = db.finances
      .filter((f) => f.type === 'Pemasukan')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);

    const cashFlow = totalIncomeCash - totalExpenses;

    const customerReceivables = db.sales.reduce(
      (sum, s) => sum + Math.max(0, Number(s.remainingBalance || 0)),
      0
    );

    const supplierPayables = db.suppliers.reduce(
      (sum, sup) => sum + Math.max(0, Number(sup.payables || 0)),
      0
    );

    const todayStr = toIsoDateInput(0);
    const todaySalesCount = db.sales.filter((s) => s.date === todayStr).length;

    return {
      availableCount: availableUnits.length,
      soldCount: soldUnits.length,
      storeStockCapital: storeStockCapital,
      totalRevenue: totalRevenue,
      grossProfit: grossProfit,
      netProfit: netProfit,
      totalExpenses: totalExpenses,
      totalIncomeCash: totalIncomeCash,
      cashFlow: cashFlow,
      customerReceivables: customerReceivables,
      supplierPayables: supplierPayables,
      todaySalesCount: todaySalesCount
    };
  }, [db]);

  const chartData = useMemo(() => {
    const grouped = {};
    db.sales.forEach((s) => {
      let key = s.date || toIsoDateInput(0);
      if (chartPeriod === 'mingguan') {
        const d = new Date(key);
        const weekNum = Math.ceil(d.getDate() / 7);
        key =
          'M' +
          weekNum +
          ' ' +
          d.toLocaleDateString('id-ID', { month: 'short' });
      } else if (chartPeriod === 'bulanan') {
        const d = new Date(key);
        key = d.toLocaleDateString('id-ID', {
          month: 'short',
          year: '2-digit'
        });
      }
      if (!grouped[key]) {
        grouped[key] = { label: key, penjualan: 0, keuntungan: 0 };
      }
      grouped[key].penjualan += Number(s.totalAmount || 0);
      grouped[key].keuntungan +=
        Number(s.totalAmount || 0) - Number(s.costPrice || 0);
    });
    const list = Object.values(grouped);
    if (list.length === 0) {
      return [{ label: formatShortDate(toIsoDateInput(0)), penjualan: 0, keuntungan: 0 }];
    }
    return list;
  }, [db.sales, chartPeriod]);

  const notifications = useMemo(() => {
    const list = [];
    if (metrics.availableCount <= 2) {
      list.push({
        id: 'n-stock',
        title: 'Stok Menipis',
        detail:
          'Unit berstatus Tersedia tersisa ' + metrics.availableCount + ' unit.'
      });
    }
    db.sales.forEach((s) => {
      if (Number(s.remainingBalance || 0) > 0) {
        list.push({
          id: 'n-dp-' + s.id,
          title: 'Pelunasan Tertunda (' + s.invoiceNumber + ')',
          detail:
            s.customerName +
            ' masih memiliki sisa ' +
            formatRupiah(s.remainingBalance)
        });
      }
    });
    const now = new Date();
    db.sales.forEach((s) => {
      if (!s.warrantyEndDate) return;
      const end = new Date(s.warrantyEndDate);
      const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays <= 5) {
        list.push({
          id: 'n-war-' + s.id,
          title: 'Garansi Segera Berakhir (' + s.imei + ')',
          detail:
            s.unitSummary + ' berakhir dalam ' + diffDays + ' hari.'
        });
      }
    });
    return list;
  }, [metrics.availableCount, db.sales]);

  // Global search results
  const globalResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;
    return {
      units: db.units.filter(
        (u) =>
          u.model.toLowerCase().includes(q) ||
          u.imei1.toLowerCase().includes(q) ||
          u.imei2.toLowerCase().includes(q) ||
          u.serialNumber.toLowerCase().includes(q)
      ),
      sales: db.sales.filter(
        (s) =>
          s.invoiceNumber.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q) ||
          s.imei.toLowerCase().includes(q)
      ),
      customers: db.customers.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.whatsapp.toLowerCase().includes(q)
      )
    };
  }, [globalSearch, db.units, db.sales, db.customers]);

  // Filtered inventory
  const filteredUnits = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    const list = db.units.filter((u) => {
      const matchSearch =
        !q ||
        u.model.toLowerCase().includes(q) ||
        u.brand.toLowerCase().includes(q) ||
        u.imei1.toLowerCase().includes(q) ||
        u.imei2.toLowerCase().includes(q) ||
        u.serialNumber.toLowerCase().includes(q);
      const matchModel = invModelFilter === 'ALL' || u.model === invModelFilter;
      const matchStorage =
        invStorageFilter === 'ALL' || u.storage === invStorageFilter;
      const matchStatus =
        invStatusFilter === 'ALL' || u.status === invStatusFilter;
      return matchSearch && matchModel && matchStorage && matchStatus;
    });
    return list.sort((a, b) => {
      if (invSort === 'price_asc') return Number(a.sellPrice) - Number(b.sellPrice);
      if (invSort === 'price_desc') return Number(b.sellPrice) - Number(a.sellPrice);
      return String(b.purchaseDate).localeCompare(String(a.purchaseDate));
    });
  }, [
    db.units,
    invSearch,
    invModelFilter,
    invStorageFilter,
    invStatusFilter,
    invSort
  ]);

  const openAddUnitModal = () => {
    setEditingUnitId(null);
    setUnitError('');
    setUnitForm({
      brand: 'Apple',
      model: 'iPhone 13',
      storage: '128GB',
      color: 'Starlight',
      imei1: '',
      imei2: '',
      serialNumber: '',
      batteryHealth: 90,
      physicalCondition: 'Mulus 98%',
      accessories: 'Unit + Kabel + Box',
      faceId: 'Normal',
      trueTone: 'Normal',
      qcNotes: '',
      photoUrl: '',
      costPrice: '',
      sellPrice: '',
      purchaseDate: toIsoDateInput(0),
      supplierId: db.suppliers[0] ? db.suppliers[0].id : '',
      ownership: 'Milik Toko',
      status: 'Tersedia'
    });
    setUnitModalOpen(true);
  };

  const openEditUnitModal = (unit) => {
    setEditingUnitId(unit.id);
    setUnitError('');
    setUnitForm({
      brand: unit.brand,
      model: unit.model,
      storage: unit.storage,
      color: unit.color,
      imei1: unit.imei1,
      imei2: unit.imei2 || '',
      serialNumber: unit.serialNumber || '',
      batteryHealth: unit.batteryHealth,
      physicalCondition: unit.physicalCondition,
      accessories: unit.accessories,
      faceId: unit.faceId,
      trueTone: unit.trueTone,
      qcNotes: unit.qcNotes || '',
      photoUrl: unit.photoUrl || '',
      costPrice: unit.costPrice,
      sellPrice: unit.sellPrice,
      purchaseDate: unit.purchaseDate,
      supplierId: unit.supplierId || '',
      ownership: unit.ownership,
      status: unit.status
    });
    setUnitModalOpen(true);
  };

  const handleSaveUnit = (e) => {
    e.preventDefault();
    const cleanImei1 = unitForm.imei1.trim();
    if (!unitForm.model.trim() || !cleanImei1) {
      setUnitError('Model iPhone dan IMEI 1 wajib diisi.');
      return;
    }

    const duplicate = db.units.find(
      (u) =>
        u.id !== editingUnitId &&
        (u.imei1 === cleanImei1 ||
          (unitForm.imei2.trim() && u.imei1 === unitForm.imei2.trim()) ||
          (u.imei2 && u.imei2 === cleanImei1))
    );
    if (duplicate) {
      setUnitError(
        'Peringatan: IMEI sudah terdaftar pada unit ' +
          duplicate.id +
          ' (' +
          duplicate.model +
          ').'
      );
      return;
    }

    const sup = db.suppliers.find((s) => s.id === unitForm.supplierId);
    const supName = sup ? sup.name : 'Supplier Umum';
    const costNum = Number(unitForm.costPrice || 0);
    const sellNum = Number(unitForm.sellPrice || 0);

    const resolvedStatus =
      unitForm.ownership === 'Barang Konsinyasi' && unitForm.status === 'Tersedia'
        ? 'Konsinyasi'
        : unitForm.status;

    if (editingUnitId) {
      setDb((prev) => ({
        ...prev,
        units: prev.units.map((u) => {
          if (u.id !== editingUnitId) return u;
          const changes = [];
          if (Number(u.sellPrice) !== sellNum) {
            changes.push(
              'Harga jual ' +
                formatRupiah(u.sellPrice) +
                ' -> ' +
                formatRupiah(sellNum)
            );
          }
          if (u.status !== resolvedStatus) {
            changes.push('Status ' + u.status + ' -> ' + resolvedStatus);
          }
          const nextHistory =
            changes.length > 0
              ? [
                  {
                    date: toIsoDateInput(0),
                    note: changes.join(' | ')
                  },
                  ...(u.history || [])
                ]
              : u.history || [];
          return {
            ...u,
            ...unitForm,
            imei1: cleanImei1,
            costPrice: costNum,
            sellPrice: sellNum,
            supplierName: supName,
            status: resolvedStatus,
            history: nextHistory
          };
        })
      }));
      addAudit('Edit unit ' + editingUnitId + ' (' + unitForm.model + ')');
    } else {
      const newId = 'UNIT-' + Math.floor(1000 + Math.random() * 9000);
      const newUnit = {
        ...unitForm,
        id: newId,
        imei1: cleanImei1,
        costPrice: costNum,
        sellPrice: sellNum,
        supplierName: supName,
        status: resolvedStatus,
        history: [
          {
            date: unitForm.purchaseDate || toIsoDateInput(0),
            note:
              'Unit ditambahkan (' +
              unitForm.ownership +
              ') dari ' +
              supName
          }
        ]
      };
      const nextFinances =
        unitForm.ownership === 'Milik Toko' && costNum > 0
          ? [
              {
                id: 'FIN-' + Date.now(),
                type: 'Pengeluaran',
                category: 'Pembelian Stok',
                amount: costNum,
                date: unitForm.purchaseDate || toIsoDateInput(0),
                description:
                  'Pembelian ' + newId + ' - ' + unitForm.model + ' ' + unitForm.storage,
                refId: newId
              },
              ...db.finances
            ]
          : db.finances;

      setDb((prev) => ({
        ...prev,
        units: [newUnit, ...prev.units],
        finances: nextFinances
      }));
      addAudit(
        'Tambah unit ' + newId + ' (' + unitForm.model + ' IMEI ' + cleanImei1 + ')'
      );
    }

    setUnitModalOpen(false);
  };

  const handleDeleteUnit = (unitId) => {
    const target = db.units.find((u) => u.id === unitId);
    if (!target) return;
    if (target.status === 'Terjual') {
      setUnitError('Unit yang sudah Terjual tidak dapat dihapus sembarangan.');
      return;
    }
    setDb((prev) => ({
      ...prev,
      units: prev.units.filter((u) => u.id !== unitId)
    }));
    addAudit('Hapus unit ' + unitId);
  };

  // QC handler
  const handleSelectQcUnit = (unitId) => {
    setSelectedQcUnitId(unitId);
    setQcSavedBanner('');
    const found = db.units.find((u) => u.id === unitId);
    if (found) {
      setQcDraft(
        createDefaultChecklist({
          faceId: found.faceId,
          trueTone: found.trueTone,
          ...(found.qcChecklist || {})
        })
      );
      setQcNotesDraft(found.qcNotes || '');
      setQcPhotoDraft(found.photoUrl || '');
    }
  };

  const handleSaveQc = (e) => {
    e.preventDefault();
    if (!selectedQcUnitId) return;
    setDb((prev) => ({
      ...prev,
      units: prev.units.map((u) => {
        if (u.id !== selectedQcUnitId) return u;
        return {
          ...u,
          faceId: qcDraft.faceId,
          trueTone: qcDraft.trueTone,
          qcChecklist: qcDraft,
          qcNotes: qcNotesDraft,
          photoUrl: qcPhotoDraft,
          history: [
            {
              date: toIsoDateInput(0),
              note: 'Update checklist QC kondisi unit'
            },
            ...(u.history || [])
          ]
        };
      })
    }));
    setQcSavedBanner('Checklist kondisi unit berhasil disimpan.');
    addAudit('Simpan QC checklist unit ' + selectedQcUnitId);
  };

  // Supplier handler
  const handleAddSupplier = (e) => {
    e.preventDefault();
    if (!supplierForm.name.trim()) return;
    const newSup = {
      id: 'sup-' + Date.now(),
      name: supplierForm.name.trim(),
      whatsapp: supplierForm.whatsapp.trim(),
      address: supplierForm.address.trim(),
      notes: supplierForm.notes.trim(),
      payables: Number(supplierForm.payables || 0)
    };
    setDb((prev) => ({
      ...prev,
      suppliers: [newSup, ...prev.suppliers]
    }));
    setSupplierForm({
      name: '',
      whatsapp: '',
      address: '',
      notes: '',
      payables: ''
    });
    addAudit('Tambah supplier ' + newSup.name);
  };

  // Customer handler
  const handleAddCustomer = (e) => {
    e.preventDefault();
    if (!custForm.name.trim()) return;
    const newCust = {
      id: 'cust-' + Date.now(),
      name: custForm.name.trim(),
      whatsapp: custForm.whatsapp.trim(),
      address: custForm.address.trim(),
      notes: custForm.notes.trim()
    };
    setDb((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers]
    }));
    setCustForm({ name: '', whatsapp: '', address: '', notes: '' });
    addAudit('Tambah pelanggan ' + newCust.name);
  };

  // POS / Sale handler
  const availableUnitsForSale = useMemo(
    () => db.units.filter((u) => u.status === 'Tersedia'),
    [db.units]
  );

  const selectedSaleUnit = useMemo(
    () => db.units.find((u) => u.id === saleUnitId) || null,
    [db.units, saleUnitId]
  );

  const handlePickSaleUnit = (unitId) => {
    setSaleUnitId(unitId);
    setSaleMessage({ type: '', text: '' });
    const u = db.units.find((item) => item.id === unitId);
    if (u) {
      setSalePriceInput(String(u.sellPrice || ''));
      setDpInput(String(u.sellPrice || ''));
    }
  };

  const computedSaleTotal = useMemo(() => {
    const p = Number(salePriceInput || 0);
    const d = Number(discountInput || 0);
    const f = Number(extraFeeInput || 0);
    return Math.max(0, p - d + f);
  }, [salePriceInput, discountInput, extraFeeInput]);

  const computedSaleProfit = useMemo(() => {
    if (!selectedSaleUnit) return 0;
    return computedSaleTotal - Number(selectedSaleUnit.costPrice || 0);
  }, [selectedSaleUnit, computedSaleTotal]);

  const handleProcessSale = (e) => {
    e.preventDefault();
    if (!selectedSaleUnit) {
      setSaleMessage({
        type: 'error',
        text: 'Pilih unit iPhone yang berstatus Tersedia terlebih dahulu.'
      });
      return;
    }
    if (selectedSaleUnit.status !== 'Tersedia') {
      setSaleMessage({
        type: 'error',
        text: 'Unit ini sudah tidak Tersedia (cegah jual ganda).'
      });
      return;
    }

    let finalCustomer = db.customers.find((c) => c.id === saleCustomerId);
    let nextCustomers = db.customers;
    if (!finalCustomer && newCustName.trim()) {
      finalCustomer = {
        id: 'cust-' + Date.now(),
        name: newCustName.trim(),
        whatsapp: newCustWa.trim(),
        address: newCustAddr.trim(),
        notes: 'Pelanggan baru dari transaksi kasir'
      };
      nextCustomers = [finalCustomer, ...db.customers];
    }

    if (!finalCustomer) {
      setSaleMessage({
        type: 'error',
        text: 'Pilih pelanggan yang ada atau isi nama pelanggan baru.'
      });
      return;
    }

    const paidNum = Math.max(0, Number(dpInput || 0));
    const remaining = Math.max(0, computedSaleTotal - paidNum);
    const paymentStatus = remaining === 0 ? 'Lunas' : 'DP / Belum Lunas';
    const invNumber =
      'INV-' +
      new Date().getFullYear() +
      '-' +
      String(db.sales.length + 1).padStart(3, '0');
    const wDays = Number(warrantyDaysInput || db.settings.defaultWarrantyDays || 30);

    const newSale = {
      id: 'SALE-' + Date.now(),
      invoiceNumber: invNumber,
      date: toIsoDateInput(0),
      customerId: finalCustomer.id,
      customerName: finalCustomer.name,
      customerWhatsapp: finalCustomer.whatsapp,
      customerAddress: finalCustomer.address,
      unitId: selectedSaleUnit.id,
      unitSummary:
        selectedSaleUnit.brand +
        ' ' +
        selectedSaleUnit.model +
        ' ' +
        selectedSaleUnit.storage +
        ' ' +
        selectedSaleUnit.color,
      imei: selectedSaleUnit.imei1,
      conditionSummary:
        selectedSaleUnit.physicalCondition +
        ' | BH ' +
        selectedSaleUnit.batteryHealth +
        '% | Face ID ' +
        selectedSaleUnit.faceId +
        ' | True Tone ' +
        selectedSaleUnit.trueTone,
      costPrice: Number(selectedSaleUnit.costPrice || 0),
      sellPrice: Number(salePriceInput || 0),
      discount: Number(discountInput || 0),
      extraFee: Number(extraFeeInput || 0),
      totalAmount: computedSaleTotal,
      dpAmount: paidNum,
      paidAmount: paidNum,
      remainingBalance: remaining,
      paymentMethod: paymentMethod,
      paymentStatus: paymentStatus,
      notes: saleNotes.trim(),
      warrantyDays: wDays,
      warrantyEndDate: toIsoDateInput(wDays)
    };

    const nextUnits = db.units.map((u) => {
      if (u.id !== selectedSaleUnit.id) return u;
      return {
        ...u,
        status: 'Terjual',
        history: [
          {
            date: toIsoDateInput(0),
            note: 'Terjual dengan invoice ' + invNumber + ' kepada ' + finalCustomer.name
          },
          ...(u.history || [])
        ]
      };
    });

    const nextFinances =
      paidNum > 0
        ? [
            {
              id: 'FIN-' + Date.now(),
              type: 'Pemasukan',
              category: 'Penjualan iPhone',
              amount: paidNum,
              date: toIsoDateInput(0),
              description:
                'Pembayaran (' +
                paymentStatus +
                ') ' +
                invNumber +
                ' - ' +
                finalCustomer.name,
              refId: invNumber
            },
            ...db.finances
          ]
        : db.finances;

    setDb((prev) => ({
      ...prev,
      customers: nextCustomers,
      units: nextUnits,
      sales: [newSale, ...prev.sales],
      finances: nextFinances
    }));

    setSelectedInvoiceId(newSale.id);
    setSaleUnitId('');
    setSalePriceInput('');
    setDiscountInput('0');
    setExtraFeeInput('0');
    setDpInput('');
    setSaleNotes('');
    setNewCustName('');
    setNewCustWa('');
    setNewCustAddr('');
    setSaleMessage({
      type: 'success',
      text: 'Transaksi berhasil! Invoice ' + invNumber + ' otomatis dibuat.'
    });
    addAudit(
      'Transaksi penjualan ' + invNumber + ' (' + newSale.unitSummary + ')'
    );
  };

  const handleSettleBalance = (saleId) => {
    const target = db.sales.find((s) => s.id === saleId);
    if (!target || Number(target.remainingBalance || 0) <= 0) return;
    const sisa = Number(target.remainingBalance);
    setDb((prev) => ({
      ...prev,
      sales: prev.sales.map((s) =>
        s.id === saleId
          ? {
              ...s,
              paidAmount: Number(s.paidAmount) + sisa,
              remainingBalance: 0,
              paymentStatus: 'Lunas'
            }
          : s
      ),
      finances: [
        {
          id: 'FIN-' + Date.now(),
          type: 'Pemasukan',
          category: 'Penjualan iPhone',
          amount: sisa,
          date: toIsoDateInput(0),
          description: 'Pelunasan sisa pembayaran ' + target.invoiceNumber,
          refId: target.invoiceNumber
        },
        ...prev.finances
      ]
    }));
    addAudit('Pelunasan sisa tagihan ' + target.invoiceNumber);
  };

  // Warranty claim handler
  const handleAddClaim = (e) => {
    e.preventDefault();
    const saleRef = db.sales.find(
      (s) => s.invoiceNumber === claimForm.invoiceNumber
    );
    if (!saleRef || !claimForm.complaint.trim()) return;
    const newClaim = {
      id: 'CLM-' + Date.now(),
      invoiceNumber: saleRef.invoiceNumber,
      customerName: saleRef.customerName,
      unitSummary: saleRef.unitSummary,
      imei: saleRef.imei,
      date: toIsoDateInput(0),
      complaint: claimForm.complaint.trim(),
      status: claimForm.status,
      resolution: claimForm.resolution.trim()
    };
    setDb((prev) => ({
      ...prev,
      claims: [newClaim, ...prev.claims]
    }));
    setClaimForm({
      invoiceNumber: '',
      complaint: '',
      status: 'Menunggu',
      resolution: ''
    });
    addAudit('Catat klaim garansi ' + saleRef.invoiceNumber);
  };

  const handleUpdateClaimStatus = (claimId, nextStatus) => {
    setDb((prev) => ({
      ...prev,
      claims: prev.claims.map((c) =>
        c.id === claimId ? { ...c, status: nextStatus } : c
      )
    }));
    addAudit('Ubah status klaim ' + claimId + ' menjadi ' + nextStatus);
  };

  // Finance entry handler
  const handleAddFinance = (e) => {
    e.preventDefault();
    const amt = Number(finForm.amount || 0);
    if (amt <= 0 || !finForm.description.trim()) return;
    const item = {
      id: 'FIN-' + Date.now(),
      type: finForm.type,
      category: finForm.category,
      amount: amt,
      date: finForm.date || toIsoDateInput(0),
      description: finForm.description.trim(),
      refId: 'MANUAL'
    };
    setDb((prev) => ({
      ...prev,
      finances: [item, ...prev.finances]
    }));
    setFinForm({
      type: 'Pengeluaran',
      category: 'Biaya Operasional',
      amount: '',
      date: toIsoDateInput(0),
      description: ''
    });
    addAudit('Catat ' + item.type + ' (' + formatRupiah(amt) + ')');
  };

  // Stock opname handler
  const toggleOpnameUnit = (id) => {
    setOpnameCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveOpname = (e) => {
    e.preventDefault();
    const record = {
      id: 'OPN-' + Date.now(),
      date: toIsoDateInput(0),
      checkedCount: opnameCheckedIds.length,
      totalInventory: db.units.length,
      notes: opnameNotes.trim() || 'Stock opname rutin'
    };
    setDb((prev) => ({
      ...prev,
      stockOpname: [record, ...prev.stockOpname]
    }));
    setOpnameNotes('');
    setOpnameCheckedIds([]);
    addAudit('Simpan stock opname (' + record.checkedCount + ' unit cocok)');
  };

  // Settings & backup/restore
  const handleSaveSettings = (e) => {
    e.preventDefault();
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...settingsDraft,
        defaultWarrantyDays: Number(settingsDraft.defaultWarrantyDays || 30)
      }
    }));
    setSettingsSavedMsg('Pengaturan toko berhasil disimpan.');
    addAudit('Perbarui pengaturan identitas toko & garansi');
  };

  const handleDownloadBackup = () => {
    const jsonStr = JSON.stringify(db, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'adhya-phone-backup.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addAudit('Unduh backup database JSON');
  };

  const handleRestoreBackup = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target.result || '{}'));
        if (parsed && Array.isArray(parsed.units) && Array.isArray(parsed.sales)) {
          setDb({ ...INITIAL_DB, ...parsed });
          addAudit('Restore database dari file backup');
        }
      } catch (err) {
        console.error('Restore gagal:', err);
      }
    };
    reader.readAsText(file);
  };

  const activeInvoice = useMemo(() => {
    if (selectedInvoiceId) {
      return (
        db.sales.find((s) => s.id === selectedInvoiceId) || db.sales[0] || null
      );
    }
    return db.sales[0] || null;
  }, [db.sales, selectedInvoiceId]);

  const shareInvoiceWA = (sale) => {
    if (!sale) return;
    const lines = [
      '*' + db.settings.storeName + '* - Invoice Penjualan',
      'No. Invoice: ' + sale.invoiceNumber,
      'Tanggal: ' + formatDateID(sale.date),
      'Pelanggan: ' + sale.customerName,
      'Unit: ' + sale.unitSummary,
      'IMEI: ' + sale.imei,
      'Total: ' + formatRupiah(sale.totalAmount),
      'Terbayar: ' + formatRupiah(sale.paidAmount),
      'Sisa: ' + formatRupiah(sale.remainingBalance) + ' (' + sale.paymentStatus + ')',
      'Garansi s/d: ' + formatDateID(sale.warrantyEndDate)
    ];
    const waUrl =
      'https://wa.me/' +
      String(sale.customerWhatsapp || '').replace(/\D/g, '') +
      '?text=' +
      encodeURIComponent(lines.join('\n'));
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] text-[#111111] flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white border border-[#E5E5E7] rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-[#111111] text-white flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                {db.settings.storeName}
              </h1>
              <p className="text-xs text-neutral-500">
                iPhone Business Management System
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1">
                Akun Pengguna
              </label>
              <select
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E7] bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#111111]"
              >
                {db.users.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1">
                PIN Akses
              </label>
              <input
                type="password"
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                placeholder="Masukkan PIN"
                className="w-full rounded-xl border border-[#E5E5E7] bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#111111]"
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#111111] text-white py-2.5 text-sm font-medium hover:bg-neutral-800 transition"
            >
              Masuk ke Sistem
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-[#E5E5E7]">
            <button
              type="button"
              onClick={handleDemoAdminLogin}
              className="w-full rounded-xl border border-[#E5E5E7] bg-white text-[#111111] py-2.5 text-xs font-medium hover:bg-[#F5F5F7] transition"
            >
              Masuk sebagai Demo Admin (PIN 1234)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Stok iPhone', icon: Smartphone },
    { id: 'qc', label: 'Checklist QC', icon: ClipboardCheck },
    { id: 'sales', label: 'Kasir & Jual', icon: ShoppingCart },
    { id: 'invoice', label: 'Invoice', icon: FileText },
    { id: 'warranty', label: 'Garansi', icon: ShieldCheck },
    { id: 'suppliers', label: 'Supplier', icon: Users },
    { id: 'customers', label: 'Pelanggan', icon: UserCheck },
    { id: 'finance', label: 'Keuangan', icon: Wallet },
    { id: 'reports', label: 'Laporan', icon: BarChart3 },
    { id: 'opname', label: 'Stock Opname', icon: PackageCheck },
    { id: 'settings', label: 'Pengaturan & Log', icon: Settings }
  ];

  const uniqueModels = Array.from(new Set(db.units.map((u) => u.model)));
  const uniqueStorages = Array.from(new Set(db.units.map((u) => u.storage)));

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#111111] flex font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E5E5E7]">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[#E5E5E7]">
          <div className="w-9 h-9 rounded-xl bg-[#111111] text-white flex items-center justify-center">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">
              {db.settings.storeName}
            </p>
            <p className="text-[11px] text-neutral-500 truncate">
              {currentUser.name} - {currentUser.role}
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const IconComp = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ' +
                  (isActive
                    ? 'bg-[#111111] text-white'
                    : 'text-neutral-600 hover:bg-[#F5F5F7] hover:text-[#111111]')
                }
              >
                <IconComp className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E5E5E7]">
          <button
            type="button"
            onClick={() => {
              addAudit('Logout dari sistem', currentUser.name);
              setCurrentUser(null);
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-white h-full flex flex-col border-r border-[#E5E5E7] z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#E5E5E7]">
              <span className="font-semibold text-sm">
                {db.settings.storeName}
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F5F5F7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const IconComp = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ' +
                      (isActive
                        ? 'bg-[#111111] text-white'
                        : 'text-neutral-600 hover:bg-[#F5F5F7]')
                    }
                  >
                    <IconComp className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="p-3 border-t border-[#E5E5E7]">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setCurrentUser(null);
                }}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium text-rose-600 bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur border-b border-[#E5E5E7] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E5E5E7] bg-white hover:bg-[#F5F5F7]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Cari IMEI, model, invoice, pelanggan..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#111111] text-xs sm:text-sm outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('sales')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium hover:bg-neutral-800"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Transaksi Baru</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-xl border border-[#E5E5E7] bg-white hover:bg-[#F5F5F7]"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center font-semibold">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5E5E7] rounded-2xl shadow-lg p-3 z-40">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E5E5E7]">
                    <span className="text-xs font-semibold">Notifikasi</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-neutral-500"
                    >
                      Tutup
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-neutral-500 py-3 text-center">
                      Tidak ada peringatan mendesak.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className="p-2.5 rounded-xl bg-[#F5F5F7] text-xs"
                        >
                          <p className="font-semibold text-[#111111]">
                            {n.title}
                          </p>
                          <p className="text-neutral-600 mt-0.5">{n.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Global Search Panel */}
        {globalResults && (
          <div className="mx-4 sm:mx-6 mt-4 bg-white border border-[#E5E5E7] rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Hasil Pencarian Global: "{globalSearch}"
              </p>
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                className="text-xs text-neutral-500 hover:text-black"
              >
                Bersihkan
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-semibold mb-1.5">
                  Unit Stok ({globalResults.units.length})
                </p>
                {globalResults.units.slice(0, 4).map((u) => (
                  <div
                    key={u.id}
                    onClick={() => {
                      setActiveTab('inventory');
                      setGlobalSearch('');
                    }}
                    className="p-2 rounded-xl bg-[#F5F5F7] mb-1.5 cursor-pointer hover:bg-neutral-200/70"
                  >
                    <p className="font-medium">
                      {u.model} {u.storage} - {u.color}
                    </p>
                    <p className="text-neutral-500">
                      IMEI: {u.imei1} | {u.status}
                    </p>
                  </div>
                ))}
              </div>
              <div>
                <p className="font-semibold mb-1.5">
                  Transaksi & Invoice ({globalResults.sales.length})
                </p>
                {globalResults.sales.slice(0, 4).map((s) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setSelectedInvoiceId(s.id);
                      setActiveTab('invoice');
                      setGlobalSearch('');
                    }}
                    className="p-2 rounded-xl bg-[#F5F5F7] mb-1.5 cursor-pointer hover:bg-neutral-200/70"
                  >
                    <p className="font-medium">
                      {s.invoiceNumber} - {s.customerName}
                    </p>
                    <p className="text-neutral-500">
                      {s.unitSummary} | {formatRupiah(s.totalAmount)}
                    </p>
                  </div>
                ))}
              </div>
              <div>
                <p className="font-semibold mb-1.5">
                  Pelanggan ({globalResults.customers.length})
                </p>
                {globalResults.customers.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setActiveTab('customers');
                      setGlobalSearch('');
                    }}
                    className="p-2 rounded-xl bg-[#F5F5F7] mb-1.5 cursor-pointer hover:bg-neutral-200/70"
                  >
                    <p className="font-medium">{c.name}</p>
                    <p className="text-neutral-500">{c.whatsapp || '-'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Workspace */}
        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {/* 1. DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
                    Ringkasan Bisnis
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-500">
                    {formatDateID(new Date().toISOString())} - Perhitungan otomatis real-time
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={openAddUnitModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium hover:bg-neutral-800"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Unit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sales')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5E5E7] text-xs font-medium hover:bg-[#F5F5F7]"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Kasir</span>
                  </button>
                </div>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
                  <p className="text-xs text-neutral-500">Unit Tersedia</p>
                  <p className="text-xl font-semibold mt-1">
                    {metrics.availableCount} Unit
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    Terjual: {metrics.soldCount} unit
                  </p>
                </div>

                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
                  <p className="text-xs text-neutral-500">Modal Stok Toko</p>
                  <p className="text-lg sm:text-xl font-semibold mt-1">
                    {formatRupiah(metrics.storeStockCapital)}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    Hanya unit milik toko
                  </p>
                </div>

                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
                  <p className="text-xs text-neutral-500">Total Omzet</p>
                  <p className="text-lg sm:text-xl font-semibold mt-1">
                    {formatRupiah(metrics.totalRevenue)}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    Transaksi hari ini: {metrics.todaySalesCount}
                  </p>
                </div>

                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
                  <p className="text-xs text-neutral-500">Laba Kotor & Bersih</p>
                  <p className="text-base sm:text-lg font-semibold mt-1 text-emerald-700">
                    {formatRupiah(metrics.grossProfit)}
                  </p>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Bersih: {formatRupiah(metrics.netProfit)}
                  </p>
                </div>

                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 col-span-2 md:col-span-1">
                  <p className="text-xs text-neutral-500">Pengeluaran & Piutang</p>
                  <p className="text-base sm:text-lg font-semibold mt-1 text-rose-700">
                    {formatRupiah(metrics.totalExpenses)}
                  </p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Piutang: {formatRupiah(metrics.customerReceivables)}
                  </p>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-sm font-semibold">
                        Grafik Penjualan
                      </h2>
                      <p className="text-xs text-neutral-500">
                        Rekap berdasarkan periode
                      </p>
                    </div>
                    <div className="flex rounded-xl bg-[#F5F5F7] p-1 text-xs">
                      {['harian', 'mingguan', 'bulanan'].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setChartPeriod(p)}
                          className={
                            'px-2.5 py-1 rounded-lg capitalize ' +
                            (chartPeriod === p
                              ? 'bg-white text-[#111111] font-medium shadow-xs'
                              : 'text-neutral-500')
                          }
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E7" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip
                          formatter={(val) => formatRupiah(val)}
                        />
                        <Bar
                          dataKey="penjualan"
                          fill="#111111"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-sm font-semibold">
                        Grafik Keuntungan Kotor
                      </h2>
                      <p className="text-xs text-neutral-500">
                        Nilai jual dikurangi modal unit
                      </p>
                    </div>
                  </div>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E7" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip
                          formatter={(val) => formatRupiah(val)}
                        />
                        <Area
                          type="monotone"
                          dataKey="keuntungan"
                          stroke="#111111"
                          fill="#E5E5E7"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent Sales & Unsold Stock */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold">Transaksi Terbaru</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('invoice')}
                      className="text-xs text-neutral-600 hover:underline"
                    >
                      Lihat Invoice
                    </button>
                  </div>
                  <div className="divide-y divide-[#E5E5E7]">
                    {db.sales.slice(0, 5).map((s) => (
                      <div
                        key={s.id}
                        className="py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium truncate">
                            {s.invoiceNumber} - {s.customerName}
                          </p>
                          <p className="text-xs text-neutral-500 truncate">
                            {s.unitSummary} ({formatShortDate(s.date)})
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold">
                            {formatRupiah(s.totalAmount)}
                          </p>
                          <Badge
                            text={s.paymentStatus}
                            tone={getStatusTone(s.paymentStatus)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold">
                      Stok Belum Terjual
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inventory')}
                      className="text-xs text-neutral-600 hover:underline"
                    >
                      Kelola Stok
                    </button>
                  </div>
                  <div className="divide-y divide-[#E5E5E7]">
                    {db.units
                      .filter((u) => u.status !== 'Terjual')
                      .slice(0, 5)
                      .map((u) => (
                        <div
                          key={u.id}
                          className="py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-medium truncate">
                              {u.model} {u.storage} - {u.color}
                            </p>
                            <p className="text-xs text-neutral-500 truncate">
                              IMEI: {u.imei1} | BH {u.batteryHealth}% | {u.ownership}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-semibold">
                              {formatRupiah(u.sellPrice)}
                            </p>
                            <Badge
                              text={u.status}
                              tone={getStatusTone(u.status)}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. INVENTORY */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h1 className="text-xl font-semibold">
                    Manajemen Stok iPhone
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-500">
                    Pencatatan individual unit, IMEI, harga modal/jual, dan status
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      exportToCSV(
                        'stok-adhya-phone',
                        [
                          'ID',
                          'Merek',
                          'Model',
                          'Kapasitas',
                          'Warna',
                          'IMEI 1',
                          'IMEI 2',
                          'Serial',
                          'BH (%)',
                          'Kepemilikan',
                          'Status',
                          'Modal',
                          'Harga Jual'
                        ],
                        db.units.map((u) => [
                          u.id,
                          u.brand,
                          u.model,
                          u.storage,
                          u.color,
                          u.imei1,
                          u.imei2,
                          u.serialNumber,
                          u.batteryHealth,
                          u.ownership,
                          u.status,
                          u.costPrice,
                          u.sellPrice
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E5E5E7] text-xs font-medium hover:bg-[#F5F5F7]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={openAddUnitModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium hover:bg-neutral-800"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Unit</span>
                  </button>
                </div>
              </div>

              {/* Filter Bar */}
              <div className="bg-white border border-[#E5E5E7] rounded-2xl p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <input
                  type="text"
                  value={invSearch}
                  onChange={(e) => setInvSearch(e.target.value)}
                  placeholder="Cari model, IMEI, SN..."
                  className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none focus:bg-white focus:border-[#111111] border border-transparent"
                />
                <select
                  value={invModelFilter}
                  onChange={(e) => setInvModelFilter(e.target.value)}
                  className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                >
                  <option value="ALL">Semua Model</option>
                  {uniqueModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={invStorageFilter}
                  onChange={(e) => setInvStorageFilter(e.target.value)}
                  className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                >
                  <option value="ALL">Semua Kapasitas</option>
                  {uniqueStorages.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={invStatusFilter}
                  onChange={(e) => setInvStatusFilter(e.target.value)}
                  className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                >
                  <option value="ALL">Semua Status</option>
                  {STATUS_STOK_LIST.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <select
                  value={invSort}
                  onChange={(e) => setInvSort(e.target.value)}
                  className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                >
                  <option value="newest">Urutkan: Tanggal Masuk</option>
                  <option value="price_asc">Harga: Terendah - Tertinggi</option>
                  <option value="price_desc">Harga: Tertinggi - Terendah</option>
                </select>
              </div>

              {/* Units Table */}
              <div className="bg-white border border-[#E5E5E7] rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E5E7] bg-[#F5F5F7]/70 text-neutral-600">
                        <th className="py-3 px-4 font-medium">Unit</th>
                        <th className="py-3 px-4 font-medium">IMEI / SN</th>
                        <th className="py-3 px-4 font-medium">Kondisi & BH</th>
                        <th className="py-3 px-4 font-medium">Kepemilikan</th>
                        <th className="py-3 px-4 font-medium">Modal & Jual</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E7]">
                      {filteredUnits.map((u) => (
                        <tr key={u.id} className="hover:bg-[#F5F5F7]/40">
                          <td className="py-3 px-4">
                            <p className="font-semibold">
                              {u.model} {u.storage}
                            </p>
                            <p className="text-xs text-neutral-500">
                              {u.color} - {u.id}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-mono text-xs">{u.imei1}</p>
                            <p className="text-xs text-neutral-500">
                              SN: {u.serialNumber || '-'}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <p>{u.physicalCondition}</p>
                            <p className="text-xs text-neutral-500">
                              BH {u.batteryHealth}% | Face ID: {u.faceId}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-xs font-medium">{u.ownership}</p>
                            <p className="text-xs text-neutral-500">
                              {u.supplierName}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-xs text-neutral-500">
                              Modal: {formatRupiah(u.costPrice)}
                            </p>
                            <p className="font-semibold">
                              Jual: {formatRupiah(u.sellPrice)}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              text={u.status}
                              tone={getStatusTone(u.status)}
                            />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditUnitModal(u)}
                                className="p-1.5 rounded-lg hover:bg-[#F5F5F7] text-neutral-700"
                                title="Edit"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUnit(u.id)}
                                className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"
                                title="Hapus"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. CHECKLIST QC */}
          {activeTab === 'qc' && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-semibold">
                  Checklist Pemeriksaan Kondisi (QC)
                </h1>
                <p className="text-xs sm:text-sm text-neutral-500">
                  Pilih unit lalu tandai setiap komponen: Normal, Bermasalah, atau Tidak Diketahui
                </p>
              </div>

              <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 sm:p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                    Pilih Unit iPhone
                  </label>
                  <select
                    value={selectedQcUnitId}
                    onChange={(e) => handleSelectQcUnit(e.target.value)}
                    className="w-full sm:w-96 rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2.5 text-sm outline-none"
                  >
                    <option value="">-- Pilih Unit --</option>
                    {db.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.id} - {u.model} {u.storage} ({u.imei1})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedQcUnitId ? (
                  <form onSubmit={handleSaveQc} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {QC_ITEMS.map((item) => (
                        <div
                          key={item.key}
                          className="p-3 rounded-xl border border-[#E5E5E7] bg-[#F5F5F7]/50 flex items-center justify-between gap-2"
                        >
                          <span className="text-xs sm:text-sm font-medium">
                            {item.label}
                          </span>
                          <select
                            value={qcDraft[item.key] || 'Normal'}
                            onChange={(e) =>
                              setQcDraft((prev) => ({
                                ...prev,
                                [item.key]: e.target.value
                              }))
                            }
                            className="rounded-lg bg-white border border-[#E5E5E7] px-2.5 py-1.5 text-xs font-medium outline-none"
                          >
                            <option value="Normal">Normal</option>
                            <option value="Bermasalah">Bermasalah</option>
                            <option value="Tidak Diketahui">
                              Tidak Diketahui
                            </option>
                          </select>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                          Catatan Tambahan QC
                        </label>
                        <textarea
                          rows={3}
                          value={qcNotesDraft}
                          onChange={(e) => setQcNotesDraft(e.target.value)}
                          placeholder="Catat detail kondisi layar, kamera, atau servis..."
                          className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] p-3 text-sm outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                          Link / Referensi Foto Dokumentasi
                        </label>
                        <input
                          type="text"
                          value={qcPhotoDraft}
                          onChange={(e) => setQcPhotoDraft(e.target.value)}
                          placeholder="Tempel link foto QC bila ada"
                          className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] p-3 text-sm outline-none"
                        />
                      </div>
                    </div>

                    {qcSavedBanner && (
                      <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                        {qcSavedBanner}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-[#111111] text-white text-xs sm:text-sm font-medium hover:bg-neutral-800"
                    >
                      Simpan Hasil QC
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-neutral-500 py-4">
                    Silakan pilih unit di atas untuk mengisi checklist kondisi.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 4. SALES / KASIR */}
          {activeTab === 'sales' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleProcessSale}
                className="lg:col-span-2 bg-white border border-[#E5E5E7] rounded-2xl p-4 sm:p-6 space-y-4"
              >
                <div>
                  <h1 className="text-xl font-semibold">Kasir Penjualan</h1>
                  <p className="text-xs sm:text-sm text-neutral-500">
                    Pilih unit tersedia, atur pembayaran/DP, dan buat invoice otomatis
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Pilih Unit (Hanya Stok Tersedia)
                  </label>
                  <select
                    value={saleUnitId}
                    onChange={(e) => handlePickSaleUnit(e.target.value)}
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3.5 py-2.5 text-sm outline-none"
                  >
                    <option value="">-- Pilih Unit Tersedia --</option>
                    {availableUnitsForSale.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.model} {u.storage} {u.color} - IMEI {u.imei1} (
                        {formatRupiah(u.sellPrice)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Pelanggan Terdaftar
                    </label>
                    <select
                      value={saleCustomerId}
                      onChange={(e) => setSaleCustomerId(e.target.value)}
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3.5 py-2.5 text-sm outline-none"
                    >
                      <option value="">-- Pelanggan Baru di Samping --</option>
                      {db.customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.whatsapp || 'No WA'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Atau Pelanggan Baru (Nama)
                    </label>
                    <input
                      type="text"
                      value={newCustName}
                      onChange={(e) => setNewCustName(e.target.value)}
                      placeholder="Nama pelanggan baru"
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                </div>

                {!saleCustomerId && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={newCustWa}
                      onChange={(e) => setNewCustWa(e.target.value)}
                      placeholder="No. WhatsApp (contoh: 628123...)"
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3.5 py-2.5 text-sm outline-none"
                    />
                    <input
                      type="text"
                      value={newCustAddr}
                      onChange={(e) => setNewCustAddr(e.target.value)}
                      placeholder="Alamat pelanggan"
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Harga Jual (Rp)
                    </label>
                    <input
                      type="number"
                      value={salePriceInput}
                      onChange={(e) => setSalePriceInput(e.target.value)}
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Diskon (Rp)
                    </label>
                    <input
                      type="number"
                      value={discountInput}
                      onChange={(e) => setDiscountInput(e.target.value)}
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Biaya Tambahan (Rp)
                    </label>
                    <input
                      type="number"
                      value={extraFeeInput}
                      onChange={(e) => setExtraFeeInput(e.target.value)}
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Metode Pembayaran
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                    >
                      <option value="Tunai">Tunai</option>
                      <option value="Transfer Bank">Transfer Bank</option>
                      <option value="QRIS / E-Wallet">QRIS / E-Wallet</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Bayar / DP Diterima (Rp)
                    </label>
                    <input
                      type="number"
                      value={dpInput}
                      onChange={(e) => setDpInput(e.target.value)}
                      placeholder="Isi DP atau pelunasan"
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Garansi (Hari)
                    </label>
                    <input
                      type="number"
                      value={warrantyDaysInput}
                      onChange={(e) => setWarrantyDaysInput(e.target.value)}
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Catatan Transaksi
                  </label>
                  <input
                    type="text"
                    value={saleNotes}
                    onChange={(e) => setSaleNotes(e.target.value)}
                    placeholder="Contoh: bonus case & anti gores"
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3.5 py-2 text-sm outline-none"
                  />
                </div>

                {saleMessage.text && (
                  <p
                    className={
                      'text-xs rounded-xl px-3.5 py-2.5 border ' +
                      (saleMessage.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200')
                    }
                  >
                    {saleMessage.text}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#111111] text-white text-sm font-medium hover:bg-neutral-800"
                >
                  Simpan Transaksi & Buat Invoice
                </button>
              </form>

              <div className="bg-white border border-[#E5E5E7] rounded-2xl p-5 space-y-3 h-fit">
                <h2 className="text-sm font-semibold">Ringkasan Transaksi</h2>
                <div className="text-xs space-y-2 border-b border-[#E5E5E7] pb-3">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Modal Unit</span>
                    <span className="font-medium">
                      {selectedSaleUnit
                        ? formatRupiah(selectedSaleUnit.costPrice)
                        : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Total Tagihan</span>
                    <span className="font-semibold text-sm">
                      {formatRupiah(computedSaleTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Uang Masuk / DP</span>
                    <span>{formatRupiah(Number(dpInput || 0))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Sisa Piutang</span>
                    <span className="font-medium text-amber-700">
                      {formatRupiah(
                        Math.max(0, computedSaleTotal - Number(dpInput || 0))
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center text-xs pt-1">
                  <span className="text-neutral-500">Estimasi Laba Unit</span>
                  <span
                    className={
                      'font-semibold text-sm ' +
                      (computedSaleProfit >= 0
                        ? 'text-emerald-700'
                        : 'text-rose-700')
                    }
                  >
                    {formatRupiah(computedSaleProfit)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 5. INVOICE */}
          {activeTab === 'invoice' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-2 h-fit">
                <h2 className="text-sm font-semibold mb-2">Daftar Invoice</h2>
                {db.sales.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedInvoiceId(s.id)}
                    className={
                      'w-full text-left p-3 rounded-xl border text-xs transition ' +
                      (activeInvoice && activeInvoice.id === s.id
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-[#F5F5F7] text-[#111111] border-transparent hover:bg-neutral-200/70')
                    }
                  >
                    <p className="font-semibold">{s.invoiceNumber}</p>
                    <p className="opacity-80 mt-0.5">
                      {s.customerName} - {formatRupiah(s.totalAmount)}
                    </p>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-2 bg-white border border-[#E5E5E7] rounded-2xl p-5 sm:p-7 space-y-5">
                {activeInvoice ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5E5E7]">
                      <div>
                        <h1 className="text-lg font-semibold">
                          {db.settings.storeName}
                        </h1>
                        <p className="text-xs text-neutral-500">
                          {db.settings.address} - WA: {db.settings.whatsapp}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5E5E7] text-xs font-medium hover:bg-[#F5F5F7]"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print / PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => shareInvoiceWA(activeInvoice)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium hover:bg-neutral-800"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Kirim WA</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                      <div>
                        <p className="text-neutral-500 text-xs">No. Invoice</p>
                        <p className="font-semibold">
                          {activeInvoice.invoiceNumber}
                        </p>
                        <p className="text-xs text-neutral-500 mt-2">Tanggal</p>
                        <p>{formatDateID(activeInvoice.date)}</p>
                      </div>
                      <div>
                        <p className="text-neutral-500 text-xs">Pelanggan</p>
                        <p className="font-semibold">
                          {activeInvoice.customerName}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {activeInvoice.customerWhatsapp || '-'} |{' '}
                          {activeInvoice.customerAddress || '-'}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F5F5F7] space-y-1.5 text-xs sm:text-sm">
                      <p className="font-semibold">
                        {activeInvoice.unitSummary}
                      </p>
                      <p className="font-mono text-xs">
                        IMEI: {activeInvoice.imei}
                      </p>
                      <p className="text-xs text-neutral-600">
                        Kondisi: {activeInvoice.conditionSummary}
                      </p>
                    </div>

                    <div className="space-y-1.5 text-xs sm:text-sm border-t border-[#E5E5E7] pt-4">
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Harga</span>
                        <span>{formatRupiah(activeInvoice.sellPrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Diskon</span>
                        <span>-{formatRupiah(activeInvoice.discount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Biaya Tambahan</span>
                        <span>+{formatRupiah(activeInvoice.extraFee)}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-sm sm:text-base pt-2 border-t border-[#E5E5E7]">
                        <span>Total Pembayaran</span>
                        <span>{formatRupiah(activeInvoice.totalAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">
                          DP / Sudah Dibayar
                        </span>
                        <span>{formatRupiah(activeInvoice.paidAmount)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-neutral-500">Sisa Tagihan</span>
                        <span className="font-semibold">
                          {formatRupiah(activeInvoice.remainingBalance)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-1">
                        <span className="text-neutral-500">
                          Status Pembayaran
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge
                            text={activeInvoice.paymentStatus}
                            tone={getStatusTone(activeInvoice.paymentStatus)}
                          />
                          {Number(activeInvoice.remainingBalance) > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleSettleBalance(activeInvoice.id)
                              }
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-medium"
                            >
                              Lunasi Sisa
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F5F5F7] text-xs text-neutral-600 whitespace-pre-line">
                      <p className="font-semibold text-[#111111] mb-1">
                        Ketentuan Garansi (s/d{' '}
                        {formatDateID(activeInvoice.warrantyEndDate)})
                      </p>
                      {db.settings.warrantyTerms}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-neutral-500">
                    Belum ada invoice tersedia.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 6. WARRANTY & CLAIMS */}
          {activeTab === 'warranty' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-semibold">
                  Garansi & Klaim Pelanggan
                </h1>
                <p className="text-xs sm:text-sm text-neutral-500">
                  Cek masa aktif garansi berdasarkan IMEI dan kelola status klaim
                </p>
              </div>

              <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-3">
                <input
                  type="text"
                  value={warrantySearch}
                  onChange={(e) => setWarrantySearch(e.target.value)}
                  placeholder="Cari garansi pakai nomor IMEI, invoice, atau nama..."
                  className="w-full sm:w-96 rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3.5 py-2 text-sm outline-none"
                />

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E5E7] text-neutral-600">
                        <th className="py-2.5 px-3 font-medium">Invoice</th>
                        <th className="py-2.5 px-3 font-medium">Pelanggan</th>
                        <th className="py-2.5 px-3 font-medium">Unit & IMEI</th>
                        <th className="py-2.5 px-3 font-medium">Berakhir</th>
                        <th className="py-2.5 px-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E7]">
                      {db.sales
                        .filter((s) => {
                          const q = warrantySearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            s.imei.toLowerCase().includes(q) ||
                            s.invoiceNumber.toLowerCase().includes(q) ||
                            s.customerName.toLowerCase().includes(q)
                          );
                        })
                        .map((s) => {
                          const isActive =
                            new Date(s.warrantyEndDate) >= new Date();
                          return (
                            <tr key={s.id}>
                              <td className="py-2.5 px-3 font-medium">
                                {s.invoiceNumber}
                              </td>
                              <td className="py-2.5 px-3">{s.customerName}</td>
                              <td className="py-2.5 px-3">
                                <p>{s.unitSummary}</p>
                                <p className="font-mono text-xs text-neutral-500">
                                  {s.imei}
                                </p>
                              </td>
                              <td className="py-2.5 px-3">
                                {formatDateID(s.warrantyEndDate)}
                              </td>
                              <td className="py-2.5 px-3">
                                <Badge
                                  text={isActive ? 'Aktif' : 'Berakhir'}
                                  tone={isActive ? 'success' : 'danger'}
                                />
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <form
                  onSubmit={handleAddClaim}
                  className="bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-3 h-fit"
                >
                  <h2 className="text-sm font-semibold">Catat Klaim Baru</h2>
                  <select
                    value={claimForm.invoiceNumber}
                    onChange={(e) =>
                      setClaimForm({ ...claimForm, invoiceNumber: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-xs sm:text-sm outline-none"
                  >
                    <option value="">-- Pilih Invoice --</option>
                    {db.sales.map((s) => (
                      <option key={s.id} value={s.invoiceNumber}>
                        {s.invoiceNumber} - {s.customerName} ({s.imei})
                      </option>
                    ))}
                  </select>
                  <textarea
                    rows={2}
                    value={claimForm.complaint}
                    onChange={(e) =>
                      setClaimForm({ ...claimForm, complaint: e.target.value })
                    }
                    placeholder="Keluhan / catatan komplain"
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] p-2.5 text-xs sm:text-sm outline-none"
                  />
                  <select
                    value={claimForm.status}
                    onChange={(e) =>
                      setClaimForm({ ...claimForm, status: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-xs sm:text-sm outline-none"
                  >
                    <option value="Menunggu">Menunggu</option>
                    <option value="Diproses">Diproses</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>
                  <input
                    type="text"
                    value={claimForm.resolution}
                    onChange={(e) =>
                      setClaimForm({ ...claimForm, resolution: e.target.value })
                    }
                    placeholder="Catatan penanganan (opsional)"
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-xs sm:text-sm outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#111111] text-white text-xs sm:text-sm font-medium"
                  >
                    Simpan Klaim
                  </button>
                </form>

                <div className="lg:col-span-2 bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-2.5">
                  <h2 className="text-sm font-semibold">Riwayat Klaim</h2>
                  {db.claims.map((c) => (
                    <div
                      key={c.id}
                      className="p-3 rounded-xl bg-[#F5F5F7] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm"
                    >
                      <div>
                        <p className="font-semibold">
                          {c.invoiceNumber} - {c.customerName}
                        </p>
                        <p className="text-xs text-neutral-600">
                          {c.unitSummary} (IMEI {c.imei}) - {c.complaint}
                        </p>
                        {c.resolution && (
                          <p className="text-xs text-neutral-500 mt-0.5">
                            Tindakan: {c.resolution}
                          </p>
                        )}
                      </div>
                      <select
                        value={c.status}
                        onChange={(e) =>
                          handleUpdateClaimStatus(c.id, e.target.value)
                        }
                        className="rounded-lg bg-white border border-[#E5E5E7] px-2.5 py-1.5 text-xs font-medium"
                      >
                        <option value="Menunggu">Menunggu</option>
                        <option value="Diproses">Diproses</option>
                        <option value="Selesai">Selesai</option>
                        <option value="Ditolak">Ditolak</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. SUPPLIERS */}
          {activeTab === 'suppliers' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleAddSupplier}
                className="bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-3 h-fit"
              >
                <h1 className="text-lg font-semibold">Tambah Supplier</h1>
                <input
                  type="text"
                  value={supplierForm.name}
                  onChange={(e) =>
                    setSupplierForm({ ...supplierForm, name: e.target.value })
                  }
                  placeholder="Nama supplier"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <input
                  type="text"
                  value={supplierForm.whatsapp}
                  onChange={(e) =>
                    setSupplierForm({
                      ...supplierForm,
                      whatsapp: e.target.value
                    })
                  }
                  placeholder="Nomor WhatsApp"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <input
                  type="text"
                  value={supplierForm.address}
                  onChange={(e) =>
                    setSupplierForm({
                      ...supplierForm,
                      address: e.target.value
                    })
                  }
                  placeholder="Alamat"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <input
                  type="number"
                  value={supplierForm.payables}
                  onChange={(e) =>
                    setSupplierForm({
                      ...supplierForm,
                      payables: e.target.value
                    })
                  }
                  placeholder="Saldo utang supplier (Rp)"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <input
                  type="text"
                  value={supplierForm.notes}
                  onChange={(e) =>
                    setSupplierForm({ ...supplierForm, notes: e.target.value })
                  }
                  placeholder="Catatan"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#111111] text-white text-xs sm:text-sm font-medium"
                >
                  Simpan Supplier
                </button>
              </form>

              <div className="lg:col-span-2 bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-3">
                <h2 className="text-sm font-semibold">
                  Database Supplier & Status Kepemilikan Unit
                </h2>
                {db.suppliers.map((sup) => {
                  const supUnits = db.units.filter(
                    (u) => u.supplierId === sup.id
                  );
                  return (
                    <div
                      key={sup.id}
                      className="p-3.5 rounded-xl bg-[#F5F5F7] space-y-1.5 text-xs sm:text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold">{sup.name}</p>
                        <span className="text-xs font-medium text-amber-700">
                          Utang: {formatRupiah(sup.payables)}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600">
                        WA: {sup.whatsapp || '-'} | {sup.address || '-'}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Unit terkait: {supUnits.length} unit | {sup.notes || '-'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 8. CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleAddCustomer}
                className="bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-3 h-fit"
              >
                <h1 className="text-lg font-semibold">Tambah Pelanggan</h1>
                <input
                  type="text"
                  value={custForm.name}
                  onChange={(e) =>
                    setCustForm({ ...custForm, name: e.target.value })
                  }
                  placeholder="Nama pelanggan"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <input
                  type="text"
                  value={custForm.whatsapp}
                  onChange={(e) =>
                    setCustForm({ ...custForm, whatsapp: e.target.value })
                  }
                  placeholder="Nomor WhatsApp"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <input
                  type="text"
                  value={custForm.address}
                  onChange={(e) =>
                    setCustForm({ ...custForm, address: e.target.value })
                  }
                  placeholder="Alamat"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <input
                  type="text"
                  value={custForm.notes}
                  onChange={(e) =>
                    setCustForm({ ...custForm, notes: e.target.value })
                  }
                  placeholder="Catatan pelanggan"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#111111] text-white text-xs sm:text-sm font-medium"
                >
                  Simpan Pelanggan
                </button>
              </form>

              <div className="lg:col-span-2 bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h2 className="text-sm font-semibold">Database Pelanggan</h2>
                  <input
                    type="text"
                    value={custSearch}
                    onChange={(e) => setCustSearch(e.target.value)}
                    placeholder="Cari nama atau WA..."
                    className="rounded-xl bg-[#F5F5F7] px-3 py-1.5 text-xs outline-none"
                  />
                </div>
                {db.customers
                  .filter((c) => {
                    const q = custSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      c.name.toLowerCase().includes(q) ||
                      c.whatsapp.toLowerCase().includes(q)
                    );
                  })
                  .map((c) => {
                    const custSales = db.sales.filter(
                      (s) => s.customerId === c.id || s.customerName === c.name
                    );
                    const totalSpent = custSales.reduce(
                      (sum, s) => sum + Number(s.totalAmount || 0),
                      0
                    );
                    return (
                      <div
                        key={c.id}
                        className="p-3.5 rounded-xl bg-[#F5F5F7] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm"
                      >
                        <div>
                          <p className="font-semibold">{c.name}</p>
                          <p className="text-xs text-neutral-600">
                            WA: {c.whatsapp || '-'} | {c.address || '-'}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {c.notes || '-'}
                          </p>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="font-semibold">
                            {formatRupiah(totalSpent)}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {custSales.length} transaksi
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* 9. FINANCE */}
          {activeTab === 'finance' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-semibold">Manajemen Keuangan</h1>
                <p className="text-xs sm:text-sm text-neutral-500">
                  Arus kas mengikuti uang masuk/keluar aktual; laba dihitung dari nilai jual dikurangi modal & biaya terkait
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
                  <p className="text-xs text-neutral-500">Pemasukan Kas</p>
                  <p className="text-lg font-semibold mt-1 text-emerald-700">
                    {formatRupiah(metrics.totalIncomeCash)}
                  </p>
                </div>
                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
                  <p className="text-xs text-neutral-500">Total Pengeluaran</p>
                  <p className="text-lg font-semibold mt-1 text-rose-700">
                    {formatRupiah(metrics.totalExpenses)}
                  </p>
                </div>
                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
                  <p className="text-xs text-neutral-500">Arus Kas Bersih</p>
                  <p className="text-lg font-semibold mt-1">
                    {formatRupiah(metrics.cashFlow)}
                  </p>
                </div>
                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4">
                  <p className="text-xs text-neutral-500">
                    Piutang / Utang Supplier
                  </p>
                  <p className="text-sm font-semibold mt-1 text-amber-700">
                    Piutang: {formatRupiah(metrics.customerReceivables)}
                  </p>
                  <p className="text-xs text-neutral-600">
                    Utang: {formatRupiah(metrics.supplierPayables)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleAddFinance}
                  className="bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-3 h-fit"
                >
                  <h2 className="text-sm font-semibold">
                    Catat Pemasukan / Pengeluaran
                  </h2>
                  <select
                    value={finForm.type}
                    onChange={(e) =>
                      setFinForm({
                        ...finForm,
                        type: e.target.value,
                        category:
                          e.target.value === 'Pemasukan'
                            ? 'Penjualan Aksesoris'
                            : 'Biaya Operasional'
                      })
                    }
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                  >
                    <option value="Pengeluaran">Pengeluaran</option>
                    <option value="Pemasukan">Pemasukan</option>
                  </select>

                  <select
                    value={finForm.category}
                    onChange={(e) =>
                      setFinForm({ ...finForm, category: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                  >
                    {finForm.type === 'Pemasukan' ? (
                      <>
                        <option value="Penjualan iPhone">Penjualan iPhone</option>
                        <option value="Penjualan Aksesoris">
                          Penjualan Aksesoris
                        </option>
                        <option value="Pendapatan Lainnya">
                          Pendapatan Lainnya
                        </option>
                      </>
                    ) : (
                      <>
                        <option value="Pembelian Stok">Pembelian Stok</option>
                        <option value="Ongkos Kirim">Ongkos Kirim</option>
                        <option value="Biaya Operasional">
                          Biaya Operasional
                        </option>
                        <option value="Biaya Servis">Biaya Servis</option>
                        <option value="Biaya Promosi">Biaya Promosi</option>
                        <option value="Pengeluaran Lainnya">
                          Pengeluaran Lainnya
                        </option>
                      </>
                    )}
                  </select>

                  <input
                    type="number"
                    value={finForm.amount}
                    onChange={(e) =>
                      setFinForm({ ...finForm, amount: e.target.value })
                    }
                    placeholder="Nominal (Rp)"
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                  />
                  <input
                    type="date"
                    value={finForm.date}
                    onChange={(e) =>
                      setFinForm({ ...finForm, date: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                  />
                  <input
                    type="text"
                    value={finForm.description}
                    onChange={(e) =>
                      setFinForm({ ...finForm, description: e.target.value })
                    }
                    placeholder="Keterangan transaksi"
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#111111] text-white text-xs sm:text-sm font-medium"
                  >
                    Simpan Catatan
                  </button>
                </form>

                <div className="lg:col-span-2 bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-2">
                  <h2 className="text-sm font-semibold mb-2">
                    Buku Kas Transaksi
                  </h2>
                  {db.finances.map((f) => (
                    <div
                      key={f.id}
                      className="p-3 rounded-xl bg-[#F5F5F7] flex items-center justify-between gap-2 text-xs sm:text-sm"
                    >
                      <div>
                        <p className="font-medium">{f.description}</p>
                        <p className="text-xs text-neutral-500">
                          {f.category} - {formatShortDate(f.date)}
                        </p>
                      </div>
                      <span
                        className={
                          'font-semibold ' +
                          (f.type === 'Pemasukan'
                            ? 'text-emerald-700'
                            : 'text-rose-700')
                        }
                      >
                        {f.type === 'Pemasukan' ? '+' : '-'}
                        {formatRupiah(f.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 10. REPORTS */}
          {activeTab === 'reports' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h1 className="text-xl font-semibold">
                    Laporan & Analisis Bisnis
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-500">
                    Filter rentang tanggal dan ekspor laporan ke CSV/Excel
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportToCSV(
                      'laporan-penjualan-adhya-phone',
                      [
                        'Invoice',
                        'Tanggal',
                        'Pelanggan',
                        'Unit',
                        'IMEI',
                        'Modal',
                        'Total',
                        'Laba Unit'
                      ],
                      db.sales.map((s) => [
                        s.invoiceNumber,
                        s.date,
                        s.customerName,
                        s.unitSummary,
                        s.imei,
                        s.costPrice,
                        s.totalAmount,
                        Number(s.totalAmount) - Number(s.costPrice)
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Laporan Penjualan</span>
                </button>
              </div>

              <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                <span className="text-neutral-500">Rentang Tanggal:</span>
                <input
                  type="date"
                  value={reportStart}
                  onChange={(e) => setReportStart(e.target.value)}
                  className="rounded-xl bg-[#F5F5F7] px-3 py-1.5 outline-none"
                />
                <span>s/d</span>
                <input
                  type="date"
                  value={reportEnd}
                  onChange={(e) => setReportEnd(e.target.value)}
                  className="rounded-xl bg-[#F5F5F7] px-3 py-1.5 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-2">
                  <h2 className="text-sm font-semibold">
                    Keuntungan per Unit Terjual
                  </h2>
                  {db.sales
                    .filter(
                      (s) =>
                        (!reportStart || s.date >= reportStart) &&
                        (!reportEnd || s.date <= reportEnd)
                    )
                    .map((s) => {
                      const profit =
                        Number(s.totalAmount || 0) - Number(s.costPrice || 0);
                      return (
                        <div
                          key={s.id}
                          className="p-2.5 rounded-xl bg-[#F5F5F7] flex items-center justify-between text-xs sm:text-sm"
                        >
                          <div>
                            <p className="font-medium">{s.unitSummary}</p>
                            <p className="text-xs text-neutral-500">
                              {s.invoiceNumber} - {formatShortDate(s.date)}
                            </p>
                          </div>
                          <span className="font-semibold text-emerald-700">
                            {formatRupiah(profit)}
                          </span>
                        </div>
                      );
                    })}
                </div>

                <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-2">
                  <h2 className="text-sm font-semibold">
                    Stok Paling Lama Belum Terjual
                  </h2>
                  {db.units
                    .filter((u) => u.status !== 'Terjual')
                    .slice()
                    .sort((a, b) =>
                      String(a.purchaseDate).localeCompare(String(b.purchaseDate))
                    )
                    .map((u) => (
                      <div
                        key={u.id}
                        className="p-2.5 rounded-xl bg-[#F5F5F7] flex items-center justify-between text-xs sm:text-sm"
                      >
                        <div>
                          <p className="font-medium">
                            {u.model} {u.storage} ({u.imei1})
                          </p>
                          <p className="text-xs text-neutral-500">
                            Masuk: {formatDateID(u.purchaseDate)}
                          </p>
                        </div>
                        <Badge text={u.status} tone={getStatusTone(u.status)} />
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* 11. STOCK OPNAME */}
          {activeTab === 'opname' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleSaveOpname}
                className="lg:col-span-2 bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-3"
              >
                <h1 className="text-xl font-semibold">Stock Opname Fisik</h1>
                <p className="text-xs sm:text-sm text-neutral-500">
                  Centang unit fisik yang sudah cocok dengan daftar sistem ({opnameCheckedIds.length}/{db.units.length})
                </p>
                <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E5E7] border border-[#E5E5E7] rounded-xl">
                  {db.units.map((u) => (
                    <label
                      key={u.id}
                      className="flex items-center justify-between p-3 text-xs sm:text-sm cursor-pointer hover:bg-[#F5F5F7]"
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={opnameCheckedIds.includes(u.id)}
                          onChange={() => toggleOpnameUnit(u.id)}
                        />
                        <div>
                          <p className="font-medium">
                            {u.model} {u.storage} - {u.color}
                          </p>
                          <p className="text-xs text-neutral-500 font-mono">
                            IMEI: {u.imei1}
                          </p>
                        </div>
                      </div>
                      <Badge text={u.status} tone={getStatusTone(u.status)} />
                    </label>
                  ))}
                </div>
                <input
                  type="text"
                  value={opnameNotes}
                  onChange={(e) => setOpnameNotes(e.target.value)}
                  placeholder="Catatan stock opname (opsional)"
                  className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#111111] text-white text-xs sm:text-sm font-medium"
                >
                  Simpan Hasil Stock Opname
                </button>
              </form>

              <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 space-y-2.5 h-fit">
                <h2 className="text-sm font-semibold">Riwayat Opname</h2>
                {db.stockOpname.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    Belum ada riwayat stock opname.
                  </p>
                ) : (
                  db.stockOpname.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3 rounded-xl bg-[#F5F5F7] text-xs space-y-0.5"
                    >
                      <p className="font-semibold">
                        {formatDateID(rec.date)} - {rec.checkedCount}/
                        {rec.totalInventory} unit
                      </p>
                      <p className="text-neutral-600">{rec.notes}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 12. SETTINGS & AUDIT LOG */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-[#E5E5E7] rounded-2xl p-4 sm:p-5 space-y-3 h-fit"
              >
                <h1 className="text-lg font-semibold">
                  Pengaturan Toko & Garansi
                </h1>
                <div>
                  <label className="block text-xs text-neutral-500 mb-1">
                    Nama Toko
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.storeName}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        storeName: e.target.value
                      })
                    }
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-500 mb-1">
                    Alamat Toko
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        address: e.target.value
                      })
                    }
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-neutral-500 mb-1">
                      WhatsApp Toko
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.whatsapp}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          whatsapp: e.target.value
                        })
                      }
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-500 mb-1">
                      Durasi Garansi Default (Hari)
                    </label>
                    <input
                      type="number"
                      value={settingsDraft.defaultWarrantyDays}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          defaultWarrantyDays: e.target.value
                        })
                      }
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-neutral-500 mb-1">
                    Ketentuan Garansi di Invoice
                  </label>
                  <textarea
                    rows={4}
                    value={settingsDraft.warrantyTerms}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        warrantyTerms: e.target.value
                      })
                    }
                    className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E7] p-3 text-xs outline-none"
                  />
                </div>
                {settingsSavedMsg && (
                  <p className="text-xs text-emerald-700">{settingsSavedMsg}</p>
                )}
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#111111] text-white text-xs sm:text-sm font-medium"
                >
                  Simpan Pengaturan
                </button>

                <div className="pt-4 border-t border-[#E5E5E7] flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5E5E7] text-xs font-medium hover:bg-[#F5F5F7]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Backup JSON</span>
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5E5E7] text-xs font-medium hover:bg-[#F5F5F7] cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Restore JSON</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleRestoreBackup}
                      className="hidden"
                    />
                  </label>
                </div>
              </form>

              <div className="bg-white border border-[#E5E5E7] rounded-2xl p-4 sm:p-5 space-y-2.5 h-fit">
                <h2 className="text-sm font-semibold">
                  Audit Log Aktivitas Pengguna
                </h2>
                <div className="max-h-96 overflow-y-auto space-y-2">
                  {db.auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-xl bg-[#F5F5F7] text-xs"
                    >
                      <p className="font-medium">
                        {log.user} - {log.action}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {formatDateID(log.time)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Unit Modal */}
      {unitModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveUnit}
            className="w-full max-w-xl bg-white border border-[#E5E5E7] rounded-2xl p-5 sm:p-6 space-y-3 my-auto"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E7]">
              <h2 className="text-base font-semibold">
                {editingUnitId ? 'Edit Unit iPhone' : 'Tambah Unit iPhone'}
              </h2>
              <button
                type="button"
                onClick={() => setUnitModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[#F5F5F7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Model iPhone
                </label>
                <input
                  type="text"
                  value={unitForm.model}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, model: e.target.value })
                  }
                  placeholder="iPhone 13 Pro"
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Kapasitas
                </label>
                <input
                  type="text"
                  value={unitForm.storage}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, storage: e.target.value })
                  }
                  placeholder="128GB"
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Warna
                </label>
                <input
                  type="text"
                  value={unitForm.color}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, color: e.target.value })
                  }
                  placeholder="Midnight"
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  IMEI 1 *
                </label>
                <input
                  type="text"
                  value={unitForm.imei1}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, imei1: e.target.value })
                  }
                  placeholder="15 digit IMEI"
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  IMEI 2
                </label>
                <input
                  type="text"
                  value={unitForm.imei2}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, imei2: e.target.value })
                  }
                  placeholder="Opsional"
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Serial Number
                </label>
                <input
                  type="text"
                  value={unitForm.serialNumber}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, serialNumber: e.target.value })
                  }
                  placeholder="Serial"
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Battery Health (%)
                </label>
                <input
                  type="number"
                  value={unitForm.batteryHealth}
                  onChange={(e) =>
                    setUnitForm({
                      ...unitForm,
                      batteryHealth: Number(e.target.value)
                    })
                  }
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Kondisi Fisik
                </label>
                <input
                  type="text"
                  value={unitForm.physicalCondition}
                  onChange={(e) =>
                    setUnitForm({
                      ...unitForm,
                      physicalCondition: e.target.value
                    })
                  }
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Face ID
                </label>
                <select
                  value={unitForm.faceId}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, faceId: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                >
                  <option value="Normal">Normal</option>
                  <option value="Bermasalah">Bermasalah</option>
                  <option value="Tidak Diketahui">Tidak Diketahui</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  True Tone
                </label>
                <select
                  value={unitForm.trueTone}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, trueTone: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                >
                  <option value="Normal">Normal</option>
                  <option value="Bermasalah">Bermasalah</option>
                  <option value="Tidak Diketahui">Tidak Diketahui</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Harga Modal (Rp)
                </label>
                <input
                  type="number"
                  value={unitForm.costPrice}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, costPrice: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Harga Jual (Rp)
                </label>
                <input
                  type="number"
                  value={unitForm.sellPrice}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, sellPrice: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Kepemilikan
                </label>
                <select
                  value={unitForm.ownership}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, ownership: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                >
                  {KEPEMILIKAN_LIST.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Status Stok
                </label>
                <select
                  value={unitForm.status}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, status: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                >
                  {STATUS_STOK_LIST.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Supplier
                </label>
                <select
                  value={unitForm.supplierId}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, supplierId: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm outline-none"
                >
                  {db.suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {unitError && (
              <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {unitError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUnitModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E5E5E7] text-xs font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium"
              >
                Simpan Unit
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
