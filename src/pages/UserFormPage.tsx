import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Wand2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { AppUser, DataAccessScope, Language, UserAccountStatus } from '../types';

interface UserFormPageProps {
  userId?: string;
}

export const UserFormPage: React.FC<UserFormPageProps> = ({ userId }) => {
  const navigate = useNavigate();
  const { users, roles, createUser, updateUser, generateStrongPassword } = useAuth();
  const { employees, branches, departments, language } = useApp();
  const existing = users.find((user) => user.id === userId);
  const isEdit = Boolean(userId);

  const [form, setForm] = useState({
    fullName: existing?.fullName || '',
    username: existing?.username || '',
    email: existing?.email || '',
    phone: existing?.phone || '',
    preferredLanguage: existing?.preferredLanguage || language,
    timezone: existing?.timezone || 'Asia/Riyadh',
    employeeId: existing?.employeeId || '',
    companyName: existing?.companyName || 'Asset',
    branchId: existing?.branchId || branches[0]?.id || '',
    departmentId: existing?.departmentId || departments[0]?.id || '',
    roleId: existing?.roleId || 'employee',
    status: existing?.status || 'active',
    temporaryPassword: '',
    confirmPassword: '',
    forcePasswordChange: existing?.forcePasswordChange ?? true,
    accountExpiresAt: existing?.accountExpiresAt || '',
    dataScope: existing?.dataScope || 'own_branch',
  });
  const [message, setMessage] = useState('');
  const [createdPassword, setCreatedPassword] = useState('');

  const selectedEmployee = useMemo(() => employees.find((employee) => employee.id === form.employeeId), [employees, form.employeeId]);

  const update = (key: keyof typeof form, value: string | boolean) => setForm((prev) => ({ ...prev, [key]: value }));

  const applyEmployee = (employeeId: string) => {
    const employee = employees.find((item) => item.id === employeeId);
    setForm((prev) => ({
      ...prev,
      employeeId,
      fullName: employee ? (language === 'ar' ? employee.nameAr : employee.nameEn) : prev.fullName,
      email: employee?.email || prev.email,
      branchId: employee?.branchId || prev.branchId,
      departmentId: employee?.departmentId || prev.departmentId,
    }));
  };

  const generatePassword = () => {
    const password = generateStrongPassword();
    setForm((prev) => ({ ...prev, temporaryPassword: password, confirmPassword: password }));
    setCreatedPassword(password);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (!form.fullName.trim() || !form.username.trim() || !form.email.trim()) {
      setMessage('الاسم واسم المستخدم والبريد الإلكتروني حقول مطلوبة.');
      return;
    }
    if (!isEdit && (!form.temporaryPassword || form.temporaryPassword !== form.confirmPassword)) {
      setMessage('كلمة المرور المؤقتة وتأكيدها مطلوبة ومتطابقة.');
      return;
    }
    if (isEdit && existing) {
      const result = updateUser(existing.id, {
        fullName: form.fullName,
        username: form.username,
        email: form.email,
        phone: form.phone,
        preferredLanguage: form.preferredLanguage as Language,
        timezone: form.timezone,
        employeeId: form.employeeId || undefined,
        companyName: form.companyName,
        branchId: form.branchId,
        departmentId: form.departmentId,
        roleId: form.roleId,
        status: form.status as UserAccountStatus,
        forcePasswordChange: Boolean(form.forcePasswordChange),
        accountExpiresAt: form.accountExpiresAt || undefined,
        dataScope: form.dataScope as DataAccessScope,
        allowedBranchIds: form.branchId ? [form.branchId] : [],
      });
      if (!result.ok) {
        setMessage(result.message || 'تعذر حفظ التعديل.');
        return;
      }
      navigate('/settings/users');
      return;
    }
    const result = await createUser({
      fullName: form.fullName,
      username: form.username,
      email: form.email,
      phone: form.phone,
      preferredLanguage: form.preferredLanguage as Language,
      timezone: form.timezone,
      employeeId: form.employeeId || undefined,
      companyName: form.companyName,
      branchId: form.branchId,
      departmentId: form.departmentId,
      roleId: form.roleId,
      status: form.status as UserAccountStatus,
      temporaryPassword: form.temporaryPassword,
      forcePasswordChange: Boolean(form.forcePasswordChange),
      accountExpiresAt: form.accountExpiresAt || undefined,
      dataScope: form.dataScope as DataAccessScope,
      allowedBranchIds: form.branchId ? [form.branchId] : [],
    });
    if (!result.ok) {
      setMessage(result.message || 'تعذر إنشاء المستخدم.');
      return;
    }
    setCreatedPassword(result.temporaryPassword || form.temporaryPassword);
    setMessage('تم إنشاء المستخدم. تظهر كلمة المرور المؤقتة مرة واحدة فقط.');
  };

  if (isEdit && !existing) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <h1 className="text-lg font-extrabold text-slate-900">المستخدم غير موجود</h1>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] text-slate-400 font-semibold">إعدادات النظام / المستخدمون</div>
          <h1 className="text-xl font-extrabold text-slate-900">{isEdit ? 'تعديل مستخدم' : 'إنشاء مستخدم جديد'}</h1>
        </div>
        <button onClick={() => navigate('/settings/users')} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700">العودة للمستخدمين</button>
      </div>

      {message && (
        <div className={`rounded-xl p-4 text-xs font-bold border ${createdPassword ? 'bg-emerald-50 text-emerald-900 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
          <div>{message}</div>
          {createdPassword && <div className="font-mono text-sm mt-2">{createdPassword}</div>}
        </div>
      )}

      <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6 text-xs">
        <Section title="البيانات الأساسية">
          <Field label="الاسم الكامل *" value={form.fullName} onChange={(value) => update('fullName', value)} />
          <Field label="اسم المستخدم *" value={form.username} onChange={(value) => update('username', value)} dir="ltr" />
          <Field label="البريد الإلكتروني *" value={form.email} onChange={(value) => update('email', value)} dir="ltr" type="email" />
          <Field label="رقم الجوال" value={form.phone} onChange={(value) => update('phone', value)} dir="ltr" />
          <Select label="اللغة المفضلة" value={form.preferredLanguage} onChange={(value) => update('preferredLanguage', value)} options={[['ar', 'العربية'], ['en', 'English']]} />
          <Field label="المنطقة الزمنية" value={form.timezone} onChange={(value) => update('timezone', value)} dir="ltr" />
        </Section>

        <Section title="الربط التنظيمي">
          <Select
            label="ربط بموظف موجود"
            value={form.employeeId}
            onChange={applyEmployee}
            options={[['', 'بدون ربط'], ...employees.map((employee) => [employee.id, `${language === 'ar' ? employee.nameAr : employee.nameEn} - ${employee.employeeId}`])]}
          />
          <Field label="الشركة" value={form.companyName} onChange={(value) => update('companyName', value)} />
          <Select label="الفرع" value={form.branchId} onChange={(value) => update('branchId', value)} options={branches.map((branch) => [branch.id, language === 'ar' ? branch.nameAr : branch.nameEn])} />
          <Select label="القسم" value={form.departmentId} onChange={(value) => update('departmentId', value)} options={departments.map((department) => [department.id, language === 'ar' ? department.nameAr : department.nameEn])} />
          {selectedEmployee && (
            <div className="lg:col-span-2 bg-slate-50 border border-slate-100 rounded-xl p-3 text-slate-600">
              تم استخراج الفرع والقسم من ملف الموظف، ويمكن تعديلهما حسب الصلاحية.
            </div>
          )}
        </Section>

        <Section title="الحساب والصلاحيات">
          <Select label="الدور *" value={form.roleId} onChange={(value) => update('roleId', value)} options={roles.map((role) => [role.id, language === 'ar' ? role.nameAr : role.nameEn])} />
          <Select label="حالة الحساب" value={form.status} onChange={(value) => update('status', value)} options={[['active', 'نشط'], ['inactive', 'غير نشط'], ['pending_activation', 'بانتظار التفعيل'], ['locked', 'مقفل']]} />
          <Select label="نطاق البيانات" value={form.dataScope} onChange={(value) => update('dataScope', value)} options={[['all_companies', 'جميع الشركات'], ['company', 'شركة محددة'], ['all_company_branches', 'جميع فروع الشركة'], ['specific_branches', 'فروع محددة'], ['own_branch', 'فرعه فقط'], ['own_department', 'إدارته أو قسمه فقط'], ['own_assets', 'الأصول المسندة إليه فقط']]} />
          <Field label="تاريخ انتهاء الحساب" value={form.accountExpiresAt} onChange={(value) => update('accountExpiresAt', value)} type="date" />
          {!isEdit && (
            <>
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">كلمة مرور مؤقتة *</label>
                <div className="flex gap-2">
                  <input value={form.temporaryPassword} onChange={(event) => update('temporaryPassword', event.target.value)} type="text" dir="ltr" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
                  <button type="button" onClick={generatePassword} className="px-3 rounded-xl bg-slate-100 text-slate-700 font-bold flex items-center gap-1">
                    <Wand2 className="w-3.5 h-3.5" />
                    توليد
                  </button>
                </div>
              </div>
              <Field label="تأكيد كلمة المرور *" value={form.confirmPassword} onChange={(value) => update('confirmPassword', value)} dir="ltr" />
            </>
          )}
          <label className="flex items-center gap-2 font-bold text-slate-700">
            <input type="checkbox" checked={Boolean(form.forcePasswordChange)} onChange={(event) => update('forcePasswordChange', event.target.checked)} className="rounded border-slate-300" />
            إجبار المستخدم على تغيير كلمة المرور عند أول دخول
          </label>
        </Section>

        <div className="flex justify-end">
          <button type="submit" className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-extrabold hover:bg-slate-800 flex items-center gap-2">
            <Save className="w-4 h-4" />
            حفظ البيانات
          </button>
        </div>
      </form>
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-3">
    <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">{title}</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">{children}</div>
  </section>
);

const Field = ({ label, value, onChange, type = 'text', dir }: { label: string; value: string; onChange: (value: string) => void; type?: string; dir?: 'ltr' | 'rtl' }) => (
  <div>
    <label className="font-bold text-slate-700 block mb-1.5">{label}</label>
    <input value={value} onChange={(event) => onChange(event.target.value)} type={type} dir={dir} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
  </div>
);

const Select = ({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[][] }) => (
  <div>
    <label className="font-bold text-slate-700 block mb-1.5">{label}</label>
    <select value={value} onChange={(event) => onChange(event.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
      {options.map(([optionValue, labelText]) => <option key={optionValue} value={optionValue}>{labelText}</option>)}
    </select>
  </div>
);
