import React from 'react';
import {
  Laptop,
  CheckCircle2,
  Package,
  Wrench,
  AlertTriangle,
  ShieldAlert,
  Key,
  DollarSign,
  ArrowUpRight,
  UserCheck,
  Building2,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { getAssetCustodyStatus, isAssetAssignable } from '../utils/assetCustody';

interface DashboardPageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { t, language, assets, tickets, handovers, branches, departments, licenses } = useApp();

  // Metrics calculation
  const totalAssets = assets.length;
  const inUseAssets = assets.filter((a) => getAssetCustodyStatus(a) !== 'available_inventory').length;
  const availableAssets = assets.filter(isAssetAssignable).length;
  const maintenanceAssets = assets.filter((a) => a.status === 'maintenance').length;
  const lostAssets = assets.filter((a) => a.status === 'lost').length;

  const totalValue = assets.reduce((sum, a) => sum + (a.purchasePrice || 0), 0);

  // Warranty expiry checks (<90 days)
  const now = new Date();
  const expiringSoonCount = assets.filter((a) => {
    if (!a.warrantyExpiryDate) return false;
    const exp = new Date(a.warrantyExpiryDate);
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 3600 * 24));
    return diffDays > 0 && diffDays <= 90;
  }).length;

  const expiredWarrantyCount = assets.filter((a) => {
    if (!a.warrantyExpiryDate) return false;
    return new Date(a.warrantyExpiryDate) < now;
  }).length;

  // Chart Data 1: Assets by Branch
  const branchChartData = branches.map((b) => {
    const count = assets.filter((a) => a.branchId === b.id).length;
    return {
      name: language === 'ar' ? b.nameAr : b.nameEn,
      assets: count,
    };
  });

  // Chart Data 2: Assets by Category
  const categoryCounts: Record<string, number> = {};
  assets.forEach((a) => {
    categoryCounts[a.category] = (categoryCounts[a.category] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryCounts).map((cat) => ({
    name: cat,
    value: categoryCounts[cat],
  }));

  const COLORS = ['#0f172a', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{t.dashboard}</h1>
          <p className="text-xs text-slate-500 mt-1">{t.appSubTitle}</p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t.totalAssets}
          value={totalAssets}
          subtitle={`القيمة الإجمالية: ${totalValue.toLocaleString()} ${t.currencySar}`}
          icon={Laptop}
          iconColor="text-slate-900"
          bgColor="bg-slate-100"
          onClick={() => onNavigate('/assets')}
        />

        <StatCard
          title={t.inUseAssets}
          value={inUseAssets}
          subtitle={`${Math.round((inUseAssets / (totalAssets || 1)) * 100)}% من إجمالي الأصول`}
          icon={CheckCircle2}
          iconColor="text-blue-600"
          bgColor="bg-blue-50"
          onClick={() => onNavigate('/assets')}
        />

        <StatCard
          title={t.availableAssets}
          value={availableAssets}
          subtitle="جاهزة للتسليم بالمخزن"
          icon={Package}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
          onClick={() => onNavigate('/assets')}
        />

        <StatCard
          title={t.maintenanceAssets}
          value={maintenanceAssets}
          subtitle="تحت الإصلاح والتأهيل"
          icon={Wrench}
          iconColor="text-amber-600"
          bgColor="bg-amber-50"
          onClick={() => onNavigate('/maintenance')}
        />
      </div>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => onNavigate('/warranties')}
          className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs hover:border-slate-300 cursor-pointer transition-all flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-semibold">{t.expiringSoonWarranties}</span>
            <div className="text-xl font-bold text-slate-900">{expiringSoonCount} أجهزة</div>
            <span className="text-[11px] text-amber-600 font-medium">تنتهي خلال 90 يوماً</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => onNavigate('/warranties')}
          className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs hover:border-slate-300 cursor-pointer transition-all flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-semibold">{t.expiredWarranties}</span>
            <div className="text-xl font-bold text-slate-900">{expiredWarrantyCount} أجهزة</div>
            <span className="text-[11px] text-rose-600 font-medium">يتطلب تمديد العقود</span>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => onNavigate('/licenses')}
          className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs hover:border-slate-300 cursor-pointer transition-all flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-semibold">{t.licenses}</span>
            <div className="text-xl font-bold text-slate-900">{licenses.length} برامج</div>
            <span className="text-[11px] text-indigo-600 font-medium">تراخيص نشطة</span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <Key className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Bar Chart by Branch */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-700" />
              {t.assetsByBranch}
            </h3>
            <span className="text-xs text-slate-400">توزيع الأصول الجغرافي</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchChartData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="assets" fill="#0f172a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category Donut Chart */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-slate-700" />
              {t.topAssetTypes}
            </h3>
          </div>

          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-1.5 max-h-24 overflow-y-auto text-xs text-slate-600 pe-1">
            {categoryChartData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-bold text-slate-900">{item.value} أجهزة</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Lists Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Handovers */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">{t.recentHandovers}</h3>
            <button
              onClick={() => onNavigate('/handover')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              عرض الكل &larr;
            </button>
          </div>

          <div className="space-y-2.5">
            {handovers.slice(0, 4).map((h) => {
              const ast = assets.find((a) => a.id === h.assetId);
              return (
                <div
                  key={h.id}
                  onClick={() => onNavigate('/assets/detail', h.assetId)}
                  className="p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs text-slate-900">{ast?.name || 'أصل تقني'}</div>
                    <div className="text-[11px] text-slate-500">
                      المستلم: <span className="font-semibold">{h.signedByName}</span> • {h.date}
                    </div>
                  </div>
                  <Badge type="status" value="in_use" label="تم التسليم" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Maintenance Tickets */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">{t.recentMaintenance}</h3>
            <button
              onClick={() => onNavigate('/maintenance')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              عرض الكل &larr;
            </button>
          </div>

          <div className="space-y-2.5">
            {tickets.slice(0, 4).map((tk) => {
              const ast = assets.find((a) => a.id === tk.assetId);
              return (
                <div
                  key={tk.id}
                  onClick={() => onNavigate('/maintenance')}
                  className="p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs text-slate-900">{ast?.name}</div>
                    <div className="text-[11px] text-slate-500">
                       العطل: {tk.faultType} • {tk.technicianName}
                    </div>
                  </div>
                  <Badge type="maint_status" value={tk.status} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
