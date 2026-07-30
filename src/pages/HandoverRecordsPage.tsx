import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { DataTable, Column } from '../components/common/DataTable';
import { PrintableHandover } from '../components/common/PrintableHandover';
import { Asset, Employee, HandoverRecord } from '../types';
import { AlertTriangle, Eye, FileCheck, Laptop, Printer, RotateCcw, UserCheck } from 'lucide-react';

interface HandoverRecordsPageProps {
  onNavigate: (path: string, paramId?: string) => void;
  initialType?: 'all' | HandoverRecord['type'] | 'transfer';
  initialStatus?: 'all' | HandoverRecord['status'] | 'completed' | 'pending_approval' | 'cancelled';
  focusMissingOnly?: boolean;
}

interface HandoverRow {
  id: string;
  handoverNumber: string;
  date: string;
  type: HandoverRecord['type'];
  status: HandoverRecord['status'];
  assetTag: string;
  assetName: string;
  employeeId: string;
  employeeName: string;
  fromName: string;
  toName: string;
  updatedAt: string;
  assetId: string;
  branchId: string;
  branchName: string;
  departmentId: string;
  departmentName: string;
  issuedByName: string;
  handover: HandoverRecord;
  asset?: Asset;
  employee?: Employee;
}

export const HandoverRecordsPage: React.FC<HandoverRecordsPageProps> = ({
  onNavigate,
  initialType = 'all',
  initialStatus = 'all',
  focusMissingOnly = false,
}) => {
  const { language, assets, employees, branches, departments, handovers } = useApp();

  const [selectedBranch, setSelectedBranch] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState('all');
  const [selectedAsset, setSelectedAsset] = useState('all');
  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatus);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedIssuedBy, setSelectedIssuedBy] = useState('all');
  const [previewRecord, setPreviewRecord] = useState<{
    handover: HandoverRecord;
    asset: Asset;
    employee?: Employee;
  } | null>(null);

  useEffect(() => {
    setSelectedType(initialType);
    setSelectedStatus(initialStatus);
  }, [initialStatus, initialType]);

  const handoverRows = useMemo<HandoverRow[]>(() => {
    return handovers.map((handover) => {
      const asset = assets.find((item) => item.id === handover.assetId);
      const employee = employees.find((item) => item.id === handover.employeeId);
      const fromEmployee = employees.find((item) => item.id === handover.fromEmployeeId);
      const fromBranch = branches.find((item) => item.id === handover.fromBranchId || item.id === asset?.branchId);
      const toBranch = branches.find((item) => item.id === handover.toBranchId);
      const branch = branches.find((item) => item.id === asset?.branchId || item.id === employee?.branchId);
      const department = departments.find((item) => item.id === asset?.departmentId || item.id === employee?.departmentId);
      const employeeName = employee ? (language === 'ar' ? employee.nameAr : employee.nameEn) : handover.signedByName || '-';
      const fromName =
        handover.type === 'checkout'
          ? 'المخزون'
          : handover.type === 'checkin'
            ? employeeName
            : handover.type === 'transfer_employee'
              ? fromEmployee
                ? language === 'ar'
                  ? fromEmployee.nameAr
                  : fromEmployee.nameEn
                : '-'
              : fromBranch
                ? language === 'ar'
                  ? fromBranch.nameAr
                  : fromBranch.nameEn
                : '-';
      const toName =
        handover.type === 'checkout'
          ? employeeName
          : handover.type === 'checkin'
            ? 'المخزون'
            : handover.type === 'transfer_employee'
              ? employeeName
              : handover.recipientName
                ? handover.recipientName
                : toBranch
                ? language === 'ar'
                  ? toBranch.nameAr
                  : toBranch.nameEn
                : branch
                  ? language === 'ar'
                    ? branch.nameAr
                    : branch.nameEn
                  : '-';

      return {
        id: handover.id,
        handoverNumber: handover.handoverNumber,
        date: handover.date,
        type: handover.type,
        status: handover.status,
        assetTag: asset?.assetTag || '-',
        assetName: asset?.name || '-',
        assetId: asset?.id || '',
        employeeId: employee?.employeeId || '-',
        employeeName,
        fromName,
        toName,
        updatedAt: handover.date,
        branchId: branch?.id || '',
        branchName: branch ? (language === 'ar' ? branch.nameAr : branch.nameEn) : '-',
        departmentId: department?.id || '',
        departmentName: department ? (language === 'ar' ? department.nameAr : department.nameEn) : '-',
        issuedByName: handover.issuedByName,
        handover,
        asset,
        employee,
      };
    });
  }, [assets, branches, departments, employees, handovers, language]);

  const filteredRows = useMemo(() => {
    return handoverRows.filter((row) => {
      if (selectedBranch !== 'all' && row.branchId !== selectedBranch) return false;
      if (selectedDepartment !== 'all' && row.departmentId !== selectedDepartment) return false;
      if (selectedEmployee !== 'all' && row.handover.employeeId !== selectedEmployee) return false;
      if (selectedAsset !== 'all' && row.assetId !== selectedAsset) return false;
      if (selectedIssuedBy !== 'all' && row.issuedByName !== selectedIssuedBy) return false;
      if (dateFrom && row.date < dateFrom) return false;
      if (dateTo && row.date > dateTo) return false;
      if (selectedType === 'transfer') {
        if (row.type !== 'transfer_employee' && row.type !== 'transfer_branch') return false;
      } else if (selectedType !== 'all' && row.type !== selectedType) {
        return false;
      }
      if (selectedStatus === 'completed') {
        if (row.status !== 'returned' && row.status !== 'transferred') return false;
      } else if (selectedStatus === 'pending_approval' || selectedStatus === 'cancelled') {
        return false;
      } else if (selectedStatus !== 'all' && row.status !== selectedStatus) {
        return false;
      }
      return true;
    });
  }, [
    dateFrom,
    dateTo,
    handoverRows,
    selectedAsset,
    selectedBranch,
    selectedDepartment,
    selectedEmployee,
    selectedIssuedBy,
    selectedStatus,
    selectedType,
  ]);

  const issuedByOptions = useMemo(() => {
    return Array.from(new Set(handovers.map((handover) => handover.issuedByName).filter(Boolean)));
  }, [handovers]);

  const missingCustodyByEmployee = useMemo(() => {
    const assignedAssetsWithoutReceipt = assets.filter((asset) => {
      if (asset.status !== 'in_use' || !asset.assignedEmployeeId) return false;
      return !handovers.some(
        (handover) =>
          handover.assetId === asset.id &&
          handover.employeeId === asset.assignedEmployeeId &&
          handover.status === 'active'
      );
    });

    return employees
      .map((employee) => ({
        employee,
        assets: assignedAssetsWithoutReceipt.filter((asset) => asset.assignedEmployeeId === employee.id),
      }))
      .filter((item) => item.assets.length > 0);
  }, [assets, employees, handovers]);

  const missingAssetsCount = missingCustodyByEmployee.reduce((total, item) => total + item.assets.length, 0);

  const typeLabel = (type: HandoverRecord['type']) => {
    if (type === 'checkout') return 'تسليم';
    if (type === 'checkin') return 'استلام';
    if (type === 'transfer_employee') return 'نقل موظف';
    return 'نقل فرع';
  };

  const statusLabel = (status: HandoverRecord['status']) => {
    if (status === 'active') return 'ساري';
    if (status === 'returned') return 'مسترجع';
    return 'منقول';
  };

  const columns: Column<HandoverRow>[] = [
    {
      key: 'handoverNumber',
      header: 'رقم العملية',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-mono font-bold text-slate-900 block">{row.handoverNumber}</span>
          <span className="text-[10px] text-slate-400">{row.type}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'نوع العملية',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800">
          {typeLabel(row.type)}
        </span>
      ),
    },
    {
      key: 'assetName',
      header: 'الأصل',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
            <Laptop className="w-3.5 h-3.5" />
          </div>
          <div className="max-w-xs">
            <span className="font-bold text-slate-900 block truncate">{row.assetName}</span>
            <span className="text-[10px] text-slate-400 font-mono">{row.assetTag}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'fromName',
      header: 'من',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-bold text-slate-900 block">{row.fromName}</span>
          <span className="text-[10px] text-slate-400 font-mono">{row.branchName}</span>
        </div>
      ),
    },
    {
      key: 'toName',
      header: 'إلى',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-bold text-slate-900 block">{row.toName}</span>
          <span className="text-[10px] text-slate-400 font-mono">{row.employeeId}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'الحالة',
      sortable: true,
      render: (row) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
            row.status === 'active'
              ? 'bg-emerald-50 text-emerald-700'
              : row.status === 'returned'
                ? 'bg-slate-100 text-slate-700'
                : 'bg-indigo-50 text-indigo-700'
          }`}
        >
          {statusLabel(row.status)}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'تاريخ العملية',
      sortable: true,
      render: (row) => <span className="text-xs font-mono text-slate-700">{row.date}</span>,
    },
    {
      key: 'updatedAt',
      header: 'آخر تحديث',
      sortable: true,
      render: (row) => <span className="text-xs font-mono text-slate-700">{row.updatedAt}</span>,
    },
    {
      key: 'issuedByName',
      header: 'المسؤول',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-700">{row.issuedByName}</span>,
    },
    {
      key: 'branchName',
      header: 'الفرع',
      hiddenDefault: true,
      render: (row) => <span className="text-xs text-slate-700">{row.branchName}</span>,
    },
    {
      key: 'departmentName',
      header: 'القسم',
      hiddenDefault: true,
      render: (row) => <span className="text-xs text-slate-700">{row.departmentName}</span>,
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={(event) => {
              event.stopPropagation();
              if (row.asset) {
                setPreviewRecord({ handover: row.handover, asset: row.asset, employee: row.employee });
              }
            }}
            className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" />
            معاينة
          </button>
          {row.asset && (
            <button
              onClick={(event) => {
                event.stopPropagation();
                onNavigate('/assets/detail', row.asset?.id);
              }}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              title="عرض الأصل"
            >
              <FileCheck className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  if (previewRecord) {
    return (
      <PrintableHandover
        asset={previewRecord.asset}
        employee={previewRecord.employee}
        handover={previewRecord.handover}
        onClose={() => setPreviewRecord(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold text-slate-400">
            تسليم واستلام العهد / سجل العمليات
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">سجل عمليات العهد</h1>
          <p className="text-sm text-slate-500">
            سجل موحد لجميع عمليات التسليم والاستلام والنقل مع الفلاتر والتصدير والطباعة.
          </p>
        </div>
        <button
          onClick={() => onNavigate('/custody')}
          className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors"
        >
          العودة إلى صفحة تسليم واستلام العهد
        </button>
      </div>

      {missingAssetsCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <h2 className="text-sm font-extrabold text-amber-950">تنبيه: عهد بدون محضر تسليم</h2>
                <p className="text-amber-800 mt-1">
                  يوجد {missingAssetsCount} أصل مسلّم لدى {missingCustodyByEmployee.length} موظف بدون محضر تسليم نشط.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold whitespace-nowrap">
              {missingAssetsCount} عهدة
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {missingCustodyByEmployee.map(({ employee, assets: employeeAssets }) => (
              <div
                key={employee.id}
                className="bg-white/70 border border-amber-200 rounded-lg p-3 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {language === 'ar' ? employee.nameAr : employee.nameEn}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {employee.employeeId} · {employeeAssets.length} أصل بدون محضر
                  </div>
                  <div className="text-[11px] text-amber-800 mt-1 truncate max-w-sm">
                    {employeeAssets.map((asset) => asset.assetTag).join('، ')}
                  </div>
                </div>
                <button
                  onClick={() => onNavigate(`/custody/checkout?assetId=${employeeAssets[0].id}`)}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  إصدار محضر
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {!focusMissingOnly && (
        <DataTable
        title="سجل عمليات العهد"
        subtitle={`إجمالي العمليات المعروضة: ${filteredRows.length} من ${handovers.length}`}
        data={filteredRows}
        columns={columns}
        searchFields={[
          'handoverNumber',
          'date',
          'assetTag',
          'assetName',
          'employeeId',
          'employeeName',
          'fromName',
          'toName',
          'branchName',
          'departmentName',
          'issuedByName',
          'updatedAt',
        ]}
        exportFileName="handover-records"
        printLabel="طباعة / تصدير PDF"
        onRowClick={(row) => {
          if (row.asset) {
            setPreviewRecord({ handover: row.handover, asset: row.asset, employee: row.employee });
          }
        }}
        filterComponent={
          <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-2 pt-2 border-t border-slate-100 text-xs">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                الفرع
              </label>
              <select
                value={selectedBranch}
                onChange={(event) => setSelectedBranch(event.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الفروع</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {language === 'ar' ? branch.nameAr : branch.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                القسم
              </label>
              <select
                value={selectedDepartment}
                onChange={(event) => setSelectedDepartment(event.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الأقسام</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {language === 'ar' ? department.nameAr : department.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                الموظف
              </label>
              <select
                value={selectedEmployee}
                onChange={(event) => setSelectedEmployee(event.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الموظفين</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {language === 'ar' ? employee.nameAr : employee.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                الأصل
              </label>
              <select
                value={selectedAsset}
                onChange={(event) => setSelectedAsset(event.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الأصول</option>
                {assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.assetTag} - {asset.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                نوع المحضر
              </label>
              <select
                value={selectedType}
                onChange={(event) => setSelectedType(event.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الأنواع</option>
                <option value="checkout">تسليم</option>
                <option value="checkin">استلام</option>
                <option value="transfer">كل عمليات النقل</option>
                <option value="transfer_employee">نقل موظف</option>
                <option value="transfer_branch">نقل فرع</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                حالة المحضر
              </label>
              <select
                value={selectedStatus}
                onChange={(event) => setSelectedStatus(event.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع الحالات</option>
                <option value="active">ساري</option>
                <option value="returned">مسترجع</option>
                <option value="transferred">منقول</option>
                <option value="completed">مكتملة</option>
                <option value="pending_approval">بانتظار الموافقة</option>
                <option value="cancelled">ملغاة</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                من تاريخ
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                إلى تاريخ
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                المسؤول
              </label>
              <select
                value={selectedIssuedBy}
                onChange={(event) => setSelectedIssuedBy(event.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="all">جميع المسؤولين</option>
                {issuedByOptions.map((issuedBy) => (
                  <option key={issuedBy} value={issuedBy}>
                    {issuedBy}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedBranch('all');
                  setSelectedDepartment('all');
                  setSelectedEmployee('all');
                  setSelectedAsset('all');
                  setSelectedType('all');
                  setSelectedStatus('all');
                  setDateFrom('');
                  setDateTo('');
                  setSelectedIssuedBy('all');
                }}
                className="w-full p-2 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                إعادة ضبط الفلاتر
              </button>
            </div>
          </div>
        }
        />
      )}
    </div>
  );
};
