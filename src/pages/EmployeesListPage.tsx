import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { DataTable, Column } from '../components/common/DataTable';
import { Employee } from '../types';
import { User, Plus, Eye, Laptop, Mail, Phone, Building, Sparkles, RefreshCw, Upload, Download, PenSquare, Trash2, Save, X } from 'lucide-react';

interface EmployeesListPageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

export const EmployeesListPage: React.FC<EmployeesListPageProps> = ({ onNavigate }) => {
  const { t, language, employees, assets, branches, departments, addEmployee, updateEmployee, deleteEmployee } = useApp();

  const generateUniqueEmployeeId = (): string => {
    let maxNum = 1000;
    employees.forEach((e) => {
      if (e.employeeId) {
        const matches = e.employeeId.match(/\d+/g);
        if (matches && matches.length > 0) {
          const num = parseInt(matches[matches.length - 1], 10);
          if (!isNaN(num) && num > maxNum) maxNum = num;
        }
      }
    });

    let nextNum = maxNum + 1;
    let candidate = `EMP-${nextNum}`;
    while (employees.some((e) => e.employeeId?.toLowerCase() === candidate.toLowerCase())) {
      nextNum++;
      candidate = `EMP-${nextNum}`;
    }
    return candidate;
  };

  const [showAddModal, setShowAddModal] = useState(false);
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [employeeId, setEmployeeId] = useState(generateUniqueEmployeeId());
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [jobTitleAr, setJobTitleAr] = useState('');
  const [branchId, setBranchId] = useState(branches[0]?.id || '');
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || '');
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState('');
  const [editEmployeeForm, setEditEmployeeForm] = useState({
    employeeId: '',
    nameAr: '',
    email: '',
    phone: '',
    jobTitleAr: '',
    branchId: branches[0]?.id || '',
    departmentId: departments[0]?.id || '',
  });
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr) return;

    addEmployee({
      employeeId,
      nameAr,
      nameEn: nameEn || nameAr,
      email,
      phone,
      jobTitleAr,
      jobTitleEn: jobTitleAr,
      departmentId,
      branchId,
      status: 'active',
      hireDate: new Date().toISOString().split('T')[0],
    });

    setShowAddModal(false);
    setNameAr('');
    setEmail('');
  };

  const parseCsvLine = (line: string) => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let index = 0; index < line.length; index++) {
      const char = line[index];
      const nextChar = line[index + 1];

      if (char === '"' && inQuotes && nextChar === '"') {
        current += '"';
        index++;
      } else if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    values.push(current.trim());
    return values;
  };

  const getImportedValue = (row: Record<string, string>, keys: string[]) => {
    for (const key of keys) {
      const value = row[key.toLowerCase()];
      if (value) return value.trim();
    }
    return '';
  };

  const findBranchId = (value: string) => {
    if (!value) return branches[0]?.id || '';
    const normalized = value.trim().toLowerCase();
    return (
      branches.find((branch) =>
        [branch.id, branch.code, branch.nameAr, branch.nameEn, branch.city]
          .filter(Boolean)
          .some((item) => String(item).trim().toLowerCase() === normalized)
      )?.id || branches[0]?.id || ''
    );
  };

  const findDepartmentId = (value: string) => {
    if (!value) return departments[0]?.id || '';
    const normalized = value.trim().toLowerCase();
    return (
      departments.find((department) =>
        [department.id, department.code, department.nameAr, department.nameEn]
          .filter(Boolean)
          .some((item) => String(item).trim().toLowerCase() === normalized)
      )?.id || departments[0]?.id || ''
    );
  };

  const getNextEmployeeId = (usedIds: Set<string>) => {
    let maxNum = 1000;
    usedIds.forEach((id) => {
      const matches = id.match(/\d+/g);
      if (matches && matches.length > 0) {
        const num = parseInt(matches[matches.length - 1], 10);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      }
    });

    let nextNum = maxNum + 1;
    let candidate = `EMP-${nextNum}`;
    while (usedIds.has(candidate.toLowerCase())) {
      nextNum++;
      candidate = `EMP-${nextNum}`;
    }
    return candidate;
  };

  const handleImportEmployees = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '').replace(/^\uFEFF/, '');
      const lines = content.split(/\r?\n/).filter((line) => line.trim());
      if (lines.length < 2) {
        alert('ملف الاستيراد فارغ أو لا يحتوي على بيانات.');
        return;
      }

      const headers = parseCsvLine(lines[0]).map((header) => header.trim().toLowerCase());
      const usedIds = new Set<string>(employees.map((employee) => employee.employeeId.toLowerCase()));
      let importedCount = 0;
      let skippedCount = 0;

      lines.slice(1).forEach((line) => {
        const values = parseCsvLine(line);
        const row = headers.reduce<Record<string, string>>((acc, header, index) => {
          acc[header] = values[index] || '';
          return acc;
        }, {});

        const importedName =
          getImportedValue(row, ['nameAr', 'name', 'employeeName', 'اسم الموظف', 'اسم الموظف بالعربية']) || '';
        if (!importedName) {
          skippedCount++;
          return;
        }

        const importedEmployeeId =
          getImportedValue(row, ['employeeId', 'employee id', 'id', 'الرقم الوظيفي']) || getNextEmployeeId(usedIds);

        if (usedIds.has(importedEmployeeId.toLowerCase())) {
          skippedCount++;
          return;
        }

        usedIds.add(importedEmployeeId.toLowerCase());
        addEmployee({
          employeeId: importedEmployeeId,
          nameAr: importedName,
          nameEn: getImportedValue(row, ['nameEn', 'englishName', 'name english']) || importedName,
          email: getImportedValue(row, ['email', 'البريد الإلكتروني', 'البريد الالكتروني']),
          phone: getImportedValue(row, ['phone', 'mobile', 'الجوال', 'رقم الجوال']),
          jobTitleAr: getImportedValue(row, ['jobTitleAr', 'jobTitle', 'المسمى الوظيفي']),
          jobTitleEn: getImportedValue(row, ['jobTitleEn', 'jobTitle']),
          departmentId: findDepartmentId(getImportedValue(row, ['department', 'departmentId', 'القسم'])),
          branchId: findBranchId(getImportedValue(row, ['branch', 'branchId', 'الفرع'])),
          status: 'active',
          hireDate: new Date().toISOString().split('T')[0],
        });
        importedCount++;
      });

      alert(`تم استيراد ${importedCount} موظف. تم تجاهل ${skippedCount} صف.`);
      event.target.value = '';
      setShowImportModal(false);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDownloadEmployeeTemplate = () => {
    const headers = ['employeeId', 'name', 'email', 'phone', 'jobTitle', 'branch', 'department'];
    const rows = [
      headers.join(','),
      ['', '', '', '', '', '', '']
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(','),
    ];
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + rows.join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = 'employees-import-template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const startEditEmployee = (employee: Employee) => {
    setEditingEmployeeId(employee.id);
    setEditEmployeeForm({
      employeeId: employee.employeeId,
      nameAr: employee.nameAr,
      email: employee.email,
      phone: employee.phone,
      jobTitleAr: employee.jobTitleAr,
      branchId: employee.branchId,
      departmentId: employee.departmentId,
    });
  };

  const saveEmployeeEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingEmployeeId || !editEmployeeForm.employeeId || !editEmployeeForm.nameAr) return;

    updateEmployee(editingEmployeeId, {
      employeeId: editEmployeeForm.employeeId,
      nameAr: editEmployeeForm.nameAr,
      nameEn: editEmployeeForm.nameAr,
      email: editEmployeeForm.email,
      phone: editEmployeeForm.phone,
      jobTitleAr: editEmployeeForm.jobTitleAr,
      jobTitleEn: editEmployeeForm.jobTitleAr,
      branchId: editEmployeeForm.branchId,
      departmentId: editEmployeeForm.departmentId,
    });
    setEditingEmployeeId('');
  };

  const handleDeleteEmployee = (employee: Employee) => {
    if (confirm(`هل تريد حذف ملف الموظف ${employee.nameAr}؟ سيتم إرجاع العهد المرتبطة به إلى حالة متوفر.`)) {
      deleteEmployee(employee.id);
    }
  };

  const columns: Column<Employee>[] = [
    {
      key: 'employeeId',
      header: t.employeeId,
      sortable: true,
      render: (e) => (
        <div className="flex items-center gap-2.5">
          {e.avatarUrl ? (
            <img src={e.avatarUrl} alt={e.nameAr} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
              {e.nameAr.charAt(0)}
            </div>
          )}
          <div>
            <span className="font-mono font-bold text-slate-900 block">{e.employeeId}</span>
            <span className="text-[10px] text-slate-400">{e.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'nameAr',
      header: t.employeeName,
      sortable: true,
      render: (e) => (
        <div>
          <span className="font-bold text-slate-900 block">
            {language === 'ar' ? e.nameAr : e.nameEn}
          </span>
          <span className="text-[11px] text-slate-500">
            {language === 'ar' ? e.jobTitleAr : e.jobTitleEn}
          </span>
        </div>
      ),
    },
    {
      key: 'branch',
      header: t.branch,
      render: (e) => {
        const br = branches.find((b) => b.id === e.branchId);
        return <span className="text-xs text-slate-700">{br ? (language === 'ar' ? br.nameAr : br.nameEn) : '-'}</span>;
      },
    },
    {
      key: 'department',
      header: t.department,
      render: (e) => {
        const d = departments.find((dept) => dept.id === e.departmentId);
        return <span className="text-xs text-slate-700">{d ? (language === 'ar' ? d.nameAr : d.nameEn) : '-'}</span>;
      },
    },
    {
      key: 'assignedAssetsCount',
      header: t.assignedAssetsCount,
      render: (e) => {
        const count = assets.filter((a) => a.assignedEmployeeId === e.id).length;
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
            <Laptop className="w-3.5 h-3.5 text-slate-600" />
            {count} أصول
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: t.actions,
      render: (e) => (
        <div className="flex items-center gap-1">
          <button
            onClick={(evt) => {
              evt.stopPropagation();
              onNavigate('/employees/detail', e.id);
            }}
            className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" />
            {t.viewEmployeeCustody}
          </button>
          <button
            onClick={(evt) => {
              evt.stopPropagation();
              startEditEmployee(e);
            }}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            title="تحرير"
          >
            <PenSquare className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(evt) => {
              evt.stopPropagation();
              handleDeleteEmployee(e);
            }}
            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
            title="حذف"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <DataTable
        title={t.employees}
        subtitle={`إجمالي الموظفين في الدليل: ${employees.length}`}
        data={employees}
        columns={columns}
        searchFields={['employeeId', 'nameAr', 'nameEn', 'email', 'phone', 'jobTitleAr']}
        exportFileName="employees-directory"
        showExport={false}
        primaryAction={{
          label: 'إضافة موظف جديد',
          onClick: () => setShowAddModal(true),
          icon: <Plus className="w-4 h-4" />,
        }}
        secondaryActions={[
          {
            label: 'استيراد',
            onClick: () => setShowImportModal(true),
            icon: <Upload className="w-4 h-4" />,
          },
        ]}
        onRowClick={(e) => onNavigate('/employees/detail', e.id)}
      />
      <input
        ref={importInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleImportEmployees}
        className="hidden"
      />

      {editingEmployeeId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form
            onSubmit={saveEmployeeEdit}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">تحرير ملف الموظف</h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">الرقم الوظيفي *</label>
                <input
                  type="text"
                  value={editEmployeeForm.employeeId}
                  onChange={(event) => setEditEmployeeForm((prev) => ({ ...prev, employeeId: event.target.value }))}
                  required
                  className="w-full text-xs font-mono p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">اسم الموظف *</label>
                <input
                  type="text"
                  value={editEmployeeForm.nameAr}
                  onChange={(event) => setEditEmployeeForm((prev) => ({ ...prev, nameAr: event.target.value }))}
                  required
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={editEmployeeForm.email}
                  onChange={(event) => setEditEmployeeForm((prev) => ({ ...prev, email: event.target.value }))}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">الجوال</label>
                <input
                  type="text"
                  value={editEmployeeForm.phone}
                  onChange={(event) => setEditEmployeeForm((prev) => ({ ...prev, phone: event.target.value }))}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">المسمى الوظيفي</label>
                <input
                  type="text"
                  value={editEmployeeForm.jobTitleAr}
                  onChange={(event) => setEditEmployeeForm((prev) => ({ ...prev, jobTitleAr: event.target.value }))}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">الفرع</label>
                <select
                  value={editEmployeeForm.branchId}
                  onChange={(event) => setEditEmployeeForm((prev) => ({ ...prev, branchId: event.target.value }))}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {language === 'ar' ? branch.nameAr : branch.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">القسم</label>
                <select
                  value={editEmployeeForm.departmentId}
                  onChange={(event) => setEditEmployeeForm((prev) => ({ ...prev, departmentId: event.target.value }))}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {language === 'ar' ? department.nameAr : department.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingEmployeeId('')}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" />
                حفظ التعديلات
              </button>
            </div>
          </form>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-5 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">استيراد الموظفين</h3>
              <p className="text-xs text-slate-500 mt-1 leading-6">
                حمّل نموذج Excel، عبّئ بيانات الموظفين، ثم ارفع الملف هنا. حقل اسم الموظف إلزامي، والبريد الإلكتروني اختياري.
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-[11px] text-slate-600 leading-6">
              الأعمدة المدعومة: الرقم الوظيفي، اسم الموظف، البريد الإلكتروني، الجوال، المسمى الوظيفي، الفرع، القسم.
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleDownloadEmployeeTemplate}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                تحميل النموذج
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white transition-colors flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                اختيار ملف للاستيراد
              </button>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddEmployee}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">إضافة موظف جديد</h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">الرقم الوظيفي *</label>
                  <button
                    type="button"
                    onClick={() => setEmployeeId(generateUniqueEmployeeId())}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 px-1.5 py-0.5 rounded-md transition-colors"
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>توليد تلقائي</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  required
                  className="w-full text-xs font-mono p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">اسم الموظف *</label>
                <input
                  type="text"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  required
                  placeholder="اسم الموظف"
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="emp@company.sa"
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">المسمى الوظيفي</label>
                <input
                  type="text"
                  value={jobTitleAr}
                  onChange={(e) => setJobTitleAr(e.target.value)}
                  placeholder="المسمى الوظيفي..."
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">الفرع</label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {language === 'ar' ? b.nameAr : b.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">القسم</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {language === 'ar' ? d.nameAr : d.nameEn}
                    </option>
                  ))}
                </select>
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
                حفظ البيانات
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
