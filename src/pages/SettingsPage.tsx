import React, { useState } from 'react';
import { CheckCircle2, PenSquare, Plus, Save, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SettingsPageProps {
  onNavigate: (path: string, paramId?: string) => void;
  initialTab?: 'branches' | 'depts' | 'vendors' | 'roles';
}

type SettingsTab = NonNullable<SettingsPageProps['initialTab']>;

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate, initialTab = 'branches' }) => {
  const {
    t,
    language,
    branches,
    departments,
    vendors,
    addBranch,
    updateBranch,
    deleteBranch,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    addVendor,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);

  const [branchForm, setBranchForm] = useState({ nameAr: '', nameEn: '', code: '', city: '' });
  const [departmentForm, setDepartmentForm] = useState({ nameAr: '', nameEn: '', code: '' });
  const [vendorForm, setVendorForm] = useState({ name: '', contactPerson: '', email: '', phone: '', website: '', address: '' });

  const [editingBranchId, setEditingBranchId] = useState('');
  const [editBranchForm, setEditBranchForm] = useState({ nameAr: '', nameEn: '', code: '', city: '', address: '' });
  const [editingDepartmentId, setEditingDepartmentId] = useState('');
  const [editDepartmentForm, setEditDepartmentForm] = useState({ nameAr: '', nameEn: '', code: '', headName: '' });

  const handleAddBranch = (event: React.FormEvent) => {
    event.preventDefault();
    if (!branchForm.nameAr || !branchForm.code) return;

    addBranch({
      nameAr: branchForm.nameAr,
      nameEn: branchForm.nameEn || branchForm.nameAr,
      code: branchForm.code,
      city: branchForm.city || 'الرياض',
      address: 'المقر الرئيسي',
    });
    setBranchForm({ nameAr: '', nameEn: '', code: '', city: '' });
  };

  const handleAddDepartment = (event: React.FormEvent) => {
    event.preventDefault();
    if (!departmentForm.nameAr) return;

    addDepartment({
      nameAr: departmentForm.nameAr,
      nameEn: departmentForm.nameEn || departmentForm.nameAr,
      code: departmentForm.code || `DEP-${Math.floor(100 + Math.random() * 900)}`,
    });
    setDepartmentForm({ nameAr: '', nameEn: '', code: '' });
  };

  const handleAddVendor = (event: React.FormEvent) => {
    event.preventDefault();
    if (!vendorForm.name) return;

    addVendor({
      name: vendorForm.name,
      contactPerson: vendorForm.contactPerson,
      email: vendorForm.email,
      phone: vendorForm.phone,
      website: vendorForm.website,
      address: vendorForm.address,
    });
    setVendorForm({ name: '', contactPerson: '', email: '', phone: '', website: '', address: '' });
  };

  const startEditBranch = (branch: typeof branches[number]) => {
    setEditingBranchId(branch.id);
    setEditBranchForm({
      nameAr: branch.nameAr,
      nameEn: branch.nameEn,
      code: branch.code,
      city: branch.city,
      address: branch.address,
    });
  };

  const saveBranchEdit = () => {
    if (!editingBranchId || !editBranchForm.nameAr || !editBranchForm.code) return;
    updateBranch(editingBranchId, {
      nameAr: editBranchForm.nameAr,
      nameEn: editBranchForm.nameEn || editBranchForm.nameAr,
      code: editBranchForm.code,
      city: editBranchForm.city,
      address: editBranchForm.address,
    });
    setEditingBranchId('');
  };

  const handleDeleteBranch = (id: string) => {
    if (branches.length <= 1) {
      alert('لا يمكن حذف آخر فرع في النظام.');
      return;
    }
    if (confirm('هل تريد حذف هذا الفرع؟ سيتم نقل العناصر المرتبطة إلى أول فرع متاح.')) {
      deleteBranch(id);
    }
  };

  const startEditDepartment = (department: typeof departments[number]) => {
    setEditingDepartmentId(department.id);
    setEditDepartmentForm({
      nameAr: department.nameAr,
      nameEn: department.nameEn,
      code: department.code,
      headName: department.headName || '',
    });
  };

  const saveDepartmentEdit = () => {
    if (!editingDepartmentId || !editDepartmentForm.nameAr || !editDepartmentForm.code) return;
    updateDepartment(editingDepartmentId, {
      nameAr: editDepartmentForm.nameAr,
      nameEn: editDepartmentForm.nameEn || editDepartmentForm.nameAr,
      code: editDepartmentForm.code,
      headName: editDepartmentForm.headName,
    });
    setEditingDepartmentId('');
  };

  const handleDeleteDepartment = (id: string) => {
    if (departments.length <= 1) {
      alert('لا يمكن حذف آخر قسم في النظام.');
      return;
    }
    if (confirm('هل تريد حذف هذا القسم؟ سيتم نقل العناصر المرتبطة إلى أول قسم متاح.')) {
      deleteDepartment(id);
    }
  };

  const tabClass = (tab: SettingsTab) =>
    `px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
      activeTab === tab ? 'bg-slate-900 text-white font-bold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
    }`;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{t.settings}</h1>
        <p className="text-xs text-slate-500 mt-1">
          إدارة الفروع والأقسام والموردين وصلاحيات الأدوار.
        </p>
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-semibold overflow-x-auto">
        <button type="button" onClick={() => setActiveTab('branches')} className={tabClass('branches')}>
          الفروع والمواقع ({branches.length})
        </button>
        <button type="button" onClick={() => setActiveTab('depts')} className={tabClass('depts')}>
          الأقسام والإدارات ({departments.length})
        </button>
        <button type="button" onClick={() => setActiveTab('vendors')} className={tabClass('vendors')}>
          الموردون والشركات ({vendors.length})
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/settings/users')}
          className="px-3.5 py-2 rounded-xl transition-all whitespace-nowrap bg-slate-100 text-slate-600 hover:bg-slate-200"
        >
          المستخدمون والصلاحيات
        </button>
        <button type="button" onClick={() => setActiveTab('roles')} className={tabClass('roles')}>
          الصلاحيات والأدوار
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/settings/audit')}
          className="px-3.5 py-2 rounded-xl transition-all whitespace-nowrap bg-slate-100 text-slate-600 hover:bg-slate-200"
        >
          سجل التدقيق
        </button>
      </div>

      {activeTab === 'branches' && (
        <div className="space-y-6">
          <form onSubmit={handleAddBranch} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4 text-xs">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">إضافة فرع أو موقع جديد</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <Field label="اسم الفرع بالعربية *" value={branchForm.nameAr} onChange={(nameAr) => setBranchForm((prev) => ({ ...prev, nameAr }))} required />
              <Field label="الاسم الإنجليزي" value={branchForm.nameEn} onChange={(nameEn) => setBranchForm((prev) => ({ ...prev, nameEn }))} />
              <Field label="كود الفرع *" value={branchForm.code} onChange={(code) => setBranchForm((prev) => ({ ...prev, code }))} required mono placeholder="MAK-01" />
              <Field label="المدينة" value={branchForm.city} onChange={(city) => setBranchForm((prev) => ({ ...prev, city }))} placeholder="مكة" />
            </div>
            <div className="flex justify-end">
              <ActionButton type="submit" icon={<Plus className="w-4 h-4" />}>إضافة الفرع</ActionButton>
            </div>
          </form>

          <ListCard title="قائمة الفروع المسجلة">
            {branches.map((branch) => (
              <div key={branch.id} className="py-2.5 flex items-center justify-between gap-3">
                {editingBranchId === branch.id ? (
                  <div className="w-full grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
                    <EditInput value={editBranchForm.nameAr} onChange={(nameAr) => setEditBranchForm((prev) => ({ ...prev, nameAr }))} placeholder="اسم الفرع" />
                    <EditInput value={editBranchForm.nameEn} onChange={(nameEn) => setEditBranchForm((prev) => ({ ...prev, nameEn }))} placeholder="الاسم الإنجليزي" />
                    <EditInput value={editBranchForm.code} onChange={(code) => setEditBranchForm((prev) => ({ ...prev, code }))} placeholder="الكود" mono />
                    <EditInput value={editBranchForm.city} onChange={(city) => setEditBranchForm((prev) => ({ ...prev, city }))} placeholder="المدينة" />
                    <InlineActions onSave={saveBranchEdit} onCancel={() => setEditingBranchId('')} />
                  </div>
                ) : (
                  <>
                    <div>
                      <span className="font-bold text-slate-900 block">{language === 'ar' ? branch.nameAr : branch.nameEn}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{branch.code} - {branch.city}</span>
                    </div>
                    <RowActions onEdit={() => startEditBranch(branch)} onDelete={() => handleDeleteBranch(branch.id)} />
                  </>
                )}
              </div>
            ))}
          </ListCard>
        </div>
      )}

      {activeTab === 'depts' && (
        <div className="space-y-6">
          <form onSubmit={handleAddDepartment} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4 text-xs">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">إضافة قسم أو إدارة جديدة</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="اسم القسم أو الإدارة *" value={departmentForm.nameAr} onChange={(nameAr) => setDepartmentForm((prev) => ({ ...prev, nameAr }))} required />
              <Field label="الاسم الإنجليزي" value={departmentForm.nameEn} onChange={(nameEn) => setDepartmentForm((prev) => ({ ...prev, nameEn }))} />
              <Field label="الكود" value={departmentForm.code} onChange={(code) => setDepartmentForm((prev) => ({ ...prev, code }))} mono placeholder="IT" />
            </div>
            <div className="flex justify-end">
              <ActionButton type="submit" icon={<Plus className="w-4 h-4" />}>إضافة القسم</ActionButton>
            </div>
          </form>

          <ListCard title="قائمة الأقسام والإدارات المسجلة">
            {departments.map((department) => (
              <div key={department.id} className="py-2.5 flex items-center justify-between gap-3">
                {editingDepartmentId === department.id ? (
                  <div className="w-full grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
                    <EditInput value={editDepartmentForm.nameAr} onChange={(nameAr) => setEditDepartmentForm((prev) => ({ ...prev, nameAr }))} placeholder="اسم القسم" />
                    <EditInput value={editDepartmentForm.nameEn} onChange={(nameEn) => setEditDepartmentForm((prev) => ({ ...prev, nameEn }))} placeholder="الاسم الإنجليزي" />
                    <EditInput value={editDepartmentForm.code} onChange={(code) => setEditDepartmentForm((prev) => ({ ...prev, code }))} placeholder="الكود" mono />
                    <EditInput value={editDepartmentForm.headName} onChange={(headName) => setEditDepartmentForm((prev) => ({ ...prev, headName }))} placeholder="مدير الإدارة" />
                    <InlineActions onSave={saveDepartmentEdit} onCancel={() => setEditingDepartmentId('')} />
                  </div>
                ) : (
                  <>
                    <div>
                      <span className="font-bold text-slate-900 block">{language === 'ar' ? department.nameAr : department.nameEn}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {department.code}{department.headName ? ` - ${department.headName}` : ''}
                      </span>
                    </div>
                    <RowActions onEdit={() => startEditDepartment(department)} onDelete={() => handleDeleteDepartment(department.id)} />
                  </>
                )}
              </div>
            ))}
          </ListCard>
        </div>
      )}

      {activeTab === 'vendors' && (
        <div className="space-y-6">
          <form onSubmit={handleAddVendor} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4 text-xs">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">إضافة مورد أو شركة جديدة</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="اسم المورد *" value={vendorForm.name} onChange={(name) => setVendorForm((prev) => ({ ...prev, name }))} required />
              <Field label="الشخص المسؤول" value={vendorForm.contactPerson} onChange={(contactPerson) => setVendorForm((prev) => ({ ...prev, contactPerson }))} />
              <Field label="رقم التواصل" value={vendorForm.phone} onChange={(phone) => setVendorForm((prev) => ({ ...prev, phone }))} />
              <Field label="البريد الإلكتروني" value={vendorForm.email} onChange={(email) => setVendorForm((prev) => ({ ...prev, email }))} />
              <Field label="الموقع الإلكتروني" value={vendorForm.website} onChange={(website) => setVendorForm((prev) => ({ ...prev, website }))} />
              <Field label="العنوان" value={vendorForm.address} onChange={(address) => setVendorForm((prev) => ({ ...prev, address }))} />
            </div>
            <div className="flex justify-end">
              <ActionButton type="submit" icon={<Plus className="w-4 h-4" />}>إضافة المورد</ActionButton>
            </div>
          </form>

          <ListCard title="قائمة الموردين والشركات المسجلة">
            {vendors.map((vendor) => (
              <div key={vendor.id} className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-slate-900 block">{vendor.name}</span>
                  <span className="text-[10px] text-slate-400">
                    {[vendor.contactPerson, vendor.phone, vendor.email].filter(Boolean).join(' - ')}
                  </span>
                </div>
                <span className="text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md">نشط</span>
              </div>
            ))}
          </ListCard>
        </div>
      )}

      {activeTab === 'roles' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4 text-xs">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
            مصفوفة الصلاحيات والأدوار
          </h2>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-start">
              <thead className="bg-slate-50 font-bold text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3">الإجراء / الصلاحية</th>
                  <th className="p-3 text-center">IT Admin</th>
                  <th className="p-3 text-center">IT Manager</th>
                  <th className="p-3 text-center">Technician</th>
                  <th className="p-3 text-center">HR</th>
                  <th className="p-3 text-center">Auditor</th>
                  <th className="p-3 text-center">Employee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {permissionRows.map((row) => (
                  <tr key={row.name} className="hover:bg-slate-50">
                    <td className="p-3 font-medium text-slate-900">{row.name}</td>
                    {row.roles.map((enabled, index) => (
                      <td key={`${row.name}-${index}`} className="p-3 text-center font-bold">
                        <span className={enabled ? 'text-emerald-600' : 'text-slate-300'}>{enabled ? '✓' : '×'}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const permissionRows = [
  { name: 'إضافة وتعديل الأصول', roles: [true, true, false, false, false, false] },
  { name: 'تسليم واستلام العهد والتوقيع', roles: [true, true, true, false, false, false] },
  { name: 'إدارة طلبات الصيانة والتكاليف', roles: [true, true, true, false, false, false] },
  { name: 'عرض دليل الموظفين وإخلاء الطرف', roles: [true, true, false, true, true, false] },
  { name: 'عرض التقارير وتصدير PDF', roles: [true, true, false, false, true, false] },
  { name: 'تعديل إعدادات الفروع والأقسام', roles: [true, false, false, false, false, false] },
];

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  mono?: boolean;
  placeholder?: string;
}> = ({ label, value, onChange, required, mono, placeholder }) => (
  <label className="block">
    <span className="font-semibold text-slate-700 block mb-1">{label}</span>
    <input
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      required={required}
      placeholder={placeholder}
      className={`w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg ${mono ? 'font-mono' : ''}`}
    />
  </label>
);

const EditInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  mono?: boolean;
}> = ({ value, onChange, placeholder, mono }) => (
  <input
    value={value}
    onChange={(event) => onChange(event.target.value)}
    placeholder={placeholder}
    className={`text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg ${mono ? 'font-mono' : ''}`}
  />
);

const ActionButton: React.FC<{
  children: React.ReactNode;
  icon?: React.ReactNode;
  type?: 'button' | 'submit';
}> = ({ children, icon, type = 'button' }) => (
  <button
    type={type}
    className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 flex items-center gap-2"
  >
    {icon}
    {children}
  </button>
);

const ListCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-3">
    <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">{title}</h3>
    <div className="divide-y divide-slate-100 text-xs">{children}</div>
  </div>
);

const InlineActions: React.FC<{ onSave: () => void; onCancel: () => void }> = ({ onSave, onCancel }) => (
  <div className="flex items-center gap-1 justify-end">
    <button type="button" onClick={onSave} className="p-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800" title="حفظ">
      <Save className="w-3.5 h-3.5" />
    </button>
    <button type="button" onClick={onCancel} className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200" title="إلغاء">
      <X className="w-3.5 h-3.5" />
    </button>
  </div>
);

const RowActions: React.FC<{ onEdit: () => void; onDelete: () => void }> = ({ onEdit, onDelete }) => (
  <div className="flex items-center gap-1">
    <button type="button" onClick={onEdit} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900" title="تحرير">
      <PenSquare className="w-3.5 h-3.5" />
    </button>
    <button type="button" onClick={onDelete} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="حذف">
      <Trash2 className="w-3.5 h-3.5" />
    </button>
    <span className="text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
      <CheckCircle2 className="w-3 h-3" />
      نشط
    </span>
  </div>
);
