import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Badge } from '../components/common/Badge';
import {
  User,
  ChevronRight,
  Laptop,
  Mail,
  Phone,
  Building,
  Printer,
  FileCheck,
  CheckCircle2,
  PenSquare,
  Trash2,
  Save,
  X,
} from 'lucide-react';

interface EmployeeDetailPageProps {
  employeeId: string;
  onNavigate: (path: string, paramId?: string) => void;
}

export const EmployeeDetailPage: React.FC<EmployeeDetailPageProps> = ({ employeeId, onNavigate }) => {
  const {
    t,
    language,
    employees,
    assets,
    branches,
    departments,
    handovers,
    licenses,
    updateEmployee,
    deleteEmployee,
  } = useApp();
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    employeeId: '',
    nameAr: '',
    email: '',
    phone: '',
    jobTitleAr: '',
    branchId: '',
    departmentId: '',
  });

  const employee = employees.find((e) => e.id === employeeId);

  if (!employee) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 p-8">
        <h2 className="text-lg font-bold text-slate-900">لم يتم العثور على الموظف</h2>
      </div>
    );
  }

  const branch = branches.find((b) => b.id === employee.branchId);
  const dept = departments.find((d) => d.id === employee.departmentId);

  // Assigned assets
  const assignedAssets = assets.filter((a) => a.assignedEmployeeId === employee.id);
  const employeeHandovers = handovers.filter((h) => h.employeeId === employee.id);
  const previousCustodyRecords = employeeHandovers.filter((handover) => handover.type === 'checkin');
  const assignedLicenses = licenses.filter((l) => l.assignedEmployeeIds.includes(employee.id));

  const totalCustodyValue = assignedAssets.reduce((sum, a) => sum + (a.purchasePrice || 0), 0);

  const handlePrintClearance = () => {
    window.print();
  };

  const startEditEmployee = () => {
    setEditForm({
      employeeId: employee.employeeId,
      nameAr: employee.nameAr,
      email: employee.email,
      phone: employee.phone,
      jobTitleAr: employee.jobTitleAr,
      branchId: employee.branchId,
      departmentId: employee.departmentId,
    });
    setShowEditModal(true);
  };

  const saveEmployeeEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editForm.employeeId || !editForm.nameAr) return;

    updateEmployee(employee.id, {
      employeeId: editForm.employeeId,
      nameAr: editForm.nameAr,
      nameEn: editForm.nameAr,
      email: editForm.email,
      phone: editForm.phone,
      jobTitleAr: editForm.jobTitleAr,
      jobTitleEn: editForm.jobTitleAr,
      branchId: editForm.branchId,
      departmentId: editForm.departmentId,
    });
    setShowEditModal(false);
  };

  const handleDeleteEmployee = () => {
    if (confirm(`هل تريد حذف ملف الموظف ${employee.nameAr}؟ سيتم إرجاع العهد المرتبطة به إلى حالة متوفر.`)) {
      deleteEmployee(employee.id);
      onNavigate('/employees');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('/employees')}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition-colors"
        >
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          {t.employees}
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintClearance}
            className="px-3.5 py-2 text-xs font-bold text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all shadow-xs flex items-center gap-2"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            {t.clearanceForm} / طباعة العهد
          </button>
          <button
            onClick={startEditEmployee}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            title="تحرير"
          >
            <PenSquare className="w-4 h-4" />
          </button>
          <button
            onClick={handleDeleteEmployee}
            className="p-2 rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 transition-colors"
            title="حذف"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            {employee.avatarUrl ? (
              <img
                src={employee.avatarUrl}
                alt={employee.nameAr}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white font-extrabold text-xl flex items-center justify-center">
                {employee.nameAr.charAt(0)}
              </div>
            )}

            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {employee.employeeId}
              </span>
              <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
                {language === 'ar' ? employee.nameAr : employee.nameEn}
              </h1>
              <p className="text-xs text-slate-500">
                {language === 'ar' ? employee.jobTitleAr : employee.jobTitleEn} •{' '}
                {dept ? (language === 'ar' ? dept.nameAr : dept.nameEn) : ''}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-end space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">إجمالي القيمة التقديرية للعهدة</span>
            <div className="text-base font-bold text-slate-900 font-mono">
              {totalCustodyValue.toLocaleString()} {t.currencySar}
            </div>
            <span className="text-[11px] text-slate-500 block">{assignedAssets.length} أجهزة مسلمة</span>
          </div>
        </div>

        {/* Assigned Custody Assets Grid */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Laptop className="w-4 h-4 text-slate-700" />
            العهد والأصول المسلمة حالياً ({assignedAssets.length})
          </h2>

          {assignedAssets.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {assignedAssets.map((a) => (
                <div
                  key={a.id}
                  onClick={() => onNavigate('/assets/detail', a.id)}
                  className="p-4 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 cursor-pointer transition-all space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-slate-900">{a.assetTag}</span>
                    <Badge type="status" value={a.status} />
                  </div>
                  <div className="font-bold text-xs text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {a.name}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    S/N: {a.serialNumber} • {a.purchasePrice?.toLocaleString()} {t.currencySar}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-xs py-8 text-center bg-slate-50 rounded-xl">
              لا يوجد أي أجهزة أو عهد مسجلة باسم الموظف حالياً
            </p>
          )}
        </div>

        {previousCustodyRecords.length > 0 && (
          <div className="space-y-3 pt-2">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-slate-700" />
              سجل العهد السابقة ({previousCustodyRecords.length})
            </h2>
            <div className="space-y-2">
              {previousCustodyRecords.map((record) => {
                const recordAsset = assets.find((asset) => asset.id === record.assetId);
                const checkoutRecord = handovers.find((handover) => handover.id === record.relatedHandoverId);
                return (
                  <div key={record.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900">{recordAsset?.name || '-'}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {recordAsset?.assetTag || '-'} • تسليم: {checkoutRecord?.date || '-'} • استلام: {record.date}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        سبب الاستلام: {record.returnReason || '-'} • محضر الاستلام: {record.handoverNumber}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (recordAsset) {
                          onNavigate('/custody/operations', record.handoverNumber);
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 rounded-lg border border-slate-200"
                    >
                      عرض المحضر
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Software Licenses */}
        {assignedLicenses.length > 0 && (
          <div className="space-y-3 pt-2">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              التراخيص المخصصة ({assignedLicenses.length})
            </h2>
            <div className="space-y-2">
              {assignedLicenses.map((l) => (
                <div key={l.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900">{l.softwareName}</div>
                    <div className="text-[11px] text-slate-500">{l.type}</div>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-emerald-600">ترخيص مفعل</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form
            onSubmit={saveEmployeeEdit}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">تحرير ملف الموظف</h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">الرقم الوظيفي *</label>
                <input value={editForm.employeeId} onChange={(event) => setEditForm((prev) => ({ ...prev, employeeId: event.target.value }))} required className="w-full text-xs font-mono p-2 bg-slate-50 border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">اسم الموظف *</label>
                <input value={editForm.nameAr} onChange={(event) => setEditForm((prev) => ({ ...prev, nameAr: event.target.value }))} required className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">البريد الإلكتروني</label>
                <input type="email" value={editForm.email} onChange={(event) => setEditForm((prev) => ({ ...prev, email: event.target.value }))} className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">الجوال</label>
                <input value={editForm.phone} onChange={(event) => setEditForm((prev) => ({ ...prev, phone: event.target.value }))} className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">المسمى الوظيفي</label>
                <input value={editForm.jobTitleAr} onChange={(event) => setEditForm((prev) => ({ ...prev, jobTitleAr: event.target.value }))} className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">الفرع</label>
                <select value={editForm.branchId} onChange={(event) => setEditForm((prev) => ({ ...prev, branchId: event.target.value }))} className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  {branches.map((item) => (
                    <option key={item.id} value={item.id}>
                      {language === 'ar' ? item.nameAr : item.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">القسم</label>
                <select value={editForm.departmentId} onChange={(event) => setEditForm((prev) => ({ ...prev, departmentId: event.target.value }))} className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  {departments.map((item) => (
                    <option key={item.id} value={item.id}>
                      {language === 'ar' ? item.nameAr : item.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setShowEditModal(false)} className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg flex items-center gap-1">
                <X className="w-3.5 h-3.5" />
                إلغاء
              </button>
              <button type="submit" className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1">
                <Save className="w-3.5 h-3.5" />
                حفظ التعديلات
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
