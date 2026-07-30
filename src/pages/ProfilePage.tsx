import React, { useState } from 'react';
import { KeyRound, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const { currentUser, currentRole, currentSession, changePassword } = useAuth();
  const { branches, departments, language } = useApp();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');

  if (!currentUser) return null;
  const branch = branches.find((item) => item.id === currentUser.branchId);
  const department = departments.find((item) => item.id === currentUser.departmentId);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage('جميع حقول كلمة المرور مطلوبة.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage('كلمة المرور الجديدة وتأكيدها غير متطابقين.');
      return;
    }
    if (newPassword.length < 8) {
      setMessage('كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف.');
      return;
    }
    const result = await changePassword(currentPassword, newPassword);
    setMessage(result.ok ? 'تم تغيير كلمة المرور بنجاح.' : result.message || 'تعذر تغيير كلمة المرور.');
    if (result.ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <div className="text-[11px] text-slate-400 font-semibold">حساب المستخدم</div>
        <h1 className="text-xl font-extrabold text-slate-900">الملف الشخصي</h1>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <Info label="الاسم" value={currentUser.fullName} />
        <Info label="البريد" value={currentUser.email} />
        <Info label="الدور" value={currentRole ? (language === 'ar' ? currentRole.nameAr : currentRole.nameEn) : currentUser.roleId} />
        <Info label="الشركة" value={currentUser.companyName || '-'} />
        <Info label="الفرع" value={branch ? (language === 'ar' ? branch.nameAr : branch.nameEn) : '-'} />
        <Info label="القسم" value={department ? (language === 'ar' ? department.nameAr : department.nameEn) : '-'} />
        <Info label="اللغة" value={currentUser.preferredLanguage === 'ar' ? 'العربية' : 'English'} />
        <Info label="آخر دخول" value={currentUser.lastLoginAt?.slice(0, 16).replace('T', ' ') || '-'} />
        <Info label="انتهاء الجلسة" value={currentSession?.expiresAt.slice(0, 16).replace('T', ' ') || '-'} />
      </div>

      <form onSubmit={submit} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-4 text-xs">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
          <KeyRound className="w-4 h-4" />
          تغيير كلمة المرور
        </h2>
        {message && <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-bold">{message}</div>}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Password label="كلمة المرور الحالية" value={currentPassword} onChange={setCurrentPassword} />
          <Password label="كلمة المرور الجديدة" value={newPassword} onChange={setNewPassword} />
          <Password label="تأكيد كلمة المرور الجديدة" value={confirmPassword} onChange={setConfirmPassword} />
        </div>
        <div className="flex justify-end">
          <button className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-extrabold flex items-center gap-2">
            <Save className="w-4 h-4" />
            حفظ كلمة المرور
          </button>
        </div>
      </form>
    </div>
  );
};

const Info = ({ label, value }: { label: string; value: string }) => (
  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
    <span className="text-[11px] text-slate-400 font-bold block mb-1">{label}</span>
    <span className="font-bold text-slate-900">{value}</span>
  </div>
);

const Password = ({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) => (
  <div>
    <label className="font-bold text-slate-700 block mb-1.5">{label}</label>
    <input type="password" value={value} onChange={(event) => onChange(event.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
  </div>
);
