import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard, Briefcase, Calendar, DollarSign, Award, RefreshCw,
  Plus, Search, CheckCircle2, Clock, AlertTriangle, XCircle, Building2,
  MapPin, ExternalLink, Sparkles, TrendingUp, Users, FileText, Download,
  ChevronRight, Trash2, Edit3, Send, Layers, Table as TableIcon, Kanban,
  Filter, Star, BookOpen, ShieldCheck, ArrowUpRight, Copy, Check, X, Info, Globe
} from 'lucide-react';

// ============================================================================
// CONSTANTS, OPTIONS & PRIORITY WEIGHTS
// ============================================================================
const PRIORITY_WEIGHTS = {
  edu: 0.15,
  exp: 0.15,
  comp: 0.20,
  stab: 0.15,
  car: 0.15,
  goal: 0.10,
  loc: 0.10,
};

const STAGES_22 = [
  'Job Vacancy Found', 'Application Preparation', 'Application Submitted',
  'Administrative Screening', 'Online Assessment', 'Written Test',
  'Technical Test', 'Psychometric Test', 'English Test',
  'HR Interview', 'User Interview', 'Panel Interview',
  'Background Check', 'Medical Check-Up', 'Final Interview',
  'Job Offering', 'Salary Negotiation', 'Contract Signing',
  'Hired', 'Rejected', 'Withdrawn', 'No Response / On Hold'
];

const STATUS_OPTIONS = [
  'Draft / Persiapan', 'Terkirim / Menunggu Respons', 'Sedang Diproses',
  'Offering', 'Diterima / Hired', 'Ditolak', 'Mengundurkan Diri',
  'Tidak Ada Respons / On Hold'
];

const SOURCE_OPTIONS = [
  'LinkedIn',
  'JobStreet',
  'Email Langsung',
  'Website Karir Perusahaan',
  'Glints',
  'Kalibrr',
  'Portal BUMN / SSCASN',
  'Referral / Kenalan',
  'WhatsApp HR',
  'Instagram / Media Sosial',
  'Job Fair / Walk-in',
  'Lainnya'
];

const SECTORS = [
  'Hukum & Legal', 'Perbankan & Keuangan', 'Energi & Pertambangan',
  'Teknologi & Startup', 'Pemerintahan & Publik', 'Manufaktur & FMCG',
  'Telekomunikasi', 'Infrastruktur & Properti', 'Kesehatan & Farmasi',
  'Pendidikan & Riset', 'Sosial & NGO', 'Lainnya'
];

const COMPANY_TYPES = [
  'BUMN', 'BUMD', 'BUMN Subsidiary', 'Kementerian', 'Lembaga Negara',
  'Swasta Nasional', 'Multinasional', 'Startup', 'Law Firm / Konsultan', 'NGO', 'Lainnya'
];

const TEST_CATEGORIES = [
  'Tes Administrasi', 'Tes Numerik', 'Tes Logika', 'Tes Verbal',
  'Tes Bahasa Inggris', 'Tes Kepribadian', 'Psikotes',
  'Tes Kompetensi Teknis', 'Wawancara HR', 'Wawancara User', 'Wawancara Panel'
];

const calcPriorityScore = (scores) => {
  const s = {
    edu: Number(scores?.edu ?? 80),
    exp: Number(scores?.exp ?? 80),
    comp: Number(scores?.comp ?? 80),
    stab: Number(scores?.stab ?? 80),
    car: Number(scores?.car ?? 80),
    goal: Number(scores?.goal ?? 80),
    loc: Number(scores?.loc ?? 80),
  };
  const total =
    s.edu * PRIORITY_WEIGHTS.edu +
    s.exp * PRIORITY_WEIGHTS.exp +
    s.comp * PRIORITY_WEIGHTS.comp +
    s.stab * PRIORITY_WEIGHTS.stab +
    s.car * PRIORITY_WEIGHTS.car +
    s.goal * PRIORITY_WEIGHTS.goal +
    s.loc * PRIORITY_WEIGHTS.loc;
  return Math.round(total * 10) / 10;
};

