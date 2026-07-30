import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DataTable, Column } from '../components/common/DataTable';
import { SoftwareLicense } from '../types';
import { Key, Eye, EyeOff, Plus, ShieldCheck, UserCheck } from 'lucide-react';

interface LicensesPageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

export const LicensesPage: React.FC<LicensesPageProps> = ({ onNavigate }) => {
  const { t, licenses, addSoftwareLicense, vendors } = useApp();

  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [showAddModal, setShowAddModal] = useState(false);

  const [softwareName, setSoftwareName] = useState('');
  const [publisher, setPublisher] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [totalSeats, setTotalSeats] = useState(10);
  const [costPerSeat, setCostPerSeat] = useState(500);

  const toggleKey = (id: string) => {
    setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!softwareName || !licenseKey) return;

    addSoftwareLicense({
      softwareName,
      publisher,
      licenseKey,
      type: 'اشتراك سنوي (Subscription)',
      totalSeats: Number(totalSeats),
      assignedEmployeeIds: [],
      purchaseDate: new Date().toISOString().split('T')[0],
      expirationDate: '2025-12-31',
      costPerSeat: Number(costPerSeat),
      currency: 'SAR',
      vendorId: vendors[0]?.id || 'v1',
    });

    setShowAddModal(false);
    setSoftwareName('');
    setLicenseKey('');
  };

  const columns: Column<SoftwareLicense>[] = [
    {
      key: 'softwareName',
      header: 'اسم البرنامج / الترخيص',
      sortable: true,
      render: (l) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
            <Key className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-slate-900 block">{l.softwareName}</span>
            <span className="text-[10px] text-slate-400">{l.publisher}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'licenseKey',
      header: t.licenseKey,
      render: (l) => {
        const isRevealed = revealedKeys[l.id];
        return (
          <div className="flex items-center gap-2 font-mono text-xs">
            <span>{isRevealed ? l.licenseKey : '••••-••••-••••-••••'}</span>
            <button
              onClick={() => toggleKey(l.id)}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
              title="إظهار / إخفاء المفتاح"
            >
              {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        );
      },
    },
    {
      key: 'seats',
      header: 'الرخص والمقاعد',
      render: (l) => {
        const used = l.assignedEmployeeIds.length;
        const available = Math.max(0, l.totalSeats - used);
        const percent = Math.round((used / (l.totalSeats || 1)) * 100);

        return (
          <div className="space-y-1 w-36">
            <div className="flex justify-between text-[11px] font-semibold text-slate-700">
              <span>
                {used} / {l.totalSeats}
              </span>
              <span>{available} متبقي</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-slate-900 rounded-full" style={{ width: `${percent}%` }} />
            </div>
          </div>
        );
      },
    },
    {
      key: 'expirationDate',
      header: 'تاريخ الانتهاء',
      sortable: true,
      render: (l) => <span className="font-mono text-xs font-semibold text-slate-900">{l.expirationDate}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <DataTable
        title={t.licenses}
        subtitle="إدارة مقاعد تراخيص البرامج والاشتراكات السحابية"
        data={licenses}
        columns={columns}
        searchFields={['softwareName', 'publisher', 'licenseKey']}
        exportFileName="software-licenses"
        primaryAction={{
          label: 'إضافة ترخيص جديد',
          onClick: () => setShowAddModal(true),
          icon: <Plus className="w-4 h-4" />,
        }}
      />

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">إضافة ترخيص برنامج</h3>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">اسم البرنامج *</label>
              <input
                type="text"
                value={softwareName}
                onChange={(e) => setSoftwareName(e.target.value)}
                required
                placeholder="Microsoft 365, Adobe CC..."
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">الشركة الناشرة</label>
              <input
                type="text"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                placeholder="Microsoft, Adobe..."
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">مفتاح الترخيص (License Key) *</label>
              <input
                type="text"
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value)}
                required
                className="w-full text-xs font-mono p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">عدد الرخص</label>
                <input
                  type="number"
                  value={totalSeats}
                  onChange={(e) => setTotalSeats(Number(e.target.value))}
                  className="w-full text-xs font-mono p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">التكلفة لكل مقعد (SAR)</label>
                <input
                  type="number"
                  value={costPerSeat}
                  onChange={(e) => setCostPerSeat(Number(e.target.value))}
                  className="w-full text-xs font-mono p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
              >
                حفظ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
