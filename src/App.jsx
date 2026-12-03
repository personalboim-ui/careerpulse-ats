import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  DollarSign,
  RefreshCw,
  Plus,
  Search,
  MapPin,
  Building2,
  ExternalLink,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  TrendingUp,
  Award,
  X,
  Download,
  Upload,
  Check,
  AlertCircle,
  Filter
} from 'lucide-react';

const STAGES = [
  'Wishlist',
  'Applied',
  'Screening HR',
  'Psikotes / Tes Teknis',
  'Interview HR',
  'Interview User',
  'Offering',
  'Diterima',
  'Ditolak'
];

const SOURCES = [
  'LinkedIn',
  'JobStreet',
  'Glints',
  'Kalibrr',
  'Website / Portal Perusahaan',
  'Email Langsung',
  'Referensi / Kenalan',
  'Lainnya'
];

const WORK_MODES = ['WFO', 'Hybrid', 'Remote'];

const CHANCE_LEVELS = ['Tinggi', 'Sedang', 'Rendah'];

const INITIAL_FORM = {
  company: '',
  position: '',
  source: 'LinkedIn',
  location: '',
  workMode: 'WFO',
  stage: 'Applied',
  appliedDate: new Date().toISOString().split('T')[0],
  salaryMin: '',
  salaryMax: '',
  benefits: '',
  fitScore: 75,
  chance: 'Sedang',
  nextSchedule: '',
  jobUrl: '',
  notes: ''
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [applications, setApplications] = useState(() => {
    try {
      const saved = localStorage.getItem('careerpulse_apps_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [scriptUrl, setScriptUrl] = useState(() => {
    return localStorage.getItem('careerpulse_gas_url') || '';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStage, setFilterStage] = useState('Semua');
  const [filterSource, setFilterSource] = useState('Semua');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'kanban'

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const [syncStatus, setSyncStatus] = useState({ type: '', message: '' });
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    localStorage.setItem('careerpulse_apps_v2', JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem('careerpulse_gas_url', scriptUrl);
  }, [scriptUrl]);

  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.location && app.location.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesStage = filterStage === 'Semua' || app.stage === filterStage;
      const matchesSource = filterSource === 'Semua' || app.source === filterSource;
      return matchesSearch && matchesStage && matchesSource;
    });
  }, [applications, searchQuery, filterStage, filterSource]);

  const stats = useMemo(() => {
    const total = applications.length;
    const active = applications.filter(
      (a) => !['Diterima', 'Ditolak', 'Wishlist'].includes(a.stage)
    ).length;
    const interviews = applications.filter((a) =>
      ['Interview HR', 'Interview User', 'Psikotes / Tes Teknis'].includes(a.stage)
    ).length;
    const offers = applications.filter((a) =>
      ['Offering', 'Diterima'].includes(a.stage)
    ).length;

    const bySource = SOURCES.map((src) => ({
      name: src,
      count: applications.filter((a) => a.source === src).length
    })).filter((s) => s.count > 0);

    const byStage = STAGES.map((stg) => ({
      name: stg,
      count: applications.filter((a) => a.stage === stg).length
    }));

    return { total, active, interviews, offers, bySource, byStage };
  }, [applications]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (app) => {
    setEditingId(app.id);
    setFormData({ ...app });
    setIsModalOpen(true);
  };

  const handleSaveApp = (e) => {
    e.preventDefault();
    if (!formData.company.trim() || !formData.position.trim()) return;

    if (editingId) {
      setApplications((prev) =>
        prev.map((item) => (item.id === editingId ? { ...formData, id: editingId } : item))
      );
    } else {
      const newApp = {
        ...formData,
        id: Date.now().toString()
      };
      setApplications((prev) => [newApp, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteApp = (id) => {
    if (window.confirm('Hapus data lamaran ini?')) {
      setApplications((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleStageChange = (id, newStage) => {
    setApplications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stage: newStage } : item))
    );
  };

  const formatRupiah = (val) => {
    if (!val && val !== 0) return '-';
    const num = Number(val);
    if (isNaN(num) || num === 0) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(num);
  };

  const handleSyncToSheets = async () => {
    if (!scriptUrl.trim()) {
      setSyncStatus({
        type: 'error',
        message: 'Masukkan URL Web App Google Apps Script (/exec) terlebih dahulu.'
      });
      return;
    }

    setIsSyncing(true);
    setSyncStatus({ type: '', message: '' });

    try {
      await fetch(scriptUrl.trim(), {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'syncAll',
          timestamp: new Date().toISOString(),
          applications
        })
      });

      setSyncStatus({
        type: 'success',
        message: `Berhasil mengirim ${applications.length} data lamaran ke Google Sheets.`
      });
    } catch (error) {
      setSyncStatus({
        type: 'error',
        message: 'Gagal terhubung ke Google Sheets. Pastikan URL /exec valid dan akses diset ke Anyone.'
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleExportJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(applications, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `careerpulse-backup-${new Date().toISOString().split('T')[0]}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (Array.isArray(imported)) {
          setApplications(imported);
          setSyncStatus({
            type: 'success',
            message: `Berhasil memulihkan ${imported.length} data lamaran dari file backup.`
          });
        }
      } catch {
        setSyncStatus({
          type: 'error',
          message: 'Format file backup tidak valid.'
        });
      }
    };
    reader.readAsText(file);
  };

  const getStageBadgeColor = (stage) => {
    switch (stage) {
      case 'Diterima':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Offering':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'Interview User':
      case 'Interview HR':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Psikotes / Tes Teknis':
      case 'Screening HR':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Ditolak':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'Wishlist':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getChanceBadgeColor = (chance) => {
    if (chance === 'Tinggi') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (chance === 'Rendah') return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const navItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'pipeline', label: 'Lamaran & Pipeline', icon: Briefcase, badge: applications.length },
    {
      id: 'schedule',
      label: 'Jadwal & Follow-Up',
      icon: Calendar,
      badge: applications.filter((a) => a.nextSchedule).length
    },
    { id: 'compensation', label: 'Komparasi Gaji & Benefit', icon: DollarSign },
    { id: 'sync', label: 'Sync & Export', icon: RefreshCw }
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-100 text-slate-800 font-sans">
      {/* Sidebar Navigasi */}
      <aside className="w-full lg:w-72 bg-[#0f294a] text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center font-bold text-blue-300">
              CP
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight leading-tight">CareerPulse ATS</h1>
              <p className="text-xs text-slate-300">Personal Job Application Tracker</p>
            </div>
          </div>

          <button
            onClick={openAddModal}
            className="mt-5 w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl shadow-sm transition flex items-center justify-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Tambah Lamaran Baru
          </button>
        </div>

        <nav className="p-4 flex-1 flex lg:flex-col gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#0f294a] shadow-sm font-semibold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                      isActive ? 'bg-[#0f294a] text-white' : 'bg-white/15 text-slate-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-slate-400 hidden lg:block">
          Mode Bersih • 100% Data Aktualmu
        </div>
      </aside>

      {/* Konten Utama */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {/* Bar Pencarian & Filter Global */}
        {activeTab !== 'sync' && (
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari perusahaan, posisi, atau lokasi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={filterSource}
                onChange={(e) => setFilterSource(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Semua">Semua Kanal Apply</option>
                {SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>

              <select
                value={filterStage}
                onChange={(e) => setFilterStage(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Semua">Semua Progres</option>
                {STAGES.map((stg) => (
                  <option key={stg} value={stg}>
                    {stg}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* TAB 1: EXECUTIVE DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Ringkasan Monitoring Lamaran</h2>
              <p className="text-sm text-slate-500">
                Pantau total lamaran, kanal masuk, dan progres tahapan rekrutmen kamu.
              </p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
                  <span>Total Lamaran Tercatat</span>
                  <Briefcase className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-3xl font-bold text-slate-900">{stats.total}</div>
                <p className="text-xs text-slate-400 mt-1">Semua posisi yang disimpan</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
                  <span>Sedang Berproses</span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-3xl font-bold text-slate-900">{stats.active}</div>
                <p className="text-xs text-slate-400 mt-1">Applied hingga Offering</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
                  <span>Tahap Tes & Interview</span>
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="text-3xl font-bold text-slate-900">{stats.interviews}</div>
                <p className="text-xs text-slate-400 mt-1">Psikotes, HR, & User Interview</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
                  <span>Offering / Diterima</span>
                  <Award className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-3xl font-bold text-slate-900">{stats.offers}</div>
                <p className="text-xs text-slate-400 mt-1">Tahap negosiasi & final</p>
              </div>
            </div>

            {applications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-slate-800">
                  Belum ada data lamaran yang tercatat
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
                  Semua data contoh bawaan sudah dibersihkan. Klik tombol di bawah untuk mulai
                  mencatat lamaran pertamamu.
                </p>
                <button
                  onClick={openAddModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0f294a] hover:bg-blue-900 text-white text-sm font-semibold rounded-xl transition"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Lamaran Pertama
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sebaran Berdasarkan Kanal Apply */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                  <h3 className="font-bold text-slate-900 mb-1">Sebaran Kanal Apply</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Dari mana saja kamu mengirimkan lamaran
                  </p>
                  <div className="space-y-3">
                    {stats.bySource.map((src) => {
                      const pct = Math.round((src.count / stats.total) * 100);
                      return (
                        <div key={src.name}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-slate-700">{src.name}</span>
                            <span className="text-slate-500">
                              {src.count} lamaran ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sebaran Progres Tahapan */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                  <h3 className="font-bold text-slate-900 mb-1">Distribusi Progres Tahapan</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Posisi lamaranmu di setiap tahap rekrutmen
                  </p>
                  <div className="space-y-2.5">
                    {stats.byStage
                      .filter((s) => s.count > 0)
                      .map((stg) => (
                        <div
                          key={stg.name}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                        >
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${getStageBadgeColor(
                              stg.name
                            )}`}
                          >
                            {stg.name}
                          </span>
                          <span className="font-bold text-sm text-slate-800">
                            {stg.count} perusahaan
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LAMARAN & PIPELINE */}
        {activeTab === 'pipeline' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Daftar & Progres Lamaran</h2>
                <p className="text-sm text-slate-500">
                  Detail perusahaan, posisi, kanal apply, lokasi, gaji, benefit, serta kecocokan &
                  peluang.
                </p>
              </div>

              <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200 self-start">
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    viewMode === 'table'
                      ? 'bg-[#0f294a] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tampilan Tabel
                </button>
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    viewMode === 'kanban'
                      ? 'bg-[#0f294a] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Papan Progres (Kanban)
                </button>
              </div>
            </div>

            {filteredApps.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <p className="text-sm text-slate-500 mb-4">
                  Belum ada data lamaran yang sesuai dengan filter atau belum ada data yang diisi.
                </p>
                <button
                  onClick={openAddModal}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl transition"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Lamaran
                </button>
              </div>
            ) : viewMode === 'table' ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#0f294a] text-white text-xs uppercase tracking-wider">
                        <th className="py-3.5 px-4">Perusahaan & Posisi</th>
                        <th className="py-3.5 px-4">Kanal Apply</th>
                        <th className="py-3.5 px-4">Lokasi & Skema</th>
                        <th className="py-3.5 px-4">Progres</th>
                        <th className="py-3.5 px-4">Gaji & Benefit</th>
                        <th className="py-3.5 px-4">Kecocokan & Peluang</th>
                        <th className="py-3.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredApps.map((app) => (
                        <tr key={app.id} className="hover:bg-slate-50/80 transition align-top">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              {app.company}
                              {app.jobUrl && (
                                <a
                                  href={app.jobUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-blue-600 hover:text-blue-800"
                                  title="Buka Link Lowongan"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                            <div className="text-slate-600 font-medium">{app.position}</div>
                            <div className="text-xs text-slate-400 mt-0.5">
                              Apply: {app.appliedDate || '-'}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                              {app.source}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1 text-slate-700">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{app.location || '-'}</span>
                            </div>
                            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                              {app.workMode}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <select
                              value={app.stage}
                              onChange={(e) => handleStageChange(app.id, e.target.value)}
                              className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border cursor-pointer focus:outline-none ${getStageBadgeColor(
                                app.stage
                              )}`}
                            >
                              {STAGES.map((stg) => (
                                <option key={stg} value={stg} className="bg-white text-slate-800">
                                  {stg}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-800 text-xs">
                              {app.salaryMin || app.salaryMax
                                ? `${formatRupiah(app.salaryMin)} - ${formatRupiah(app.salaryMax)}`
                                : 'Belum dicantumkan'}
                            </div>
                            {app.benefits && (
                              <div className="text-xs text-slate-500 mt-1 max-w-[220px]">
                                Benefit: {app.benefits}
                              </div>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-800">{app.fitScore}%</span>
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getChanceBadgeColor(
                                  app.chance
                                )}`}
                              >
                                Peluang {app.chance}
                              </span>
                            </div>
                            {app.notes && (
                              <p className="text-xs text-slate-500 mt-1 max-w-[220px] line-clamp-2">
                                {app.notes}
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              onClick={() => openEditModal(app)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition mr-1"
                              title="Edit"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteApp(app.id)}
                              className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                              title="Hapus"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* Kanban View */
              <div className="flex gap-4 overflow-x-auto pb-4">
                {STAGES.map((stage) => {
                  const stageApps = filteredApps.filter((a) => a.stage === stage);
                  return (
                    <div
                      key={stage}
                      className="w-72 shrink-0 bg-slate-200/70 rounded-2xl p-3 flex flex-col max-h-[75vh]"
                    >
                      <div className="flex items-center justify-between px-1 mb-3">
                        <span className="font-bold text-xs uppercase tracking-wide text-slate-700">
                          {stage}
                        </span>
                        <span className="px-2 py-0.5 text-xs font-bold bg-white rounded-full text-slate-700">
                          {stageApps.length}
                        </span>
                      </div>

                      <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                        {stageApps.map((app) => (
                          <div
                            key={app.id}
                            className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-2"
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <h4 className="font-bold text-sm text-slate-900">{app.company}</h4>
                                <p className="text-xs text-slate-600">{app.position}</p>
                              </div>
                              <button
                                onClick={() => openEditModal(app)}
                                className="text-slate-400 hover:text-blue-600"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex flex-wrap gap-1.5 text-[11px]">
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                {app.source}
                              </span>
                              {app.location && (
                                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                                  {app.location} ({app.workMode})
                                </span>
                              )}
                            </div>

                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                              <span className="text-slate-500">
                                Cocok: <strong className="text-slate-800">{app.fitScore}%</strong>
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full border text-[11px] font-medium ${getChanceBadgeColor(
                                  app.chance
                                )}`}
                              >
                                {app.chance}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: JADWAL & FOLLOW-UP */}
        {activeTab === 'schedule' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Jadwal Tes, Interview & Follow-Up</h2>
              <p className="text-sm text-slate-500">
                Daftar agenda terdekat berdasarkan jadwal yang kamu masukkan di data lamaran.
              </p>
            </div>

            {filteredApps.filter((a) => a.nextSchedule).length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <Calendar className="w-9 h-9 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-500">
                  Belum ada jadwal interview atau follow-up yang dicatat. Tambahkan tanggal agenda
                  pada form lamaran untuk memunculkannya di sini.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredApps
                  .filter((a) => a.nextSchedule)
                  .sort((a, b) => new Date(a.nextSchedule) - new Date(b.nextSchedule))
                  .map((app) => (
                    <div
                      key={app.id}
                      className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex justify-between items-start gap-4"
                    >
                      <div className="space-y-1.5">
                        <span
                          className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-lg border ${getStageBadgeColor(
                            app.stage
                          )}`}
                        >
                          {app.stage}
                        </span>
                        <h3 className="font-bold text-slate-900 text-base">
                          {app.company} — {app.position}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Kanal: {app.source} • Lokasi: {app.location || '-'} ({app.workMode})
                        </p>
                        {app.notes && (
                          <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-2">
                            {app.notes}
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xs text-slate-400">Jadwal</div>
                        <div className="font-bold text-sm text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl mt-1">
                          {app.nextSchedule}
                        </div>
                        <button
                          onClick={() => openEditModal(app)}
                          className="mt-2 text-xs text-slate-500 hover:text-blue-600 underline"
                        >
                          Ubah Jadwal
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: KOMPARASI GAJI & BENEFIT */}
        {activeTab === 'compensation' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Komparasi Gaji & Benefit</h2>
              <p className="text-sm text-slate-500">
                Bandingkan penawaran kompensasi, fasilitas, lokasi, dan peluang antar perusahaan.
              </p>
            </div>

            {filteredApps.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <DollarSign className="w-9 h-9 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-500">
                  Belum ada data lamaran untuk dibandingkan kompensasinya.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#0f294a] text-white text-xs uppercase tracking-wider">
                        <th className="py-3.5 px-4">Perusahaan & Posisi</th>
                        <th className="py-3.5 px-4">Progres</th>
                        <th className="py-3.5 px-4">Estimasi / Tawaran Gaji</th>
                        <th className="py-3.5 px-4">Benefit & Fasilitas</th>
                        <th className="py-3.5 px-4">Lokasi & Skema</th>
                        <th className="py-3.5 px-4">Kecocokan & Peluang</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredApps.map((app) => (
                        <tr key={app.id} className="hover:bg-slate-50/80 align-top">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">{app.company}</div>
                            <div className="text-xs text-slate-600">{app.position}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${getStageBadgeColor(
                                app.stage
                              )}`}
                            >
                              {app.stage}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-800">
                            {app.salaryMin || app.salaryMax
                              ? `${formatRupiah(app.salaryMin)} - ${formatRupiah(app.salaryMax)}`
                              : '-'}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 max-w-xs">
                            {app.benefits || '-'}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            {app.location || '-'} ({app.workMode})
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-slate-800 mr-2">{app.fitScore}%</span>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getChanceBadgeColor(
                                app.chance
                              )}`}
                            >
                              {app.chance}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SYNC & EXPORT */}
        {activeTab === 'sync' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Sinkronisasi Google Sheets & Backup
              </h2>
              <p className="text-sm text-slate-500">
                Hubungkan aplikasi ke Google Apps Script agar data lamaranmu tersimpan permanen di
                Google Sheets.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Google Apps Script Web App URL (berakhiran /exec)
                </label>
                <input
                  type="url"
                  placeholder="https://script.google.com/macros/s/...../exec"
                  value={scriptUrl}
                  onChange={(e) => setScriptUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                onClick={handleSyncToSheets}
                disabled={isSyncing}
                className="w-full py-2.5 px-4 bg-[#0f294a] hover:bg-blue-900 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Menyinkronkan...' : 'Simpan & Kirim Data ke Google Sheets'}
              </button>

              {syncStatus.message && (
                <div
                  className={`p-3.5 rounded-xl text-sm flex items-start gap-2.5 ${
                    syncStatus.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {syncStatus.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{syncStatus.message}</span>
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-base">Backup & Restore File Lokal</h3>
              <p className="text-xs text-slate-500">
                Unduh salinan data lamaranmu dalam format JSON atau pulihkan dari file sebelumnya.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleExportJSON}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl transition"
                >
                  <Download className="w-4 h-4" />
                  Download Backup (.json)
                </button>

                <label className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl transition cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Restore dari File (.json)
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportJSON}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL TAMBAH / EDIT LAMARAN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="font-bold text-lg text-slate-900">
                {editingId ? 'Edit Data Lamaran' : 'Tambah Lamaran Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveApp} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nama Perusahaan *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: PT Bank Mandiri"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Posisi yang Dilamar *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Legal Officer / Corporate Legal"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Melamar Melalui (Kanal)
                  </label>
                  <select
                    value={formData.source}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {SOURCES.map((src) => (
                      <option key={src} value={src}>
                        {src}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Lokasi Kerja</label>
                  <input
                    type="text"
                    placeholder="Contoh: Jakarta Selatan"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Skema Kerja</label>
                  <select
                    value={formData.workMode}
                    onChange={(e) => setFormData({ ...formData, workMode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {WORK_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Progres Saat Ini</label>
                  <select
                    value={formData.stage}
                    onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {STAGES.map((stg) => (
                      <option key={stg} value={stg}>
                        {stg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Apply</label>
                  <input
                    type="date"
                    value={formData.appliedDate}
                    onChange={(e) => setFormData({ ...formData, appliedDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jadwal Berikutnya
                  </label>
                  <input
                    type="date"
                    value={formData.nextSchedule}
                    onChange={(e) => setFormData({ ...formData, nextSchedule: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Estimasi Gaji Minimum (Rp)
                  </label>
                  <input
                    type="number"
                    placeholder="Contoh: 8000000"
                    value={formData.salaryMin}
                    onChange={(e) => setFormData({ ...formData, salaryMin: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Estimasi Gaji Maksimum (Rp)
                  </label>
                  <input
                    type="number"
                    placeholder="Contoh: 12000000"
                    value={formData.salaryMax}
                    onChange={(e) => setFormData({ ...formData, salaryMax: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Benefit & Fasilitas
                </label>
                <input
                  type="text"
                  placeholder="Contoh: BPJS Kesehatan & TK, Asuransi Swasta, THR, Bonus Tahunan, Tunjangan Makan"
                  value={formData.benefits}
                  onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tingkat Kecocokan Kualifikasi ({formData.fitScore}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={formData.fitScore}
                    onChange={(e) =>
                      setFormData({ ...formData, fitScore: Number(e.target.value) })
                    }
                    className="w-full accent-[#0f294a]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Perkiraan Peluang Lolos
                  </label>
                  <select
                    value={formData.chance}
                    onChange={(e) => setFormData({ ...formData, chance: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {CHANCE_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Link Lowongan / Portal (Opsional)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.jobUrl}
                  onChange={(e) => setFormData({ ...formData, jobUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan Tambahan / Alasan Kecocokan & Peluang
                </label>
                <textarea
                  rows="2"
                  placeholder="Contoh: Pengalaman sesuai dengan requirement kontrak korporasi, lokasi dekat stasiun..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold shadow-sm transition"
                >
                  Simpan Lamaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
