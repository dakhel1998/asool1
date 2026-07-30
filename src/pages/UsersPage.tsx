import React, { useMemo, useState } from 'react';
import { Eye, KeyRound, Lock, LogOut, PenSquare, Plus, RotateCcw, Unlock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { AppUser, UserAccountStatus } from '../types';
import { DataTable, Column } from '../components/common/DataTable';

interface UsersPageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

const statusLabels: Record<UserAccountStatus, string> = {
  active: 'نشط',
  inactive: 'غير نشط',
  pending_activation: 'بانتظار التفعيل',
  locked: 'مقفل',
};

export const UsersPage: React.FC<UsersPageProps> = ({ onNavigate }) => {
  const { users, roles, currentUser, setUserStatus, resetUserPassword, endUserSessions, unlockUser, generateStrongPassword } = useAuth();
  const { branches, employees, language } = useApp();
  const [selectedRole, setSelectedRole] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [quickPassword, setQuickPassword] = useState<{ user: string; password: string } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ label: string; run: () => void } | null>(null);

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        if (selectedRole !== 'all' && user.roleId !== selectedRole) return false;
        if (selectedStatus === 'never_login' && user.lastLoginAt) return false;
        if (selectedStatus === 'locked' && user.status !== 'locked') return false;
        if (selectedStatus !== 'all' && selectedStatus !== 'never_login' && selectedStatus !== 'locked' && user.status !== selectedStatus) return false;
        if (selectedBranch !== 'all' && user.branchId !== selectedBranch) return false;
        return true;
      }),
    [selectedBranch, selectedRole, selectedStatus, users]
  );

  const resetPassword = async (user: AppUser) => {
    const password = generateStrongPassword();
    const result = await resetUserPassword(user.id, password, true);
    if (result.ok) setQuickPassword({ user: user.fullName, password });
  };

  const columns: Column<AppUser>[] = [
    {
      key: 'fullName',
      header: 'اسم المستخدم',
      sortable: true,
      render: (user) => (
        <div>
          <span className="font-bold text-slate-900 block">{user.fullName}</span>
          <span className="text-[10px] text-slate-400 font-mono">{user.username}</span>
        </div>
      ),
    },
    { key: 'email', header: 'البريد الإلكتروني', sortable: true, render: (user) => <span className="text-xs text-slate-700">{user.email}</span> },
    {
      key: 'employeeId',
      header: 'رقم الموظف',
      render: (user) => {
        const employee = employees.find((item) => item.id === user.employeeId);
        return <span className="text-xs text-slate-700">{employee?.employeeId || '-'}</span>;
      },
    },
    {
      key: 'role',
      header: 'الدور',
      render: (user) => {
        const role = roles.find((item) => item.id === user.roleId);
        return <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-[11px] font-bold">{role ? (language === 'ar' ? role.nameAr : role.nameEn) : user.roleId}</span>;
      },
    },
    { key: 'companyName', header: 'الشركة', hiddenDefault: true, render: (user) => <span className="text-xs">{user.companyName || '-'}</span> },
    {
      key: 'branch',
      header: 'الفرع',
      render: (user) => {
        const branch = branches.find((item) => item.id === user.branchId);
        return <span className="text-xs text-slate-700">{branch ? (language === 'ar' ? branch.nameAr : branch.nameEn) : '-'}</span>;
      },
    },
    {
      key: 'status',
      header: 'الحالة',
      sortable: true,
      render: (user) => (
        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${user.status === 'active' ? 'bg-emerald-50 text-emerald-700' : user.status === 'locked' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
          {statusLabels[user.status]}
        </span>
      ),
    },
    { key: 'lastLoginAt', header: 'آخر دخول', sortable: true, render: (user) => <span className="text-xs font-mono text-slate-600">{user.lastLoginAt?.slice(0, 16).replace('T', ' ') || '-'}</span> },
    { key: 'createdAt', header: 'تاريخ الإنشاء', sortable: true, render: (user) => <span className="text-xs font-mono text-slate-600">{user.createdAt.slice(0, 10)}</span> },
    { key: 'createdByName', header: 'منشئ الحساب', hiddenDefault: true, render: (user) => <span className="text-xs">{user.createdByName}</span> },
    {
      key: 'actions',
      header: 'الإجراءات',
      render: (user) => (
        <div className="flex items-center gap-1">
          <button onClick={(event) => { event.stopPropagation(); onNavigate(`/settings/users/${user.id}`); }} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100" title="عرض">
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button onClick={(event) => { event.stopPropagation(); onNavigate(`/settings/users/${user.id}/edit`); }} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100" title="تعديل">
            <PenSquare className="w-3.5 h-3.5" />
          </button>
          <button onClick={(event) => { event.stopPropagation(); void resetPassword(user); }} className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50" title="إعادة تعيين كلمة المرور">
            <KeyRound className="w-3.5 h-3.5" />
          </button>
          {user.status === 'locked' ? (
            <button onClick={(event) => { event.stopPropagation(); unlockUser(user.id); }} className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50" title="إلغاء القفل">
              <Unlock className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              disabled={user.id === currentUser?.id}
              onClick={(event) => {
                event.stopPropagation();
                setConfirmAction({
                  label: user.status === 'active' ? `تعطيل حساب ${user.fullName}` : `تفعيل حساب ${user.fullName}`,
                  run: () => setUserStatus(user.id, user.status === 'active' ? 'inactive' : 'active'),
                });
              }}
              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 disabled:opacity-30"
              title={user.status === 'active' ? 'تعطيل' : 'تفعيل'}
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}
          <button onClick={(event) => { event.stopPropagation(); endUserSessions(user.id); }} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="إنهاء الجلسات">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {quickPassword && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-4 text-xs flex items-center justify-between gap-3">
          <div>
            <div className="font-extrabold">كلمة مرور مؤقتة للمستخدم: {quickPassword.user}</div>
            <div className="font-mono mt-1 text-sm">{quickPassword.password}</div>
          </div>
          <button onClick={() => setQuickPassword(null)} className="px-3 py-1.5 rounded-lg bg-white border border-emerald-200 font-bold">إخفاء</button>
        </div>
      )}

      {confirmAction && (
        <div className="bg-amber-50 border border-amber-200 text-amber-950 rounded-xl p-4 text-xs flex items-center justify-between gap-3">
          <span className="font-bold">تأكيد: {confirmAction.label}</span>
          <div className="flex items-center gap-2">
            <button onClick={() => { confirmAction.run(); setConfirmAction(null); }} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold">تأكيد</button>
            <button onClick={() => setConfirmAction(null)} className="px-3 py-1.5 rounded-lg bg-white border border-amber-200 font-bold">إلغاء</button>
          </div>
        </div>
      )}

      <DataTable
        title="المستخدمون والصلاحيات"
        subtitle={`إجمالي المستخدمين المعروضين: ${filteredUsers.length}`}
        data={filteredUsers}
        columns={columns}
        searchFields={['fullName', 'username', 'email', 'companyName', 'createdByName']}
        exportFileName="system-users"
        showExport={false}
        primaryAction={{ label: 'إضافة مستخدم', onClick: () => onNavigate('/settings/users/create'), icon: <Plus className="w-4 h-4" /> }}
        onRowClick={(user) => onNavigate(`/settings/users/${user.id}`)}
        filterComponent={
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 pt-2 border-t border-slate-100 text-xs">
            <select value={selectedRole} onChange={(event) => setSelectedRole(event.target.value)} className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
              <option value="all">جميع الأدوار</option>
              {roles.map((role) => <option key={role.id} value={role.id}>{role.nameAr}</option>)}
            </select>
            <select value={selectedStatus} onChange={(event) => setSelectedStatus(event.target.value)} className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
              <option value="all">جميع الحالات</option>
              <option value="active">نشط</option>
              <option value="inactive">غير نشط</option>
              <option value="pending_activation">بانتظار التفعيل</option>
              <option value="never_login">لم يسجل الدخول</option>
              <option value="locked">الحسابات المقفلة</option>
            </select>
            <select value={selectedBranch} onChange={(event) => setSelectedBranch(event.target.value)} className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
              <option value="all">جميع الفروع</option>
              {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.nameAr}</option>)}
            </select>
            <button
              onClick={() => { setSelectedRole('all'); setSelectedStatus('all'); setSelectedBranch('all'); }}
              className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              إعادة ضبط
            </button>
          </div>
        }
      />
    </div>
  );
};
