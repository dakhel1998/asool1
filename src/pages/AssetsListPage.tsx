import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DataTable, Column } from '../components/common/DataTable';
import { Badge } from '../components/common/Badge';
import { Asset, AssetCustodyStatus, AssetHolderType } from '../types';
import {
  Laptop,
  Plus,
  QrCode,
  UserCheck,
  Eye,
  Wrench,
  RotateCcw,
  SlidersHorizontal,
  Building2,
  Filter,
  Printer,
} from 'lucide-react';
import { QRCodeView } from '../components/common/QRCodeView';
import { PrintableAssetsList } from '../components/common/PrintableAssetsList';
import {
  custodyStatusLabels,
  getAssetCustodyStatus,
  getAssetHolderType,
  getCurrentHolderName,
  getCustodyStatusClass,
  getOperationalStatusClass,
  getOperationalStatusLabel,
  holderTypeLabels,
  isAssetAssignable,
} from '../utils/assetCustody';

interface AssetsListPageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

export const AssetsListPage: React.FC<AssetsListPageProps> = ({ onNavigate }) => {
  const {
    t,
    language,
    assets,
    branches,
    departments,
    employees,
    deleteAsset,
  } = useApp();

  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCustodyStatus, setSelectedCustodyStatus] = useState<string>('all');
  const [selectedHolderType, setSelectedHolderType] = useState<string>('all');
  const [selectedHolderPresence, setSelectedHolderPresence] = useState<string>('all');

  const [qrModalAsset, setQrModalAsset] = useState<Asset | null>(null);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);

  // Filtered Assets
  const filteredAssets = React.useMemo(() => {
    return assets.filter((item) => {
      if (selectedBranch !== 'all' && item.branchId !== selectedBranch) return false;
      if (selectedDept !== 'all' && item.departmentId !== selectedDept) return false;
      if (selectedStatus !== 'all' && item.status !== selectedStatus) return false;
      if (selectedType !== 'all' && item.type !== selectedType) return false;
      if (selectedCustodyStatus !== 'all' && getAssetCustodyStatus(item) !== selectedCustodyStatus) return false;
      if (selectedHolderType !== 'all' && getAssetHolderType(item) !== selectedHolderType) return false;
      if (selectedHolderPresence === 'without_holder' && getAssetHolderType(item) !== 'inventory') return false;
      if (selectedHolderPresence === 'with_holder' && getAssetHolderType(item) === 'inventory') return false;
      return true;
    });
  }, [assets, selectedBranch, selectedCustodyStatus, selectedDept, selectedHolderPresence, selectedHolderType, selectedStatus, selectedType]);

  const columns: Column<Asset>[] = [
    {
      key: 'assetTag',
      header: t.assetTag,
      sortable: true,
      render: (a) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
            <Laptop className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-mono font-bold text-slate-900 block">{a.assetTag}</span>
            <span className="text-[10px] text-slate-400 font-mono">{a.serialNumber}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'name',
      header: t.assetName,
      sortable: true,
      render: (a) => (
        <div className="max-w-xs">
          <span className="font-bold text-slate-900 block truncate">{a.name}</span>
          <span className="text-[11px] text-slate-500">
            {a.manufacturer} • {a.category}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'الحالة التشغيلية',
      sortable: true,
      render: (a) => (
        <Badge
          type="custom"
          value={a.status}
          label={getOperationalStatusLabel(a)}
          className={getOperationalStatusClass(a)}
        />
      ),
    },
    {
      key: 'custodyStatus',
      header: 'حالة الحيازة',
      sortable: true,
      render: (a) => {
        const custodyStatus = getAssetCustodyStatus(a);
        return (
          <Badge
            type="custom"
            value={custodyStatus}
            label={custodyStatusLabels[custodyStatus]}
            className={getCustodyStatusClass(custodyStatus)}
          />
        );
      },
    },
    {
      key: 'currentHolder',
      header: 'الجهة الحالية',
      render: (a) => {
        const holderType = getAssetHolderType(a);
        const holderName = getCurrentHolderName(a, employees, branches, departments, language);
        return (
          <div className="text-xs font-medium text-slate-900">
            {holderName}
            <span className="block text-[10px] text-slate-400">{holderTypeLabels[holderType]}</span>
          </div>
        );
      },
    },
    {
      key: 'holderType',
      header: 'نوع الجهة',
      hiddenDefault: true,
      render: (a) => <span className="text-xs text-slate-700">{holderTypeLabels[getAssetHolderType(a)]}</span>,
    },
    {
      key: 'branch',
      header: t.branch,
      render: (a) => {
        const br = branches.find((b) => b.id === a.branchId);
        return <span className="text-xs text-slate-700">{br ? (language === 'ar' ? br.nameAr : br.nameEn) : '-'}</span>;
      },
    },
    {
      key: 'location',
      header: 'الموقع',
      render: (a) => <span className="text-xs text-slate-700">{a.location || '-'}</span>,
    },
    {
      key: 'responsible',
      header: 'المسؤول',
      hiddenDefault: true,
      render: (a) => {
        const employee = employees.find((item) => item.id === a.assignedEmployeeId);
        return <span className="text-xs text-slate-700">{employee ? (language === 'ar' ? employee.nameAr : employee.nameEn) : a.currentHolderName || '-'}</span>;
      },
    },
    {
      key: 'lastOperation',
      header: 'آخر عملية',
      hiddenDefault: true,
      render: (a) => <span className="text-xs text-slate-700">{a.lastOperation || '-'}</span>,
    },
    {
      key: 'actions',
      header: t.actions,
      render: (a) => (
        <div className="flex items-center gap-1">
          {/* View Details */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate('/assets/detail', a.id);
            }}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            title={t.view}
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          {/* QR Code Modal */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setQrModalAsset(a);
            }}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            title="عرض كود QR والباركود"
          >
            <QrCode className="w-3.5 h-3.5" />
          </button>

          {/* Check-out Action if available */}
          {isAssetAssignable(a) && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('/handover/checkout', a.id);
              }}
              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
              title={t.checkOut}
            >
              <UserCheck className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Maintenance Action */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate('/maintenance');
            }}
            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors"
            title={t.maintenance}
          >
            <Wrench className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Custom Filter Bar */}
      <DataTable
        title={t.allAssets}
        subtitle={`إجمالي الأصول المعروضة: ${filteredAssets.length}`}
        data={filteredAssets}
        columns={columns}
        searchFields={['assetTag', 'name', 'serialNumber', 'manufacturer', 'category', 'model', 'currentHolderName', 'lastOperation']}
        exportFileName="it-assets-inventory"
        onPrint={() => setShowPrintModal(true)}
        printLabel="طباعه قائمة الاصول"
        primaryAction={{
          label: t.addAsset,
          onClick: () => onNavigate('/assets/new'),
          icon: <Plus className="w-4 h-4" />,
        }}
        onRowClick={(a) => onNavigate('/assets/detail', a.id)}
        filterComponent={
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2 pt-2 border-t border-slate-100 text-xs">
            {/* Filter Branch */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                {t.branch}
              </label>
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الفروع</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {language === 'ar' ? b.nameAr : b.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Department */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                {t.department}
              </label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الأقسام</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {language === 'ar' ? d.nameAr : d.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                الحالة التشغيلية
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الحالات</option>
                <option value="available">{t.status_available}</option>
                <option value="in_use">{t.status_in_use}</option>
                <option value="maintenance">{t.status_maintenance}</option>
                <option value="retired">{t.status_retired}</option>
                <option value="lost">{t.status_lost}</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                حالة الحيازة
              </label>
              <select
                value={selectedCustodyStatus}
                onChange={(e) => setSelectedCustodyStatus(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع حالات الحيازة</option>
                {(Object.keys(custodyStatusLabels) as AssetCustodyStatus[]).map((status) => (
                  <option key={status} value={status}>
                    {custodyStatusLabels[status]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                نوع الجهة الحالية
              </label>
              <select
                value={selectedHolderType}
                onChange={(e) => setSelectedHolderType(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الجهات</option>
                {(Object.keys(holderTypeLabels) as AssetHolderType[]).map((type) => (
                  <option key={type} value={type}>
                    {holderTypeLabels[type]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                ارتباط الجهة
              </label>
              <select
                value={selectedHolderPresence}
                onChange={(e) => setSelectedHolderPresence(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">الكل</option>
                <option value="with_holder">لديه جهة حالية</option>
                <option value="without_holder">بدون جهة</option>
              </select>
            </div>

            {/* Reset Filters */}
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedBranch('all');
                  setSelectedDept('all');
                  setSelectedStatus('all');
                  setSelectedType('all');
                  setSelectedCustodyStatus('all');
                  setSelectedHolderType('all');
                  setSelectedHolderPresence('all');
                }}
                className="w-full p-2 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-1"
                title={t.resetFilters}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.resetFilters}
              </button>
            </div>
          </div>
        }
      />

      {/* QR Code Quick Modal */}
      {qrModalAsset && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm p-6 text-center space-y-4">
            <h3 className="text-sm font-bold text-slate-900">{qrModalAsset.name}</h3>
            <p className="text-xs font-mono text-slate-500">{qrModalAsset.assetTag}</p>

            <QRCodeView
              value={qrModalAsset.assetTag}
              size={140}
              label={qrModalAsset.assetTag}
              subLabel={qrModalAsset.serialNumber}
            />

            <button
              onClick={() => setQrModalAsset(null)}
              className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}

      {/* Printable Assets List Modal (A4) */}
      {showPrintModal && (
        <PrintableAssetsList
          assets={filteredAssets}
          employees={employees}
          branches={branches}
          departments={departments}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
};
