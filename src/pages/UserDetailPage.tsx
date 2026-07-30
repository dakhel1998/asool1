import React from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, PenSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

interface UserDetailPageProps {
  userId: string;
}

export const UserDetailPage: React.FC<UserDetailPageProps> = ({ userId }) => {
  const navigate = useNavigate();
  const { users, roles, auditLogs } = useAuth();
  const { branches, departments, employees, language } = useApp();
  const user = users.find((item) => item.id === userId);
  if (!user) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <h1 className="font-extrabold text-slate-900">المستخدم غير موجود</h1>
      </div>
    );
  }
  const role = roles.find((item) => item.id === user.roleId);
  const branch = branches.find((item) => item.id === user.branchId);
  const department = departments.find((item) => item.id === user.departmentId);
  const employee = employees.find((item) => item.id === user.employeeId);
  const logs = auditLogs.filter((entry) => entry.targetUserId === user.id || entry.actorUserId === user.id).slice(0, 10);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] text-slate-400 font-semibold">إعدادات النظام / المستخدمون / عرض المستخدم</div>
          <h1 className="text-xl font-extrabold text-slate-900">{user.fullName}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(`/settings/users/${user.id}/edit`)} className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5">
            <PenSquare className="w-4 h-4" />
            تعديل
          </button>
          <button onClick={() => navigate('/settings/users')} className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">العودة</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <Info label="اسم المستخدم" value={user.username} />
        <Info label="البريد" value={user.email} />
        <Info label="الدور" value={role ? (language === 'ar' ? role.nameAr : role.nameEn) : user.roleId} />
        <Info label="الحالة" value={user.status} />
        <Info label="الموظف المرتبط" value={employee?.employeeId || '-'} />
        <Info label="الشركة" value={user.companyName || '-'} />
        <Info label="الفرع" value={branch ? (language === 'ar' ? branch.nameAr : branch.nameEn) : '-'} />
        <Info label="القسم" value={department ? (language === 'ar' ? department.nameAr : department.nameEn) : '-'} />
        <Info label="آخر دخول" value={user.lastLoginAt?.slice(0, 16).replace('T', ' ') || '-'} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <KeyRound className="w-4 h-4" />
          آخر النشاطات
        </h2>
        <div className="divide-y divide-slate-100 text-xs">
          {logs.length ? logs.map((log) => (
            <div key={log.id} className="py-2.5 flex items-center justify-between gap-3">
              <span className="font-bold text-slate-900">{log.action}</span>
              <span className="text-slate-500 font-mono">{log.timestamp.slice(0, 16).replace('T', ' ')}</span>
            </div>
          )) : <div className="py-4 text-slate-400">لا يوجد سجل نشاط لهذا المستخدم.</div>}
        </div>
      </div>
    </div>
  );
};

const Info = ({ label, value }: { label: string; value: string }) => (
  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
    <span className="text-[11px] text-slate-400 font-bold block mb-1">{label}</span>
    <span className="font-bold text-slate-900">{value}</span>
  </div>
);
