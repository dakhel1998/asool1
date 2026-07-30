import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  BarChart3,
  Download,
  Printer,
  Building2,
  Users,
  DollarSign,
  Wrench,
  ShieldAlert,
  PieChart as PieIcon,
} from 'lucide-react';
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

interface ReportsPageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ onNavigate }) => {
  const {
    t,
    language,
    assets,
    branches,
    departments,
    employees,
    tickets,
    licenses,
  } = useApp();

  const [selectedReport, setSelectedReport] = useState<
    'branch' | 'dept' | 'custody' | 'valuation' | 'maintenance' | 'warranty'
  >('branch');

  const totalValue = assets.reduce((sum, a) => sum + (a.purchasePrice || 0), 0);
  const totalTicketsCost = tickets.reduce((sum, tk) => sum + (tk.actualCost || tk.estimatedCost || 0), 0);

  // Report 1 Data: Assets by Branch
  const branchData = branches.map((b) => {
    const bAssets = assets.filter((a) => a.branchId === b.id);
    const val = bAssets.reduce((sum, a) => sum + (a.purchasePrice || 0), 0);
    return {
      name: language === 'ar' ? b.nameAr : b.nameEn,
      count: bAssets.length,
      value: val,
    };
  });

  // Report 2 Data: Assets by Dept
  const deptData = departments.map((d) => {
    const dAssets = assets.filter((a) => a.departmentId === d.id);
    const val = dAssets.reduce((sum, a) => sum + (a.purchasePrice || 0), 0);
    return {
      name: language === 'ar' ? d.nameAr : d.nameEn,
      count: dAssets.length,
      value: val,
    };
  });

  const handlePrint = () => {
    window.print();
  };

  const COLORS = ['#0f172a', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{t.reports}</h1>
          <p className="text-xs text-slate-500 mt-1">تقارير تحليلية شاملوة حول عهد تقنية المعلومات، القيمة المادية، والصيانة</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 text-xs font-bold text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all shadow-xs flex items-center gap-2"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            {t.printProtocol}
          </button>
        </div>
      </div>

      {/* Report Selection Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-semibold">
        <button
          onClick={() => setSelectedReport('branch')}
          className={`p-3 rounded-xl border text-start transition-all ${
            selectedReport === 'branch'
              ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-xs'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Building2 className="w-4 h-4 mb-1.5" />
          تقرير حسب الفروع
        </button>

        <button
          onClick={() => setSelectedReport('dept')}
          className={`p-3 rounded-xl border text-start transition-all ${
            selectedReport === 'dept'
              ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-xs'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <BarChart3 className="w-4 h-4 mb-1.5" />
          تقرير الأقسام
        </button>

        <button
          onClick={() => setSelectedReport('custody')}
          className={`p-3 rounded-xl border text-start transition-all ${
            selectedReport === 'custody'
              ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-xs'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4 mb-1.5" />
          عهد الموظفين
        </button>

        <button
          onClick={() => setSelectedReport('valuation')}
          className={`p-3 rounded-xl border text-start transition-all ${
            selectedReport === 'valuation'
              ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-xs'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <DollarSign className="w-4 h-4 mb-1.5" />
          تقييم القيمة والأصول
        </button>

        <button
          onClick={() => setSelectedReport('maintenance')}
          className={`p-3 rounded-xl border text-start transition-all ${
            selectedReport === 'maintenance'
              ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-xs'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Wrench className="w-4 h-4 mb-1.5" />
          تكاليف الصيانة
        </button>

        <button
          onClick={() => setSelectedReport('warranty')}
          className={`p-3 rounded-xl border text-start transition-all ${
            selectedReport === 'warranty'
              ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-xs'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <ShieldAlert className="w-4 h-4 mb-1.5" />
          الضمان والتراخيص
        </button>
      </div>

      {/* Selected Report Content Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
        {/* Report 1: Branch Distribution */}
        {selectedReport === 'branch' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">تقرير أصول تقنية المعلومات حسب الفروع الجغرافية</h2>
              <span className="text-xs text-slate-400 font-mono">الإجمالي: {totalValue.toLocaleString()} {t.currencySar}</span>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={branchData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="#0f172a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-start">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">اسم الفرع</th>
                    <th className="p-3">عدد الأجهزة</th>
                    <th className="p-3">القيمة الإجمالية (SAR)</th>
                    <th className="p-3">نسبة الأصول</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {branchData.map((b) => (
                    <tr key={b.name} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{b.name}</td>
                      <td className="p-3 font-semibold">{b.count} أجهزة</td>
                      <td className="p-3 font-mono font-bold text-slate-900">{b.value.toLocaleString()} {t.currencySar}</td>
                      <td className="p-3">{Math.round((b.count / (assets.length || 1)) * 100)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Report 3: Employee Custody */}
        {selectedReport === 'custody' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">تقرير ملخص عهد الموظفين الرسمية</h2>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-start">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">الرقم الوظيفي</th>
                    <th className="p-3">اسم الموظف</th>
                    <th className="p-3">المسمى الوظيفي</th>
                    <th className="p-3">عدد العهد المسلمة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((e) => {
                    const empAssets = assets.filter((a) => a.assignedEmployeeId === e.id);
                    return (
                      <tr key={e.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-900">{e.employeeId}</td>
                        <td className="p-3 font-bold text-slate-900">{language === 'ar' ? e.nameAr : e.nameEn}</td>
                        <td className="p-3 text-slate-600">{language === 'ar' ? e.jobTitleAr : e.jobTitleEn}</td>
                        <td className="p-3 font-bold text-indigo-600">{empAssets.length} أجهزة</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Report 5: Maintenance Costs */}
        {selectedReport === 'maintenance' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">تقرير تكاليف الصيانة وقطع الغيار</h2>
              <span className="text-xs font-mono font-bold text-rose-600">
                إجمالي تكاليف الصيانة: {totalTicketsCost.toLocaleString()} {t.currencySar}
              </span>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-start">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">رقم التذكرة</th>
                    <th className="p-3">نوع العطل</th>
                    <th className="p-3">الفني</th>
                    <th className="p-3">التكلفة</th>
                    <th className="p-3">حالة المطالبة بالضمان</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.map((tk) => (
                    <tr key={tk.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">{tk.ticketNumber}</td>
                      <td className="p-3 font-medium text-slate-800">{tk.faultType}</td>
                      <td className="p-3 text-slate-600">{tk.technicianName}</td>
                      <td className="p-3 font-mono font-bold text-slate-900">
                        {(tk.actualCost || tk.estimatedCost).toLocaleString()} {t.currencySar}
                      </td>
                      <td className="p-3 font-semibold">
                        {tk.warrantyClaim ? (
                          <span className="text-emerald-600">مشمول بالضمان (0 تكلفة)</span>
                        ) : (
                          <span className="text-slate-500">مدفوع متكبد</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