const getPriorityCategory = (score) => {
  if (score >= 85) return { label: 'Excellent Opportunity', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  if (score >= 70) return { label: 'High Priority', color: 'bg-blue-100 text-blue-800 border-blue-200' };
  if (score >= 55) return { label: 'Medium Priority', color: 'bg-amber-100 text-amber-800 border-amber-200' };
  if (score >= 40) return { label: 'Low Priority', color: 'bg-slate-200 text-slate-700 border-slate-300' };
  return { label: 'Reconsider', color: 'bg-rose-100 text-rose-800 border-rose-200' };
};

const getStatusBadge = (status) => {
  switch (status) {
    case 'Diterima / Hired':
    case 'Offering':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Sedang Diproses':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Terkirim / Menunggu Respons':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Ditolak':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-200 text-slate-700 border-slate-300';
  }
};

const getSourceBadge = (source) => {
  switch (source) {
    case 'LinkedIn':
      return 'bg-sky-100 text-sky-800 border-sky-200';
    case 'JobStreet':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'Email Langsung':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'Glints':
      return 'bg-cyan-100 text-cyan-800 border-cyan-200';
    case 'Portal BUMN / SSCASN':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'Referral / Kenalan':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-300';
  }
};

const formatIDR = (num) => {
  const n = Number(num || 0);
  if (!n) return '-';
  return 'Rp ' + n.toLocaleString('id-ID');
};

const daysBetween = (d1, d2 = new Date().toISOString().split('T')[0]) => {
  if (!d1) return 0;
  const a = new Date(d1);
  const b = new Date(d2);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
};

// ============================================================================
// CLEAN INITIAL DATASETS (0 DUMMY DATA)
// ============================================================================
const INITIAL_APPLICATIONS = [];
const INITIAL_STAGES = [];
const INITIAL_SCHEDULES = [];
const INITIAL_TESTS = [];
const INITIAL_NETWORKING = [];
const INITIAL_STAR_BANK = [];

// ============================================================================
// SMART JD / QUALIFICATION EXTRACTOR ENGINE (NO FAKE FALLBACKS)
// ============================================================================
function detectSourceFromInput(text, link) {
  const combined = `${link} ${text}`;
  if (/linkedin/i.test(combined)) return 'LinkedIn';
  if (/jobstreet/i.test(combined)) return 'JobStreet';
  if (/glints/i.test(combined)) return 'Glints';
  if (/kalibrr/i.test(combined)) return 'Kalibrr';
  if (/sscasn|bumn|rekrutmenbersama/i.test(combined)) return 'Portal BUMN / SSCASN';
  if (/mailto:|kirim\s*cv\s*ke\s*email|@[\w.-]+\.[a-z]{2,}/i.test(combined)) return 'Email Langsung';
  if (/wa\.me|whatsapp|08\d{8,11}/i.test(combined)) return 'WhatsApp HR';
  if (/instagram\.com|ig\s*story/i.test(combined)) return 'Instagram / Media Sosial';
  if (/referral|direkomendasikan|kenalan/i.test(combined)) return 'Referral / Kenalan';
  if (link) return 'Website Karir Perusahaan';
  return '';
}

function extractJobDetails(rawText, rawLink) {
  const text = (rawText || '').trim();
  const link = (rawLink || '').trim();
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  const detectedSource = detectSourceFromInput(text, link) || 'LinkedIn';

  // Try parsing readable slug from URL (e.g. /jobs/view/corporate-legal-at-pt-abc-12345)
  let slugPosition = '';
  let slugCompany = '';
  if (link) {
    try {
      const urlObj = new URL(link);
      const pathParts = urlObj.pathname.split('/').filter(Boolean);
      const slugCandidate = pathParts.find(p => p.includes('-') && !['search-results', 'jobs', 'view'].includes(p.toLowerCase()));
      if (slugCandidate) {
        const cleaned = slugCandidate.replace(/-\d+$/, '').replace(/-/g, ' ');
        const atSplit = cleaned.split(/\s+at\s+/i);
        const toTitle = (str) => str.replace(/\b\w/g, c => c.toUpperCase()).trim();
        if (atSplit.length >= 2) {
          slugPosition = toTitle(atSplit[0]);
          slugCompany = toTitle(atSplit[1]);
        } else if (cleaned.length > 4) {
          slugPosition = toTitle(cleaned);
        }
      }
    } catch {
      // Ignore invalid URL format
    }
  }

  // If neither text nor readable URL slug exists, return warning without fabricating data
  if (!text && !slugPosition && !slugCompany) {
    return {
      isEmptyExtraction: true,
      warningMsg:
        `Kanal otomatis terdeteksi sebagai "${detectedSource}". Namun browser tidak bisa membaca isi halaman link secara langsung. Silakan copy-paste teks lowongan ke kotak di atas atau langsung ketik Nama Perusahaan & Posisi di bawah.`,
      source: detectedSource,
    };
  }

  // Detect Company (ONLY from text or readable URL slug)
  let company = slugCompany;
  const compLabelMatch = text.match(/(?:Perusahaan|Company|Instansi)\s*[:\-]\s*([^\n]+)/i);
  const ptMatch = text.match(/(?:PT|CV|Yayasan|Kementerian|Bank|Assegaf|Firma)\s+[A-Z0-9][A-Za-z0-9\s.&()-]{2,45}/);
  if (compLabelMatch) {
    company = compLabelMatch[1].trim();
  } else if (ptMatch) {
    company = ptMatch[0].split(/\n| - | – | \| /)[0].trim();
  } else if (lines.length >= 2 && lines[1].length <= 55) {
    company = lines[1];
  }

  // Detect Position (ONLY from text or readable URL slug)
  let position = slugPosition;
  const posMatch = text.match(/(?:Posisi|Position|Role|Lowongan|Jabatan)\s*[:\-]\s*([^\n]+)/i);
  if (posMatch) {
    position = posMatch[1].trim();
  } else if (lines[0] && lines[0].length <= 75) {
    position = lines[0];
  }

  // Detect Location
  const cities = ['Jakarta Selatan', 'Jakarta Pusat', 'Jakarta Utara', 'Jakarta Barat', 'Jakarta Timur', 'Jakarta', 'Bandung', 'Surabaya', 'Tangerang', 'BSD', 'Bekasi', 'Bogor', 'Semarang', 'Yogyakarta', 'Medan', 'Makassar', 'Bali'];
  const location = cities.find(c => new RegExp(c, 'i').test(text + ' ' + link)) || '';

  // Detect Work System
  let workSystem = 'WFO';
  if (/hybrid/i.test(text)) workSystem = 'Hybrid';
  else if (/wfh|remote|work from home/i.test(text)) workSystem = 'WFH';

  // Detect Sector & Company Type
  let sector = 'Hukum & Legal';
  if (/bank|finansial|fintech|keuangan|asuransi/i.test(text)) sector = 'Perbankan & Keuangan';
  else if (/energi|migas|tambang|pertamina/i.test(text)) sector = 'Energi & Pertambangan';
  else if (/teknologi|startup|digital|aplikasi|software|saas/i.test(text)) sector = 'Teknologi & Startup';
  else if (/kementerian|pemerintah|asn|cpns/i.test(text)) sector = 'Pemerintahan & Publik';
  else if (/telekomunikasi|telkom/i.test(text)) sector = 'Telekomunikasi';

  let companyType = 'Swasta Nasional';
  if (/bumn|persero/i.test(text)) companyType = 'BUMN';
  else if (/kementerian/i.test(text)) companyType = 'Kementerian';
  else if (/law firm|partners|konsultan hukum/i.test(text)) companyType = 'Law Firm / Konsultan';
  else if (/startup|tech/i.test(text)) companyType = 'Startup';
  else if (/tbk|multinasional|global/i.test(text)) companyType = 'Multinasional';

  // Detect Salary ONLY if explicitly written in text
  let expectedSalary = 0;
  const salMatch =
    text.match(/(?:Rp\.?\s*)(\d{1,2})[.,](\d{3})[.,]000/i) ||
    text.match(/(?:IDR\s*)(\d{1,2})[.,](\d{3})[.,]000/i) ||
    text.match(/(\d{1,2}(?:[.,]\d)?)\s*(?:juta|jt)\b/i);
  if (salMatch) {
    if (salMatch[2]) {
      expectedSalary = Number(`${salMatch[1]}${salMatch[2]}000`);
    } else {
      expectedSalary = Math.round(Number(salMatch[1].replace(',', '.')) * 1000000);
    }
  }

  let fitAnalysis = '';
  let qualSummary = '';
  const strengths = [];
  const gaps = [];

  if (text) {
    if (/s1\s*hukum|ilmu hukum|bachelor.*law/i.test(text)) strengths.push('Pendidikan S1 Ilmu Hukum');
    if (/pkpa|upa|advokat|peradi/i.test(text)) strengths.push('Sertifikasi PKPA / UPA');
    if (/contract|kontrak|perjanjian|drafting|redlin/i.test(text)) strengths.push('Contract Drafting & Review');
    if (/compliance|kepatuhan|gcg|pdp|regulasi/i.test(text)) strengths.push('Compliance & Regulasi');
    if (/inggris|english|toefl|ielts/i.test(text)) strengths.push('Legal English');

    if (/migas|psc|pertambangan/i.test(text)) gaps.push('Perdalam regulasi teknis sektor energi/migas');
    if (/pasar modal|ipo|ojk/i.test(text)) gaps.push('Siapkan contoh penanganan keterbukaan informasi OJK');
    if (/5\s*tahun|5\+\s*years|manager/i.test(text)) gaps.push('Persyaratan tahun pengalaman cukup senior');

    const matchPct = Math.min(96, 75 + strengths.length * 4 - gaps.length * 4);
    fitAnalysis = `Cocok ${matchPct}%: ${
      strengths.length ? 'Kuat pada ' + strengths.join(', ') + '. ' : 'Kualifikasi umum selaras. '
    }${gaps.length ? 'Catatan gap: ' + gaps.join('; ') + '.' : 'Tidak ada gap kritikal terdeteksi.'}`;

    qualSummary = lines.slice(1, 5).join(' • ').slice(0, 220);
  }

  return {
    isEmptyExtraction: false,
    warningMsg: !text
      ? `Kanal terdeteksi: ${detectedSource}. Judul posisi/perusahaan berhasil dibaca dari link URL.`
      : '',
    company,
    position,
    location,
    workSystem,
    source: detectedSource,
    sector,
    companyType,
    expectedSalary,
    qualifications: qualSummary,
    fitAnalysis,
    scores: {
      edu: /hukum/i.test(text) ? 92 : 80,
      exp: strengths.length ? Math.min(95, 78 + strengths.length * 4) : 80,
      comp: expectedSalary >= 12000000 ? 88 : 80,
      stab: companyType === 'BUMN' || companyType === 'Kementerian' ? 94 : 80,
      car: 80,
      goal: 80,
      loc: workSystem === 'Hybrid' ? 88 : 80,
    }
  };
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const todayStr = new Date().toISOString().split('T')[0];

  const [activeTab, setActiveTab] = useState('dashboard');
  const [dataMode, setDataMode] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [sectorFilter, setSectorFilter] = useState('Semua');
  const [sourceFilter, setSourceFilter] = useState('Semua'); // NEW: Filter berdasarkan Kanal Apply
  const [pipelineView, setPipelineView] = useState('table'); // 'table' | 'kanban'
  const [selectedKpiKey, setSelectedKpiKey] = useState(null);

  // Persistent State in LocalStorage (Clean Key - 0 Dummy Data)
  const [applications, setApplications] = useState(() => {
    const saved = localStorage.getItem('cp_applications_clean_v1');
    return saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
  });
  const [stages, setStages] = useState(() => {
    const saved = localStorage.getItem('cp_stages_clean_v1');
    return saved ? JSON.parse(saved) : INITIAL_STAGES;
  });
  const [schedules, setSchedules] = useState(() => {
    const saved = localStorage.getItem('cp_schedules_clean_v1');
    return saved ? JSON.parse(saved) : INITIAL_SCHEDULES;
  });
  const [tests, setTests] = useState(() => {
    const saved = localStorage.getItem('cp_tests_clean_v1');
    return saved ? JSON.parse(saved) : INITIAL_TESTS;
  });
  const [networking, setNetworking] = useState(() => {
    const saved = localStorage.getItem('cp_networking_clean_v1');
    return saved ? JSON.parse(saved) : INITIAL_NETWORKING;
  });
  const [starBank, setStarBank] = useState(() => {
    const saved = localStorage.getItem('cp_star_clean_v1');
    return saved ? JSON.parse(saved) : INITIAL_STAR_BANK;
  });
  const [webhookUrl, setWebhookUrl] = useState(() => {
    return localStorage.getItem('cp_webhook_url') || import.meta.env?.VITE_GOOGLE_SHEETS_WEBHOOK_URL || '';
  });
  const [currentSalaryBenchmark, setCurrentSalaryBenchmark] = useState(8500000);
  const [syncStatus, setSyncStatus] = useState({ state: 'idle', msg: '' });

  // Modals & Drawers
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState(null);

  // Quick-Add Form State
  const [qaRawText, setQaRawText] = useState('');
  const [qaLink, setQaLink] = useState('');
  const [qaNotice, setQaNotice] = useState('');
  const [qaForm, setQaForm] = useState({
    dataType: 'Aktual',
    appliedDate: todayStr,
    company: '',
    companyType: 'Swasta Nasional',
    sector: 'Hukum & Legal',
    position: '',
    division: 'Legal & Compliance',
    location: '',
    workSystem: 'WFO',
    source: 'LinkedIn',
    status: 'Terkirim / Menunggu Respons',
    currentStage: 'Application Submitted',
    expectedSalary: 0,
    qualifications: '',
    fitAnalysis: '',
    notes: '',
    scores: { edu: 80, exp: 80, comp: 80, stab: 80, car: 80, goal: 80, loc: 80 }
  });

  // New Stage Form inside Drawer
  const [newStageForm, setNewStageForm] = useState({
    stage: 'HR Interview',
    date: todayStr,
    time: '10:00',
    media: 'Google Meet',
    status: 'Terjadwal',
    result: 'Menunggu',
    notes: ''
  });

  // New Schedule Form
  const [newSchedForm, setNewSchedForm] = useState({
    appId: '',
    activityType: 'Wawancara User',
    stage: 'User Interview',
    date: todayStr,
    time: '10:00 WIB',
    locationOrLink: 'Google Meet',
    deadline: todayStr,
    prepStatus: 'Sedang Dipersiapkan',
    notes: ''
  });

  useEffect(() => { localStorage.setItem('cp_applications_clean_v1', JSON.stringify(applications)); }, [applications]);
  useEffect(() => { localStorage.setItem('cp_stages_clean_v1', JSON.stringify(stages)); }, [stages]);
  useEffect(() => { localStorage.setItem('cp_schedules_clean_v1', JSON.stringify(schedules)); }, [schedules]);
  useEffect(() => { localStorage.setItem('cp_tests_clean_v1', JSON.stringify(tests)); }, [tests]);
  useEffect(() => { localStorage.setItem('cp_networking_clean_v1', JSON.stringify(networking)); }, [networking]);
  useEffect(() => { localStorage.setItem('cp_star_clean_v1', JSON.stringify(starBank)); }, [starBank]);

  // Enriched & Filtered Applications
  const enrichedApps = useMemo(() => {
    return applications.map(app => {
      const priorityScore = calcPriorityScore(app.scores);
      const priorityCat = getPriorityCategory(priorityScore);
      const daysSinceUpdate = daysBetween(app.lastUpdate || app.appliedDate, todayStr);
      const isClosed = ['Diterima / Hired', 'Ditolak', 'Mengundurkan Diri'].includes(app.status);
      const needsFollowUp = !isClosed && daysSinceUpdate >= 7;
      const responseDays = app.responseDate ? Math.max(0, daysBetween(app.appliedDate, app.responseDate)) : null;
      return {
        ...app,
        priorityScore,
        priorityCat,
        daysSinceUpdate,
        needsFollowUp,
        responseDays
      };
    });
  }, [applications, todayStr]);

  const filteredApps = useMemo(() => {
    return enrichedApps.filter(app => {
      if (dataMode !== 'Semua' && app.dataType !== dataMode) return false;
      if (statusFilter !== 'Semua' && app.status !== statusFilter) return false;
      if (sectorFilter !== 'Semua' && app.sector !== sectorFilter) return false;
      if (sourceFilter !== 'Semua' && app.source !== sourceFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          app.company.toLowerCase().includes(q) ||
          app.position.toLowerCase().includes(q) ||
          app.id.toLowerCase().includes(q) ||
          (app.source || '').toLowerCase().includes(q) ||
          (app.location || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [enrichedApps, dataMode, statusFilter, sectorFilter, sourceFilter, searchQuery]);

  // Executive Dashboard KPIs + Drill-Down Lists
  const kpis = useMemo(() => {
    const totalPositions = filteredApps.length;
    const uniqueCompanies = new Set(filteredApps.map(a => a.company)).size;
    const inProgressApps = filteredApps.filter(a => a.status === 'Sedang Diproses');
    const waitingRespApps = filteredApps.filter(a => a.status === 'Terkirim / Menunggu Respons');
    const offeringApps = filteredApps.filter(a => a.status === 'Offering' || a.status === 'Diterima / Hired');
    const hiredApps = filteredApps.filter(a => a.status === 'Diterima / Hired');
    const rejectedApps = filteredApps.filter(a => a.status === 'Ditolak');
    const withdrawnApps = filteredApps.filter(a => ['Mengundurkan Diri', 'Tidak Ada Respons / On Hold'].includes(a.status));

    const appIdsSet = new Set(filteredApps.map(a => a.id));
    const reachedInterviewApps = filteredApps.filter(a =>
      ['HR Interview', 'User Interview', 'Panel Interview', 'Final Interview', 'Job Offering', 'Salary Negotiation', 'Contract Signing', 'Hired'].includes(a.currentStage) ||
      stages.some(s => s.appId === a.id && s.stage.includes('Interview'))
    );

    const successRate = totalPositions ? ((hiredApps.length / totalPositions) * 100).toFixed(1) : '0.0';
    const interviewRate = totalPositions ? ((reachedInterviewApps.length / totalPositions) * 100).toFixed(1) : '0.0';
    const offeringRate = totalPositions ? ((offeringApps.length / totalPositions) * 100).toFixed(1) : '0.0';

    const respondedApps = filteredApps.filter(a => a.responseDays !== null && a.responseDays >= 0);
    const avgRespDays = respondedApps.length
      ? (respondedApps.reduce((acc, v) => acc + v.responseDays, 0) / respondedApps.length).toFixed(1)
      : '0.0';

    const followUpApps = filteredApps.filter(a => a.needsFollowUp);
    const upcoming7Schedules = schedules.filter(s => {
      if (s.attendance === 'Hadir / Selesai' || s.attendance === 'Dibatalkan') return false;
      if (dataMode !== 'Semua' && !appIdsSet.has(s.appId)) return false;
      const diff = daysBetween(todayStr, s.date);
      return diff >= 0 && diff <= 7;
    });
    const upcoming7AppIds = new Set(upcoming7Schedules.map(s => s.appId));
    const upcoming7Apps = filteredApps.filter(a => upcoming7AppIds.has(a.id));

    const avgScore = totalPositions
      ? (filteredApps.reduce((acc, a) => acc + a.priorityScore, 0) / totalPositions).toFixed(1)
      : '0.0';

    const top5 = [...filteredApps].sort((a, b) => b.priorityScore - a.priorityScore).slice(0, 5);

    const funnel = [
      { label: 'Total Lamaran', count: totalPositions, color: 'bg-[#1B365D]' },
      { label: 'Lolos Administrasi', count: filteredApps.filter(a => !['Draft / Persiapan', 'Application Submitted', 'No Response / On Hold'].includes(a.currentStage)).length, color: 'bg-[#2C5282]' },
      { label: 'Tahap Tes', count: filteredApps.filter(a => ['Online Assessment', 'Written Test', 'Technical Test', 'Psychometric Test', 'English Test', 'HR Interview', 'User Interview', 'Panel Interview', 'Final Interview', 'Job Offering', 'Salary Negotiation', 'Hired'].includes(a.currentStage)).length, color: 'bg-blue-600' },
      { label: 'Tahap Wawancara', count: reachedInterviewApps.length, color: 'bg-teal-600' },
      { label: 'Tahap Offering', count: offeringApps.length, color: 'bg-emerald-600' },
      { label: 'Diterima / Hired', count: hiredApps.length, color: 'bg-emerald-700' },
    ];

    const cards = [
      { key: 'companies', label: 'Total Perusahaan', val: uniqueCompanies, sub: 'Instansi unik', accent: 'border-t-[#1B365D]', list: filteredApps },
      { key: 'positions', label: 'Total Posisi', val: totalPositions, sub: 'Total lamaran', accent: 'border-t-[#1B365D]', list: filteredApps },
      { key: 'inProgress', label: 'Sedang Diproses', val: inProgressApps.length, sub: 'Seleksi aktif', accent: 'border-t-blue-600', color: 'text-blue-700', list: inProgressApps },
      { key: 'waiting', label: 'Menunggu Respons', val: waitingRespApps.length, sub: 'Belum ada kabar', accent: 'border-t-amber-500', color: 'text-amber-700', list: waitingRespApps },
      { key: 'offering', label: 'Mencapai Offering', val: offeringApps.length, sub: 'Offering & Hired', accent: 'border-t-emerald-600', color: 'text-emerald-700', list: offeringApps },
      { key: 'hired', label: 'Diterima / Hired', val: hiredApps.length, sub: `Sukses ${successRate}%`, accent: 'border-t-emerald-700', color: 'text-emerald-800', list: hiredApps },
      { key: 'rejected', label: 'Lamaran Ditolak', val: rejectedApps.length, sub: 'Tidak lolos', accent: 'border-t-rose-600', color: 'text-rose-700', list: rejectedApps },
      { key: 'withdrawn', label: 'Tidak Dilanjutkan', val: withdrawnApps.length, sub: 'Withdrawn / Hold', accent: 'border-t-slate-500', color: 'text-slate-600', list: withdrawnApps },
      { key: 'interview', label: 'Interview Rate', val: `${interviewRate}%`, sub: `${reachedInterviewApps.length} wawancara`, accent: 'border-t-[#2C5282]', list: reachedInterviewApps },
      { key: 'response', label: 'Rata-rata Respons', val: `${avgRespDays} Hr`, sub: `${respondedApps.length} direspons`, accent: 'border-t-teal-600', list: respondedApps },
      { key: 'upcoming7', label: 'Seleksi 7 Hari', val: upcoming7Schedules.length, sub: 'Agenda terdekat', accent: 'border-t-blue-600', color: 'text-blue-700', list: upcoming7Apps },
      { key: 'followup', label: 'Perlu Follow-Up', val: followUpApps.length, sub: '>= 7 hari pasif', accent: 'border-t-amber-600', color: 'text-amber-700', list: followUpApps },
    ];

    return {
      totalPositions, uniqueCompanies, inProgress: inProgressApps.length, waitingResp: waitingRespApps.length,
      offering: offeringApps.length, hired: hiredApps.length, rejected: rejectedApps.length,
      withdrawn: withdrawnApps.length, successRate, interviewRate, offeringRate,
      avgRespDays, followUpCount: followUpApps.length, upcoming7Days: upcoming7Schedules.length,
      avgScore, top5, funnel, cards
    };
  }, [filteredApps, stages, schedules, dataMode, todayStr]);

  const activeKpiCard = useMemo(() => {
    if (!selectedKpiKey) return null;
    return kpis.cards.find(c => c.key === selectedKpiKey) || null;
  }, [selectedKpiKey, kpis.cards]);

  // Handlers
  const handleLinkChange = (val) => {
    setQaLink(val);
    const detected = detectSourceFromInput(qaRawText, val);
    if (detected) {
      setQaForm(prev => ({ ...prev, source: detected }));
    }
  };

  const handleRunSmartExtract = () => {
    const result = extractJobDetails(qaRawText, qaLink);
    setQaNotice(result.warningMsg || '');

    if (result.isEmptyExtraction) {
      setQaForm(prev => ({
        ...prev,
        source: result.source || prev.source,
      }));
      return;
    }

    const { isEmptyExtraction, warningMsg, ...fields } = result;
    setQaForm(prev => ({
      ...prev,
      ...fields,
    }));
  };

  const fillSampleJD = () => {
    const sample = `Senior Corporate Legal Counsel\nPT Mandiri Sekuritas\nLokasi: Jakarta Selatan (Hybrid 3:2)\nKualifikasi:\n- Pendidikan minimal S1 Ilmu Hukum dari universitas terkemuka, memiliki sertifikat PKPA / UPA menjadi nilai tambah.\n- Pengalaman minimal 2 tahun di bidang Corporate Legal, Contract Drafting, atau Pasar Modal OJK.\n- Fasih berbahasa Inggris (lisan & tulisan) untuk review perjanjian komersial.\n- Estimasi kompensasi Rp 14.500.000 per bulan + bonus kinerja.`;
    setQaRawText(sample);
    setQaLink('https://careers.mandirisekuritas.co.id/corporate-legal');
    const result = extractJobDetails(sample, 'https://careers.mandirisekuritas.co.id/corporate-legal');
    setQaNotice(result.warningMsg || '');
    const { isEmptyExtraction, warningMsg, ...fields } = result;
    setQaForm(prev => ({ ...prev, ...fields }));
  };

  const resetQuickAddForm = () => {
    setQaRawText('');
    setQaLink('');
    setQaNotice('');
    setQaForm({
      dataType: 'Aktual',
      appliedDate: todayStr,
      company: '',
      companyType: 'Swasta Nasional',
      sector: 'Hukum & Legal',
      position: '',
      division: 'Legal & Compliance',
      location: '',
      workSystem: 'WFO',
      source: 'LinkedIn',
      status: 'Terkirim / Menunggu Respons',
      currentStage: 'Application Submitted',
      expectedSalary: 0,
      qualifications: '',
      fitAnalysis: '',
      notes: '',
      scores: { edu: 80, exp: 80, comp: 80, stab: 80, car: 80, goal: 80, loc: 80 }
    });
  };

  const handleSaveNewApplication = (e) => {
    e.preventDefault();
    if (!qaForm.company || !qaForm.position) return;
    const ym = qaForm.appliedDate ? qaForm.appliedDate.slice(2, 4) + qaForm.appliedDate.slice(5, 7) : '2612';
    const nextNum = String(applications.length + 1).padStart(3, '0');
    const newId = `APP-${ym}-${nextNum}`;

    const newApp = {
      ...qaForm,
      id: newId,
      location: qaForm.location || 'Indonesia',
      jobLink: qaLink || '',
      lastUpdate: qaForm.appliedDate,
      responseDate: '',
      finalResult: 'Menunggu',
      offeredSalary: 0,
      fixedAllowance: 0,
      varAllowance: 0,
      annualBonus: 0,
      thr: 0,
      livingCost: (qaForm.location || '').includes('Bandung') ? 4200000 : (qaForm.location || '').includes('Surabaya') ? 4000000 : 5800000,
      nonCashScore: 85,
      bpjs: 'Kes & TK Ditanggung Penuh',
      insurance: 'Asuransi Kesehatan Korporasi',
      leaveDays: 14,
      hrName: 'Tim Rekrutmen HR',
      hrContact: '-',
      employmentStatus: 'Tetap / PKWTT',
      careerLevel: 'Mid-Level',
    };

    setApplications(prev => [newApp, ...prev]);
    setStages(prev => [
      {
        logId: `TRK-${String(prev.length + 1).padStart(3, '0')}`,
        appId: newId,
        company: newApp.company,
        position: newApp.position,
        stage: newApp.currentStage,
        date: newApp.appliedDate,
        time: '09:00',
        media: newApp.source,
        status: 'Selesai',
        result: 'Menunggu',
        notes: `Lamaran dikirim melalui kanal: ${newApp.source}.`
      },
      ...prev
    ]);
    setShowQuickAdd(false);
    resetQuickAddForm();
    if (qaForm.dataType === 'Aktual' && dataMode === 'Contoh (Dummy)') {
      setDataMode('Semua');
    }
  };

  const handleAddStageLog = (e) => {
    e.preventDefault();
    const targetApp = applications.find(a => a.id === selectedAppId);
    if (!targetApp) return;

    const newLog = {
      logId: `TRK-${String(stages.length + 1).padStart(3, '0')}`,
      appId: targetApp.id,
      company: targetApp.company,
      position: targetApp.position,
      ...newStageForm
    };
    setStages(prev => [newLog, ...prev]);

    let nextStatus = targetApp.status;
    if (newStageForm.stage === 'Hired') nextStatus = 'Diterima / Hired';
    else if (newStageForm.stage === 'Rejected' || newStageForm.result === 'Tidak Lolos') nextStatus = 'Ditolak';
    else if (newStageForm.stage === 'Withdrawn') nextStatus = 'Mengundurkan Diri';
    else if (['Job Offering', 'Salary Negotiation', 'Contract Signing'].includes(newStageForm.stage)) nextStatus = 'Offering';
    else nextStatus = 'Sedang Diproses';

    setApplications(prev =>
      prev.map(a =>
        a.id === targetApp.id
          ? {
              ...a,
              currentStage: newStageForm.stage,
              status: nextStatus,
              lastUpdate: newStageForm.date,
              responseDate: a.responseDate || newStageForm.date
            }
          : a
      )
    );
    setNewStageForm(prev => ({ ...prev, notes: '' }));
  };

  const handleAddSchedule = (e) => {
    e.preventDefault();
    const targetApp = applications.find(a => a.id === newSchedForm.appId) || applications[0];
    if (!targetApp) return;
    const item = {
      id: `SCH-${String(schedules.length + 1).padStart(2, '0')}`,
      appId: targetApp.id,
      company: targetApp.company,
      position: targetApp.position,
      ...newSchedForm,
      attendance: 'Terjadwal'
    };
    setSchedules(prev => [item, ...prev]);
    setNewSchedForm(prev => ({ ...prev, notes: '' }));
  };

  const handleSyncGoogleSheets = async () => {
    if (!webhookUrl.trim()) {
      setSyncStatus({ state: 'error', msg: 'Masukkan URL Web App Google Apps Script (/exec) terlebih dahulu.' });
      return;
    }
    localStorage.setItem('cp_webhook_url', webhookUrl.trim());
    setSyncStatus({ state: 'loading', msg: 'Menyinkronkan data ke Google Sheets...' });
    try {
      const payload = {
        applications: enrichedApps,
        stages,
        schedules,
        tests,
        networking
      };
      await fetch(webhookUrl.trim(), {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setSyncStatus({
        state: 'success',
        msg: `Sinkronisasi terkirim ke Google Sheets (${new Date().toLocaleTimeString('id-ID')}). Periksa tab Applications & Stages di Google Sheets Anda.`
      });
    } catch (err) {
      setSyncStatus({ state: 'error', msg: 'Gagal terhubung ke endpoint: ' + err.message });
    }
  };

  const handleExportCSV = () => {
    const headers = ['Application ID', 'Tipe Data', 'Tanggal Lamaran', 'Perusahaan', 'Jenis', 'Sektor', 'Posisi', 'Lokasi', 'Sistem Kerja', 'Kanal Apply', 'Status', 'Tahapan Saat Ini', 'Skor Prioritas', 'Ekspektasi Gaji', 'Gaji Ditawarkan', 'Link'];
    const rows = filteredApps.map(a => [
      a.id, a.dataType, a.appliedDate, `"${a.company}"`, a.companyType, `"${a.sector}"`,
      `"${a.position}"`, a.location, a.workSystem, `"${a.source}"`, a.status, a.currentStage,
      a.priorityScore, a.expectedSalary, a.offeredSalary, a.jobLink
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `CareerPulse_Export_${dataMode.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const selectedApp = enrichedApps.find(a => a.id === selectedAppId);
  const selectedAppStages = stages.filter(s => s.appId === selectedAppId);

  const navItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'pipeline', label: 'Lamaran & Pipeline', icon: Briefcase, badge: filteredApps.length },
    { id: 'schedule', label: 'Jadwal & Follow-Up', icon: Calendar, badge: kpis.upcoming7Days + kpis.followUpCount },
    { id: 'salary', label: 'Komparasi Gaji', icon: DollarSign },
    { id: 'prep', label: 'Persiapan & Evaluasi', icon: Award },
    { id: 'sync', label: 'Sync & Export', icon: RefreshCw },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-100 text-slate-800">
      {/* ==================================================================== */}
      {/* SIDEBAR NAVIGATION (Corporate Navy Blue)                            */}
      {/* ==================================================================== */}
      <aside className="w-full lg:w-64 bg-[#1B365D] text-white flex flex-col shrink-0 shadow-xl">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center font-extrabold text-lg tracking-tight text-white border border-white/20">
              CP
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight leading-tight">CareerPulse ATS</h1>
              <p className="text-[11px] text-slate-300">Personal Career Tracking</p>
            </div>
          </div>

          <button
            onClick={() => {
              resetQuickAddForm();
              setShowQuickAdd(true);
            }}
            className="mt-4 w-full py-2.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Quick-Add Lowongan
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-x-auto flex lg:block">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#1B365D] shadow-sm font-semibold'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`ml-2 px-2 py-0.5 text-xs rounded-full font-bold ${
                      active ? 'bg-[#1B365D] text-white' : 'bg-white/15 text-slate-100'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 hidden lg:block text-xs text-slate-300 space-y-1.5">
          <div className="flex items-center justify-between">
            <span>Status Database</span>
            <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Aktif (Bersih)
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Gunakan filter kanal di atas untuk mengelompokkan lamaran dari LinkedIn, JobStreet, Email, maupun portal lainnya.
          </p>
        </div>
      </aside>

      {/* ==================================================================== */}
      {/* MAIN CONTENT AREA                                                    */}
      {/* ==================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP FILTER BAR */}
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200">
            {['Semua', 'Aktual', 'Contoh (Dummy)'].map(mode => (
              <button
                key={mode}
                onClick={() => setDataMode(mode)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                  dataMode === mode
                    ? 'bg-[#1B365D] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'Semua' ? 'Semua Data' : mode === 'Aktual' ? 'Data Aktual' : 'Data Contoh'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cari perusahaan, posisi, kanal..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B365D]"
              />
            </div>

            {/* FILTER KANAL LAMARAN (LINKEDIN / JOBSTREET / EMAIL / DLL) */}
            <select
              value={sourceFilter}
              onChange={e => setSourceFilter(e.target.value)}
              className="text-xs font-semibold bg-sky-50 border border-sky-300 rounded-lg px-2.5 py-2 text-[#1B365D] focus:outline-none focus:border-[#1B365D]"
            >
              <option value="Semua">Semua Kanal Apply</option>
              {SOURCE_OPTIONS.map(src => <option key={src} value={src}>{src}</option>)}
            </select>

            <select
              value={sectorFilter}
              onChange={e => setSectorFilter(e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-700 focus:outline-none focus:border-[#1B365D]"
            >
              <option value="Semua">Semua Sektor</option>
              {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-700 focus:outline-none focus:border-[#1B365D]"
            >
              <option value="Semua">Semua Status</option>
              {STATUS_OPTIONS.map(st => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
        </header>

        <main className="p-6 space-y-6 max-w-7xl w-full mx-auto">
          {/* ================================================================ */}
          {/* TAB 1: EXECUTIVE DASHBOARD                                       */}
          {/* ================================================================ */}
          {activeTab === 'dashboard' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Executive Career Dashboard</h2>
                  <p className="text-xs text-slate-500">Klik kartu statistik di bawah untuk langsung melihat daftar perusahaan, posisi, dan detail progresnya</p>
                </div>
                <div className="flex items-center gap-2">
                  {sourceFilter !== 'Semua' && (
                    <button
                      onClick={() => setSourceFilter('Semua')}
                      className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-100 text-sky-900 border border-sky-300 flex items-center gap-1"
                    >
                      Kanal: {sourceFilter} <X className="w-3 h-3" />
                    </button>
                  )}
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-[#1B365D] border border-blue-200">
                    Mode Aktif: {dataMode} ({filteredApps.length} Lamaran)
                  </span>
                </div>
              </div>

              {/* 12 INTERACTIVE CLICKABLE KPI CARDS GRID */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                {kpis.cards.map((card) => {
                  const isSelected = selectedKpiKey === card.key;
                  return (
                    <button
                      type="button"
                      key={card.key}
                      onClick={() => setSelectedKpiKey(isSelected ? null : card.key)}
                      className={`text-left bg-white rounded-xl p-3.5 border border-t-4 ${card.accent} shadow-sm transition cursor-pointer hover:shadow-md hover:-translate-y-0.5 ${
                        isSelected
                          ? 'ring-2 ring-[#1B365D] border-[#1B365D] bg-blue-50/30'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{card.label}</p>
                        <ChevronRight className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isSelected ? 'rotate-90 text-[#1B365D]' : ''}`} />
                      </div>
                      <p className={`text-2xl font-extrabold mt-1 ${card.color || 'text-slate-900'}`}>{card.val}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 flex items-center justify-between">
                        <span>{card.sub}</span>
                        <span className="text-[10px] font-semibold text-[#1B365D]">Lihat</span>
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* DRILL-DOWN PANEL KETIKA SALAH SATU KARTU KPI DIKLIK */}
              {activeKpiCard && (
                <div className="bg-white rounded-xl border-2 border-[#1B365D] shadow-md overflow-hidden">
                  <div className="bg-[#1B365D] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm flex items-center gap-2">
                        Daftar Detail: {activeKpiCard.label} ({activeKpiCard.list.length} Data)
                      </h3>
                      <p className="text-[11px] text-blue-200">
                        Klik salah satu baris untuk membuka detail lengkap & riwayat 22 tahapan
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedKpiKey(null)}
                      className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> Tutup Daftar
                    </button>
                  </div>

                  {activeKpiCard.list.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      Belum ada data lamaran untuk kategori <strong>{activeKpiCard.label}</strong>.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[11px] border-b border-slate-200">
                            <th className="py-2.5 px-4">Perusahaan</th>
                            <th className="py-2.5 px-4">Posisi</th>
                            <th className="py-2.5 px-4">Kanal Apply</th>
                            <th className="py-2.5 px-4">Lokasi & Sistem</th>
                            <th className="py-2.5 px-4">Tahapan Saat Ini</th>
                            <th className="py-2.5 px-4">Status</th>
                            <th className="py-2.5 px-4 text-right">Est. Gaji</th>
                            <th className="py-2.5 px-4 text-center">Skor</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {activeKpiCard.list.map((app) => (
                            <tr
                              key={app.id}
                              onClick={() => setSelectedAppId(app.id)}
                              className="hover:bg-blue-50/70 cursor-pointer transition"
                            >
                              <td className="py-3 px-4 font-bold text-slate-900">{app.company}</td>
                              <td className="py-3 px-4 text-slate-700 font-medium">{app.position}</td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${getSourceBadge(app.source)}`}>
                                  {app.source}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-slate-600">{app.location} ({app.workSystem})</td>
                              <td className="py-3 px-4 font-semibold text-[#1B365D]">{app.currentStage}</td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadge(app.status)}`}>
                                  {app.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right font-semibold text-slate-800">
                                {formatIDR(app.offeredSalary || app.expectedSalary)}
                              </td>
                              <td className="py-3 px-4 text-center font-extrabold text-[#1B365D]">
                                {app.priorityScore}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* FUNNEL, KANAL APPLY & SECTOR DISTRIBUTION */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* FUNNEL */}
                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#1B365D]" />
                      Conversion Funnel
                    </h3>
                    <span className="text-xs text-slate-500">Offer: <strong>{kpis.offeringRate}%</strong></span>
                  </div>
                  <div className="space-y-3">
                    {kpis.funnel.map((step, idx) => {
                      const pct = kpis.totalPositions ? Math.round((step.count / kpis.totalPositions) * 100) : 0;
                      return (
                        <div key={idx}>
                          <div className="flex justify-between text-xs font-semibold mb-1">
                            <span className="text-slate-700">{step.label}</span>
                            <span className="text-slate-900">{step.count} ({pct}%)</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full ${step.color} rounded-full transition-all`} style={{ width: `${Math.max(pct, step.count > 0 ? 6 : 0)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* KLASIFIKASI PER KANAL LAMARAN (LINKEDIN / JOBSTREET / EMAIL / DLL) */}
                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#1B365D]" />
                      Sebaran per Kanal Apply
                    </h3>
                    <span className="text-[11px] text-slate-400">Klik untuk filter</span>
                  </div>
                  {filteredApps.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-400">
                      Belum ada data kanal lamaran.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {Object.entries(
                        filteredApps.reduce((acc, a) => {
                          const src = a.source || 'Lainnya';
                          acc[src] = (acc[src] || 0) + 1;
                          return acc;
                        }, {})
                      )
                        .sort((a, b) => b[1] - a[1])
                        .map(([src, cnt]) => {
                          const pct = kpis.totalPositions ? Math.round((cnt / kpis.totalPositions) * 100) : 0;
                          return (
                            <button
                              type="button"
                              key={src}
                              onClick={() => setSourceFilter(sourceFilter === src ? 'Semua' : src)}
                              className="w-full flex items-center gap-2.5 text-xs hover:bg-slate-50 p-1 rounded transition text-left"
                            >
                              <span className="w-36 truncate font-semibold text-slate-700">{src}</span>
                              <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-sky-600 rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-14 text-right font-bold text-slate-800">{cnt} ({pct}%)</span>
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>

                {/* SECTOR BREAKDOWN */}
                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#1B365D]" />
                      Sebaran per Sektor
                    </h3>
                    <span className="text-xs text-slate-500">Skor: <strong>{kpis.avgScore}</strong></span>
                  </div>
                  {filteredApps.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-400">
                      Belum ada data sektor industri.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {Object.entries(
                        filteredApps.reduce((acc, a) => {
                          acc[a.sector] = (acc[a.sector] || 0) + 1;
                          return acc;
                        }, {})
                      )
                        .sort((a, b) => b[1] - a[1])
                        .map(([sec, cnt]) => {
                          const pct = kpis.totalPositions ? Math.round((cnt / kpis.totalPositions) * 100) : 0;
                          return (
                            <div key={sec} className="flex items-center gap-2.5 text-xs">
                              <span className="w-36 truncate font-medium text-slate-700">{sec}</span>
                              <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#2C5282] rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-14 text-right font-bold text-slate-800">{cnt} ({pct}%)</span>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>

              {/* TOP 5 PRIORITY OPPORTUNITIES */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      Top 5 Peluang Pekerjaan Berdasarkan Skor Prioritas (0–100)
                    </h3>
                    <p className="text-xs text-slate-500">Klik baris perusahaan untuk melihat detail riwayat seleksi & analisis kecocokan</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('pipeline')}
                    className="text-xs font-semibold text-[#1B365D] hover:underline flex items-center gap-1"
                  >
                    Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#1B365D] text-white uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-4">Rank</th>
                        <th className="py-3 px-4">Perusahaan</th>
                        <th className="py-3 px-4">Posisi</th>
                        <th className="py-3 px-4">Kanal Apply</th>
                        <th className="py-3 px-4">Tahapan Saat Ini</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Est. Gaji/Bln</th>
                        <th className="py-3 px-4 text-center">Skor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {kpis.top5.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-slate-400">
                            Belum ada data lamaran. Klik <strong>+ Quick-Add Lowongan</strong> di sidebar kiri untuk menambahkan.
                          </td>
                        </tr>
                      ) : (
                        kpis.top5.map((app, idx) => (
                          <tr
                            key={app.id}
                            onClick={() => setSelectedAppId(app.id)}
                            className="hover:bg-blue-50/60 cursor-pointer transition"
                          >
                            <td className="py-3 px-4 font-extrabold text-[#1B365D]">#{idx + 1}</td>
                            <td className="py-3 px-4 font-bold text-slate-900">{app.company}</td>
                            <td className="py-3 px-4 text-slate-700">{app.position}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${getSourceBadge(app.source)}`}>
                                {app.source}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-medium text-slate-700">{app.currentStage}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadge(app.status)}`}>
                                {app.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-semibold text-slate-800">
                              {formatIDR(app.offeredSalary || app.expectedSalary)}
                            </td>
                            <td className="py-3 px-4 text-center font-extrabold text-sm text-[#1B365D]">{app.priorityScore}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ================================================================ */}
          {/* TAB 2: LAMARAN & PIPELINE (TABLE + KANBAN)                       */}
          {/* ================================================================ */}
          {activeTab === 'pipeline' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Master Lamaran & Recruitment Pipeline</h2>
                  <p className="text-xs text-slate-500">Klik baris atau kartu perusahaan untuk membuka panel riwayat 22 tahapan tanpa menimpa data lama</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="bg-white border border-slate-200 rounded-lg p-1 flex">
                    <button
                      onClick={() => setPipelineView('table')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
                        pipelineView === 'table' ? 'bg-[#1B365D] text-white' : 'text-slate-600'
                      }`}
                    >
                      <TableIcon className="w-3.5 h-3.5" /> Tabel Master
                    </button>
                    <button
                      onClick={() => setPipelineView('kanban')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
                        pipelineView === 'kanban' ? 'bg-[#1B365D] text-white' : 'text-slate-600'
                      }`}
                    >
                      <Kanban className="w-3.5 h-3.5" /> Kanban Board
                    </button>
                  </div>
                </div>
              </div>

              {pipelineView === 'table' ? (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#1B365D] text-white uppercase tracking-wider text-[11px]">
                          <th className="py-3 px-3">App ID</th>
                          <th className="py-3 px-3">Perusahaan & Posisi</th>
                          <th className="py-3 px-3">Kanal Apply</th>
                          <th className="py-3 px-3">Sektor & Lokasi</th>
                          <th className="py-3 px-3">Tahapan Saat Ini</th>
                          <th className="py-3 px-3">Status</th>
                          <th className="py-3 px-3 text-center">Skor</th>
                          <th className="py-3 px-3 text-center">Alert Follow-Up</th>
                          <th className="py-3 px-3 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredApps.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-8 text-center text-slate-400">
                              Belum ada data lamaran yang tercatat untuk filter ini.
                            </td>
                          </tr>
                        ) : (
                          filteredApps.map(app => (
                            <tr
                              key={app.id}
                              onClick={() => setSelectedAppId(app.id)}
                              className="hover:bg-blue-50/60 cursor-pointer transition"
                            >
                              <td className="py-3 px-3 font-mono font-bold text-[#1B365D] whitespace-nowrap">
                                {app.id}
                                <span className="block text-[10px] font-sans font-normal text-slate-400">{app.appliedDate}</span>
                              </td>
                              <td className="py-3 px-3">
                                <div className="font-bold text-slate-900">{app.company}</div>
                                <div className="text-slate-600">{app.position}</div>
                              </td>
                              <td className="py-3 px-3">
                                <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${getSourceBadge(app.source)}`}>
                                  {app.source}
                                </span>
                              </td>
                              <td className="py-3 px-3">
                                <div className="text-slate-700 font-medium">{app.sector}</div>
                                <div className="text-slate-400">{app.location} • {app.workSystem}</div>
                              </td>
                              <td className="py-3 px-3 font-semibold text-slate-800">{app.currentStage}</td>
                              <td className="py-3 px-3">
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${getStatusBadge(app.status)}`}>
                                  {app.status}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span className="font-extrabold text-[#1B365D]">{app.priorityScore}</span>
                              </td>
                              <td className="py-3 px-3 text-center">
                                {app.needsFollowUp ? (
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                    Follow-Up ({app.daysSinceUpdate}h)
                                  </span>
                                ) : (
                                  <span className="text-slate-400">Terpantau</span>
                                )}
                              </td>
                              <td className="py-3 px-3 text-center">
                                <button className="px-2.5 py-1 rounded bg-slate-100 hover:bg-[#1B365D] hover:text-white text-slate-700 font-semibold transition">
                                  Detail
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
                  {[
                    { title: 'Terkirim / Screening', filter: a => a.status === 'Terkirim / Menunggu Respons' || a.status === 'Draft / Persiapan', hdr: 'bg-amber-600' },
                    { title: 'Tahap Tes', filter: a => a.status === 'Sedang Diproses' && (a.currentStage.includes('Test') || a.currentStage.includes('Assessment')), hdr: 'bg-blue-600' },
                    { title: 'Wawancara', filter: a => a.status === 'Sedang Diproses' && a.currentStage.includes('Interview'), hdr: 'bg-[#1B365D]' },
                    { title: 'Offering & Hired', filter: a => a.status === 'Offering' || a.status === 'Diterima / Hired', hdr: 'bg-emerald-600' },
                    { title: 'Ditolak / Selesai', filter: a => ['Ditolak', 'Mengundurkan Diri', 'Tidak Ada Respons / On Hold'].includes(a.status), hdr: 'bg-slate-600' },
                  ].map((col, idx) => {
                    const colApps = filteredApps.filter(col.filter);
                    return (
                      <div key={idx} className="bg-slate-200/70 rounded-xl p-3 flex flex-col gap-2.5">
                        <div className={`${col.hdr} text-white px-3 py-2 rounded-lg flex items-center justify-between text-xs font-bold`}>
                          <span>{col.title}</span>
                          <span className="bg-white/20 px-2 py-0.5 rounded-full">{colApps.length}</span>
                        </div>
                        {colApps.map(app => (
                          <div
                            key={app.id}
                            onClick={() => setSelectedAppId(app.id)}
                            className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm hover:border-[#1B365D] cursor-pointer transition space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                              <span>{app.id}</span>
                              <span className={`px-1.5 py-0.5 rounded font-sans font-semibold border ${getSourceBadge(app.source)}`}>
                                {app.source}
                              </span>
                            </div>
                            <p className="font-bold text-xs text-slate-900 leading-snug">{app.company}</p>
                            <p className="text-[11px] text-slate-600">{app.position}</p>
                            <div className="pt-1 flex items-center justify-between">
                              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-[#1B365D] font-semibold">
                                {app.currentStage}
                              </span>
                              {app.needsFollowUp && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                                  FU!
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 3: JADWAL & FOLLOW-UP                                        */}
          {/* ================================================================ */}
          {activeTab === 'schedule' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="font-bold text-base text-slate-900">Jadwal Seleksi & Deadline Terdekat</h3>
                      <p className="text-xs text-slate-500">Kode warna otomatis: Merah (Terlewat), Kuning (1–3 Hari), Biru (4–7 Hari), Hijau (Selesai)</p>
                    </div>
                  </div>

                  {schedules.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">
                      Belum ada jadwal seleksi yang tercatat. Gunakan form di bawah untuk menambahkan jadwal tes atau interview.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {schedules.map(sc => {
                        const diff = daysBetween(todayStr, sc.date);
                        let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-300';
                        let badgeLabel = `${diff} Hari Lagi`;
                        if (sc.attendance === 'Hadir / Selesai') {
                          badgeStyle = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                          badgeLabel = 'Selesai';
                        } else if (diff < 0) {
                          badgeStyle = 'bg-rose-100 text-rose-800 border-rose-300';
                          badgeLabel = `Terlewat (${Math.abs(diff)} hr)`;
                        } else if (diff <= 3) {
                          badgeStyle = 'bg-amber-100 text-amber-800 border-amber-300';
                          badgeLabel = diff === 0 ? 'HARI INI' : `${diff} Hari Lagi`;
                        } else if (diff <= 7) {
                          badgeStyle = 'bg-blue-100 text-blue-800 border-blue-300';
                          badgeLabel = `${diff} Hari Lagi`;
                        }

                        return (
                          <div key={sc.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeStyle}`}>
                                  {badgeLabel}
                                </span>
                                <span className="text-xs font-bold text-[#1B365D]">{sc.date} • {sc.time}</span>
                              </div>
                              <h4 className="font-bold text-sm text-slate-900">{sc.company} — {sc.activityType}</h4>
                              <p className="text-xs text-slate-600">{sc.position} • Lokasi/Link: <span className="font-medium text-blue-700">{sc.locationOrLink}</span></p>
                              <p className="text-xs text-slate-500 italic">{sc.notes}</p>
                            </div>
                            {sc.attendance !== 'Hadir / Selesai' && (
                              <button
                                onClick={() =>
                                  setSchedules(prev =>
                                    prev.map(item => (item.id === sc.id ? { ...item, attendance: 'Hadir / Selesai' } : item))
                                  )
                                }
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                              >
                                Tandai Selesai
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Add New Schedule Form */}
                <form onSubmit={handleAddSchedule} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-3">
                  <h4 className="font-bold text-sm text-slate-900">+ Tambah Jadwal Seleksi Baru</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <select
                      value={newSchedForm.appId}
                      onChange={e => setNewSchedForm({ ...newSchedForm, appId: e.target.value })}
                      className="border border-slate-300 rounded-lg p-2"
                    >
                      <option value="">-- Pilih Lamaran --</option>
                      {applications.map(a => (
                        <option key={a.id} value={a.id}>{a.id} - {a.company}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newSchedForm.activityType}
                      onChange={e => setNewSchedForm({ ...newSchedForm, activityType: e.target.value })}
                      placeholder="Jenis Kegiatan (mis. User Interview)"
                      className="border border-slate-300 rounded-lg p-2"
                    />
                    <input
                      type="date"
                      value={newSchedForm.date}
                      onChange={e => setNewSchedForm({ ...newSchedForm, date: e.target.value })}
                      className="border border-slate-300 rounded-lg p-2"
                    />
                    <input
                      type="text"
                      value={newSchedForm.time}
                      onChange={e => setNewSchedForm({ ...newSchedForm, time: e.target.value })}
                      placeholder="Waktu (10:00 WIB)"
                      className="border border-slate-300 rounded-lg p-2"
                    />
                    <input
                      type="text"
                      value={newSchedForm.locationOrLink}
                      onChange={e => setNewSchedForm({ ...newSchedForm, locationOrLink: e.target.value })}
                      placeholder="Link Zoom / Lokasi Kantor"
                      className="border border-slate-300 rounded-lg p-2"
                    />
                    <button type="submit" className="bg-[#1B365D] hover:bg-[#2C5282] text-white font-semibold rounded-lg py-2 px-4">
                      Simpan Jadwal
                    </button>
                  </div>
                </form>
              </div>

              {/* Radar Follow-Up */}
              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Radar Follow-Up Otomatis (&ge; 7 Hari)
                  </h3>
                  <p className="text-xs text-slate-500">Daftar lamaran aktif yang melewati 7 hari tanpa pembaruan dari HR</p>
                </div>

                <div className="space-y-3">
                  {enrichedApps.filter(a => a.needsFollowUp).map(app => (
                    <div key={app.id} className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-xs text-slate-900">{app.company}</p>
                          <p className="text-[11px] text-slate-600">{app.position} • <strong>{app.source}</strong></p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900">
                          {app.daysSinceUpdate} Hari Pasif
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">PIC: <strong>{app.hrName}</strong> ({app.hrContact})</p>
                      <button
                        onClick={() =>
                          setApplications(prev =>
                            prev.map(item => (item.id === app.id ? { ...item, lastUpdate: todayStr } : item))
                          )
                        }
                        className="w-full py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                      >
                        Catat Sudah Follow-Up Hari Ini
                      </button>
                    </div>
                  ))}
                  {enrichedApps.filter(a => a.needsFollowUp).length === 0 && (
                    <p className="text-xs text-emerald-700 bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                      Tidak ada lamaran aktif yang melewati batas follow-up 7 hari.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 4: KOMPARASI GAJI (CASH VS NON-CASH)                         */}
          {/* ================================================================ */}
          {activeTab === 'salary' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Perbandingan Kompensasi Tunai (Cash) vs Non-Cash Benefits</h2>
                  <p className="text-xs text-slate-500">BPJS & asuransi dipisahkan dari uang tunai; Take-Home Pay dibandingkan dengan estimasi biaya hidup kota penempatan</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <label className="font-semibold text-slate-600">Gaji Benchmark Saat Ini:</label>
                  <input
                    type="number"
                    value={currentSalaryBenchmark}
                    onChange={e => setCurrentSalaryBenchmark(Number(e.target.value))}
                    className="w-36 border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold text-right text-[#1B365D]"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#1B365D] text-white uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-3">Perusahaan & Posisi</th>
                        <th className="py-3 px-3 text-right">Gaji Pokok / Offer</th>
                        <th className="py-3 px-3 text-right">Est. THP (Net/Bln)</th>
                        <th className="py-3 px-3 text-right">Total Annual Cash</th>
                        <th className="py-3 px-3 text-right">Biaya Hidup Lokasi</th>
                        <th className="py-3 px-3 text-right">Sisa Bersih / Bln</th>
                        <th className="py-3 px-3 text-center">vs Saat Ini</th>
                        <th className="py-3 px-3">Non-Cash Benefits (Terpisah)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredApps.filter(a => (a.offeredSalary || a.expectedSalary) > 0).length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-slate-400">
                            Belum ada data lamaran dengan informasi kompensasi.
                          </td>
                        </tr>
                      ) : (
                        filteredApps
                          .filter(a => (a.offeredSalary || a.expectedSalary) > 0)
                          .map(app => {
                            const base = app.offeredSalary || app.expectedSalary;
                            const gross = base + (app.fixedAllowance || 0) + (app.varAllowance || 0);
                            const thp = Math.round(gross * 0.93);
                            const annualCash = gross * 12 + (app.annualBonus || 0) + (app.thr || base);
                            const netDisposable = thp - (app.livingCost || 5500000);
                            const pctDiff = currentSalaryBenchmark
                              ? (((thp - currentSalaryBenchmark) / currentSalaryBenchmark) * 100).toFixed(1)
                              : '0.0';

                            return (
                              <tr key={app.id} className="hover:bg-slate-50">
                                <td className="py-3 px-3">
                                  <div className="font-bold text-slate-900">{app.company}</div>
                                  <div className="text-slate-500">{app.position} ({app.location})</div>
                                </td>
                                <td className="py-3 px-3 text-right font-semibold">
                                  {formatIDR(base)}
                                  {!app.offeredSalary && <span className="block text-[10px] text-slate-400">(Ekspektasi)</span>}
                                </td>
                                <td className="py-3 px-3 text-right font-bold text-[#1B365D]">{formatIDR(thp)}</td>
                                <td className="py-3 px-3 text-right font-semibold text-slate-800">{formatIDR(annualCash)}</td>
                                <td className="py-3 px-3 text-right text-rose-700">{formatIDR(app.livingCost || 5500000)}</td>
                                <td className="py-3 px-3 text-right font-extrabold text-emerald-700">{formatIDR(netDisposable)}</td>
                                <td className="py-3 px-3 text-center">
                                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${Number(pctDiff) >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                    {Number(pctDiff) >= 0 ? `+${pctDiff}%` : `${pctDiff}%`}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-slate-600">
                                  <div>{app.insurance} • Cuti {app.leaveDays} hr</div>
                                  <div className="text-[11px] text-slate-400">Skor Benefit: {app.nonCashScore}/100</div>
                                </td>
                              </tr>
                            );
                          })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 5: PERSIAPAN & EVALUASI (TESTS, STAR BANK & NETWORKING)      */}
          {/* ================================================================ */}
          {activeTab === 'prep' && (
            <div className="space-y-6">
              {/* Test & Interview Evaluations */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200">
                  <h3 className="font-bold text-sm text-slate-900">Evaluasi Performa Tes & Wawancara (11 Kategori)</h3>
                  <p className="text-xs text-slate-500">Rekap skor aktual vs target untuk memetakan kompetensi yang perlu ditingkatkan</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#1B365D] text-white uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-3">Perusahaan</th>
                        <th className="py-3 px-3">Kategori Tes</th>
                        <th className="py-3 px-3">Materi Diujikan</th>
                        <th className="py-3 px-3 text-center">Skor / Target</th>
                        <th className="py-3 px-3 text-center">Hasil</th>
                        <th className="py-3 px-3">Rencana Perbaikan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {tests.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-400">
                            Belum ada data evaluasi tes atau wawancara.
                          </td>
                        </tr>
                      ) : (
                        tests.map(t => (
                          <tr key={t.id} className="hover:bg-slate-50">
                            <td className="py-3 px-3 font-bold text-slate-900">{t.company}</td>
                            <td className="py-3 px-3 font-semibold text-[#1B365D]">{t.category}</td>
                            <td className="py-3 px-3 text-slate-600">{t.material}</td>
                            <td className="py-3 px-3 text-center font-bold">
                              <span className={t.score >= t.targetScore ? 'text-emerald-700' : 'text-rose-700'}>{t.score}</span>
                              <span className="text-slate-400"> / {t.targetScore}</span>
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${t.result === 'Lolos' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                {t.result}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-slate-600">{t.improvementPlan}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* STAR Method Bank & Networking Hub */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-3">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#1B365D]" />
                    Bank Jawaban Wawancara (STAR Method)
                  </h3>
                  {starBank.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">Belum ada catatan STAR Method.</p>
                  ) : (
                    starBank.map(st => (
                      <div key={st.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                        <p className="font-bold text-[#1B365D]">{st.theme}</p>
                        <p><strong>Situation & Task:</strong> {st.situation} {st.task}</p>
                        <p><strong>Action:</strong> {st.action}</p>
                        <p className="text-emerald-800"><strong>Result:</strong> {st.result}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-3">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#1B365D]" />
                    Networking & Referral Hub
                  </h3>
                  {networking.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">Belum ada catatan kontak networking/referral.</p>
                  ) : (
                    networking.map(net => (
                      <div key={net.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900">{net.name}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">{net.status}</span>
                        </div>
                        <p className="text-slate-600">{net.role} — <strong>{net.company}</strong> ({net.relation})</p>
                        <p className="text-slate-500">{net.notes}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 6: SYNC GOOGLE SHEETS & EXPORT                               */}
          {/* ================================================================ */}
          {activeTab === 'sync' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                    <RefreshCw className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900">Koneksi Database Google Sheets</h3>
                    <p className="text-xs text-slate-500">Simpan permanen seluruh data lamaran Anda ke Google Drive</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Google Apps Script Web App URL (akhiran /exec)
                  </label>
                  <input
                    type="url"
                    value={webhookUrl}
                    onChange={e => setWebhookUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B365D]"
                  />
                  <button
                    onClick={handleSyncGoogleSheets}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#1B365D] hover:bg-[#2C5282] text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Simpan & Uji Sinkronisasi ke Google Sheets
                  </button>
                </div>

                {syncStatus.state !== 'idle' && (
                  <div
                    className={`p-3 rounded-lg text-xs border ${
                      syncStatus.state === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : syncStatus.state === 'error'
                        ? 'bg-rose-50 border-rose-200 text-rose-800'
                        : 'bg-blue-50 border-blue-200 text-blue-800'
                    }`}
                  >
                    {syncStatus.msg}
                  </div>
                )}

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800">Ekspor Cadangan (Backup CSV / Excel)</p>
                    <p className="text-[11px] text-slate-500">Unduh seluruh data yang terfilter ke file spreadsheet</p>
                  </div>
                  <button
                    onClick={handleExportCSV}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Download CSV
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-bold text-sm text-slate-900">Panduan Singkat Setup Google Sheets (2 Menit)</h3>
                <ol className="list-decimal list-inside text-xs text-slate-600 space-y-2 leading-relaxed">
                  <li>Buka <strong>sheets.new</strong> di browser, lalu klik menu <strong>Extensions &gt; Apps Script</strong>.</li>
                  <li>Tempelkan file <code>google-apps-script/Code.gs</code> dari paket proyek ini, lalu klik <strong>Save</strong>.</li>
                  <li>Klik tombol biru <strong>Deploy &gt; New deployment &gt; Web app</strong>.</li>
                  <li>Atur <em>Execute as: Me</em> dan <em>Who has access: Anyone</em>, lalu klik <strong>Deploy</strong>.</li>
                  <li>Salin URL berakhiran <code>/exec</code> dan tempelkan ke kotak di sebelah kiri.</li>
                </ol>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================================================================== */}
      {/* MODAL: QUICK-ADD & SMART JD EXTRACTOR                                */}
      {/* ==================================================================== */}
      {showQuickAdd && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="bg-[#1B365D] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-300" />
                  Quick-Add Lamaran & Smart Qualification Extractor
                </h3>
                <p className="text-xs text-slate-300">Copy-paste teks kualifikasi lowongan dari LinkedIn/JobStreet/Email agar diekstrak otomatis</p>
              </div>
              <button onClick={() => setShowQuickAdd(false)} className="text-slate-300 hover:text-white text-lg font-bold">✕</button>
            </div>

            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Step 1: Paste JD */}
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#1B365D]">1. Tempel Teks Kualifikasi / Deskripsi Lowongan</label>
                  <button type="button" onClick={fillSampleJD} className="text-[11px] font-semibold text-blue-700 hover:underline">
                    Isi Contoh Teks Lowongan
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={qaRawText}
                  onChange={e => setQaRawText(e.target.value)}
                  placeholder="Paste judul posisi, nama perusahaan, lokasi, dan kualifikasi lowongan di sini..."
                  className="w-full border border-blue-200 rounded-lg p-2.5 text-xs bg-white focus:outline-none focus:border-[#1B365D]"
                />
                <div className="flex flex-wrap gap-2">
                  <input
                    type="url"
                    value={qaLink}
                    onChange={e => handleLinkChange(e.target.value)}
                    placeholder="Link lowongan (https://linkedin.com/jobs/... atau JobStreet)"
                    className="flex-1 border border-blue-200 rounded-lg px-3 py-1.5 text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleRunSmartExtract}
                    className="px-4 py-1.5 rounded-lg bg-[#1B365D] hover:bg-[#2C5282] text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Ekstrak Otomatis
                  </button>
                </div>

                {qaNotice && (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-[11px] flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                    <span>{qaNotice}</span>
                  </div>
                )}
              </div>

              {/* Step 2: Review & Save */}
              <form onSubmit={handleSaveNewApplication} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Kanal Apply *</label>
                    <select
                      value={qaForm.source}
                      onChange={e => setQaForm({ ...qaForm, source: e.target.value })}
                      className="w-full border border-sky-300 bg-sky-50/60 text-[#1B365D] rounded-lg p-2 font-bold"
                    >
                      {SOURCE_OPTIONS.map(src => <option key={src} value={src}>{src}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Tipe Data</label>
                    <select
                      value={qaForm.dataType}
                      onChange={e => setQaForm({ ...qaForm, dataType: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg p-2 font-semibold"
                    >
                      <option value="Aktual">Aktual (Nyata)</option>
                      <option value="Contoh (Dummy)">Contoh (Dummy)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Tanggal Lamaran</label>
                    <input
                      type="date"
                      value={qaForm.appliedDate}
                      onChange={e => setQaForm({ ...qaForm, appliedDate: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg p-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Status Awal</label>
                    <select
                      value={qaForm.status}
                      onChange={e => setQaForm({ ...qaForm, status: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg p-2"
                    >
                      {STATUS_OPTIONS.map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Nama Perusahaan *</label>
                    <input
                      required
                      type="text"
                      value={qaForm.company}
                      onChange={e => setQaForm({ ...qaForm, company: e.target.value })}
                      placeholder="Masukkan nama perusahaan..."
                      className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Nama Posisi *</label>
                    <input
                      required
                      type="text"
                      value={qaForm.position}
                      onChange={e => setQaForm({ ...qaForm, position: e.target.value })}
                      placeholder="Masukkan judul posisi..."
                      className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Sektor Industri</label>
                    <select
                      value={qaForm.sector}
                      onChange={e => setQaForm({ ...qaForm, sector: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg p-2"
                    >
                      {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Lokasi & Sistem Kerja</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={qaForm.location}
                        onChange={e => setQaForm({ ...qaForm, location: e.target.value })}
                        placeholder="Kota"
                        className="w-2/3 border border-slate-300 rounded-lg p-2"
                      />
                      <select
                        value={qaForm.workSystem}
                        onChange={e => setQaForm({ ...qaForm, workSystem: e.target.value })}
                        className="w-1/3 border border-slate-300 rounded-lg p-2"
                      >
                        <option value="WFO">WFO</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="WFH">WFH</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Ekspektasi Gaji (Rp/Bln)</label>
                    <input
                      type="number"
                      min={0}
                      value={qaForm.expectedSalary}
                      onChange={e => setQaForm({ ...qaForm, expectedSalary: Number(e.target.value) })}
                      placeholder="0"
                      className="w-full border border-slate-300 rounded-lg p-2 text-right font-semibold"
                    />
                  </div>
                </div>

                {qaForm.fitAnalysis && (
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <strong>Analisis Kecocokan Otomatis:</strong> {qaForm.fitAnalysis}
                  </div>
                )}

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowQuickAdd(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow"
                  >
                    Simpan ke Tracker
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SLIDE-OVER DRAWER: APPLICATION DETAIL & 22-STAGE HISTORY TRACKER     */}
      {/* ==================================================================== */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="bg-[#1B365D] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-blue-200">{selectedApp.id} • {selectedApp.dataType} • Via {selectedApp.source}</span>
                <h3 className="font-bold text-base">{selectedApp.company}</h3>
                <p className="text-xs text-slate-300">{selectedApp.position}</p>
              </div>
              <button onClick={() => setSelectedAppId(null)} className="text-slate-300 hover:text-white text-lg font-bold">✕</button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto space-y-5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-slate-400">Priority Score</p>
                  <p className="text-lg font-extrabold text-[#1B365D]">{selectedApp.priorityScore} / 100</p>
                  <p className="text-[10px] font-semibold text-slate-600">{selectedApp.priorityCat.label}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-slate-400">Status & Kanal</p>
                  <p className="font-bold text-slate-900 mt-1">{selectedApp.status}</p>
                  <p className="text-[10px] text-blue-700 font-semibold">{selectedApp.currentStage} • {selectedApp.source}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-slate-400">Kompensasi/Bln</p>
                  <p className="font-bold text-emerald-700 mt-1">{formatIDR(selectedApp.offeredSalary || selectedApp.expectedSalary)}</p>
                  <p className="text-[10px] text-slate-500">{selectedApp.location} ({selectedApp.workSystem})</p>
                </div>
              </div>

              {selectedApp.fitAnalysis && (
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-slate-800 space-y-1">
                  <p className="font-bold text-[#1B365D]">Analisis Kecocokan & Kualifikasi</p>
                  <p>{selectedApp.fitAnalysis}</p>
                </div>
              )}

              {/* Add New Stage Without Overwriting History */}
              <form onSubmit={handleAddStageLog} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <p className="font-bold text-slate-900">+ Tambah Tahapan Rekrutmen Baru (Riwayat Lama Tetap Tersimpan)</p>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newStageForm.stage}
                    onChange={e => setNewStageForm({ ...newStageForm, stage: e.target.value })}
                    className="border border-slate-300 rounded-lg p-2 bg-white font-semibold"
                  >
                    {STAGES_22.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                  <input
                    type="date"
                    value={newStageForm.date}
                    onChange={e => setNewStageForm({ ...newStageForm, date: e.target.value })}
                    className="border border-slate-300 rounded-lg p-2 bg-white"
                  />
                  <select
                    value={newStageForm.result}
                    onChange={e => setNewStageForm({ ...newStageForm, result: e.target.value })}
                    className="border border-slate-300 rounded-lg p-2 bg-white"
                  >
                    <option value="Menunggu">Menunggu Hasil</option>
                    <option value="Lolos">Lolos</option>
                    <option value="Tidak Lolos">Tidak Lolos</option>
                  </select>
                  <input
                    type="text"
                    value={newStageForm.notes}
                    onChange={e => setNewStageForm({ ...newStageForm, notes: e.target.value })}
                    placeholder="Catatan evaluasi..."
                    className="border border-slate-300 rounded-lg p-2 bg-white"
                  />
                </div>
                <button type="submit" className="w-full py-2 rounded-lg bg-[#1B365D] hover:bg-[#2C5282] text-white font-semibold">
                  Simpan Tahapan & Perbarui Status
                </button>
              </form>

              {/* Stage History Timeline */}
              <div className="space-y-2">
                <p className="font-bold text-slate-900">Riwayat Lengkap Tahapan Seleksi ({selectedAppStages.length})</p>
                <div className="space-y-2 border-l-2 border-[#1B365D] ml-2 pl-4">
                  {selectedAppStages.map(st => (
                    <div key={st.logId} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="flex justify-between items-center font-bold">
                        <span className="text-[#1B365D]">{st.stage}</span>
                        <span className="text-[11px] text-slate-500">{st.date}</span>
                      </div>
                      <p className="text-slate-600 mt-0.5">Hasil: <strong>{st.result}</strong> • {st.media}</p>
                      {st.notes && <p className="text-slate-500 italic mt-1">{st.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
