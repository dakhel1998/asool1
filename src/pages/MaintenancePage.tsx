import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DataTable, Column } from '../components/common/DataTable';
import { Badge } from '../components/common/Badge';
import { MaintenanceTicket, MaintenancePriority, MaintenanceStatus } from '../types';
import { Wrench, Plus, CheckCircle, Clock, AlertTriangle, FileText } from 'lucide-react';

interface MaintenancePageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

export const MaintenancePage: React.FC<MaintenancePageProps> = ({ onNavigate }) => {
  const {
    t,
    language,
    tickets,
    assets,
    createMaintenanceTicket,
    updateMaintenanceTicket,
  } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState(assets[0]?.id || '');
  const [faultType, setFaultType] = useState('عطل شاشة / عرض');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<MaintenancePriority>('medium');
  const [technicianName, setTechnicianName] = useState('م. حسام البقمي (فني IT)');
  const [estimatedCost, setEstimatedCost] = useState(500);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId || !description) return;

    createMaintenanceTicket({
      assetId: selectedAssetId,
      faultType,
      description,
      priority,
      status: 'open',
      technicianName,
      estimatedCost: Number(estimatedCost),
      startDate: new Date().toISOString().split('T')[0],
      warrantyClaim: false,
    });

    setShowModal(false);
    setDescription('');
  };

  const columns: Column<MaintenanceTicket>[] = [
    {
      key: 'ticketNumber',
      header: t.ticketNumber,
      sortable: true,
      render: (tk) => (
        <span className="font-mono font-bold text-slate-900">{tk.ticketNumber}</span>
      ),
    },
    {
      key: 'asset',
      header: t.assetName,
      render: (tk) => {
        const ast = assets.find((a) => a.id === tk.assetId);
        return (
          <div>
            <span className="font-bold text-slate-900 block">{ast?.name || '-'}</span>
            <span className="text-[10px] text-slate-400 font-mono">{ast?.assetTag}</span>
          </div>
        );
      },
    },
    {
      key: 'faultType',
      header: t.faultType,
      render: (tk) => (
        <div>
          <span className="font-medium text-slate-800 block">{tk.faultType}</span>
          <span className="text-[11px] text-slate-500 max-w-xs truncate block">{tk.description}</span>
        </div>
      ),
    },
    {
      key: 'priority',
      header: t.priority,
      render: (tk) => <Badge type="priority" value={tk.priority} />,
    },
    {
      key: 'status',
      header: t.status,
      render: (tk) => <Badge type="maint_status" value={tk.status} />,
    },
    {
      key: 'technicianName',
      header: t.technician,
      render: (tk) => <span className="text-xs text-slate-700">{tk.technicianName}</span>,
    },
    {
      key: 'estimatedCost',
      header: t.estimatedCost,
      render: (tk) => (
        <span className="font-mono font-semibold text-slate-900">
          {(tk.actualCost || tk.estimatedCost).toLocaleString()} {t.currencySar}
        </span>
      ),
    },
    {
      key: 'actions',
      header: t.actions,
      render: (tk) => (
        <div className="flex items-center gap-1">
          {tk.status !== 'completed' && (
            <button
              onClick={() =>
                updateMaintenanceTicket(tk.id, {
                  status: 'completed',
                  completionDate: new Date().toISOString().split('T')[0],
                })
              }
              className="px-2 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              إغلاق الطلب
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <DataTable
        title={t.maintenance}
        subtitle="إدارة جميع طلبات الصيانة وتتبع الأعطال والتكاليف"
        data={tickets}
        columns={columns}
        searchFields={['ticketNumber', 'faultType', 'description', 'technicianName']}
        exportFileName="maintenance-tickets"
        primaryAction={{
          label: 'فتح طلب صيانة جديد',
          onClick: () => setShowModal(true),
          icon: <Plus className="w-4 h-4" />,
        }}
      />

      {/* New Ticket Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              فتح تذكرة صيانة جديدة
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">اختر الجهاز المتعطل *</label>
                <select
                  value={selectedAssetId}
                  onChange={(e) => setSelectedAssetId(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.assetTag} - {a.name} ({a.serialNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">{t.faultType}</label>
                  <select
                    value={faultType}
                    onChange={(e) => setFaultType(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="عطل شاشة / عرض">عطل شاشة / عرض</option>
                    <option value="بطارية / شحن">بطارية / شحن</option>
                    <option value="عطل ميكانيكي / طابعة">عطل ميكانيكي / طابعة</option>
                    <option value="شبكات وتغذية">شبكات وتغذية</option>
                    <option value="نظام وتشغيل">نظام وتشغيل</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">{t.priority}</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as MaintenancePriority)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="low">{t.prio_low}</option>
                    <option value="medium">{t.prio_medium}</option>
                    <option value="high">{t.prio_high}</option>
                    <option value="critical">{t.prio_critical}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">وصف المشكلة بالعافية *</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  required
                  placeholder="وصف دقيق للأثر والعطل..."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">{t.technician}</label>
                  <input
                    type="text"
                    value={technicianName}
                    onChange={(e) => setTechnicianName(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">{t.estimatedCost} (SAR)</label>
                  <input
                    type="number"
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(Number(e.target.value))}
                    className="w-full text-xs font-mono p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
              >
                إنشاء التذكرة
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
