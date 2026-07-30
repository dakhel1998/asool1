import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Globe, LockKeyhole } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, setLanguage } = useApp();
  const { login, needsInitialSetup, createInitialAdmin } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [setupName, setSetupName] = useState('');
  const [setupUsername, setSetupUsername] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');

  const redirectTo = new URLSearchParams(location.search).get('redirect') || '/dashboard';

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (!identifier.trim() || !password) {
      setMessage('جميع الحقول المطلوبة يجب تعبئتها.');
      return;
    }
    setIsSubmitting(true);
    const result = await login(identifier, password, false);
    setIsSubmitting(false);
    if (!result.ok) {
      setMessage(result.message || 'بيانات الدخول غير صحيحة.');
      return;
    }
    navigate(result.mustChangePassword ? '/profile?changePassword=1' : redirectTo, { replace: true });
  };

  const handleInitialSetup = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (!setupName.trim() || !setupUsername.trim() || !setupEmail.trim() || !setupPassword) {
      setMessage('جميع الحقول المطلوبة يجب تعبئتها.');
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setMessage('كلمة المرور وتأكيدها غير متطابقين.');
      return;
    }
    if (setupPassword.length < 8) {
      setMessage('كلمة المرور يجب ألا تقل عن 8 أحرف.');
      return;
    }
    setIsSubmitting(true);
    const result = await createInitialAdmin({
      fullName: setupName,
      username: setupUsername,
      email: setupEmail,
      preferredLanguage: language,
      timezone: 'Asia/Riyadh',
      companyName: 'Asset',
      roleId: 'admin',
      status: 'active',
      temporaryPassword: setupPassword,
      forcePasswordChange: false,
      allowedBranchIds: [],
      dataScope: 'all_companies',
    });
    setIsSubmitting(false);
    if (!result.ok) {
      setMessage(result.message || 'تعذر إنشاء أول مدير نظام.');
      return;
    }
    setIdentifier(setupUsername);
    setPassword('');
    setMessage('تم إنشاء أول مدير نظام. سجّل الدخول الآن باستخدام بياناتك.');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 sm:p-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-extrabold text-sm mb-4">
                IT
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {needsInitialSetup ? 'إعداد أول مدير نظام' : 'تسجيل الدخول'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {needsInitialSetup ? 'أنشئ حساب المدير الأول للبدء.' : 'أدخل بيانات حسابك للوصول إلى النظام.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-600" />
              {language === 'ar' ? 'English' : 'العربية'}
            </button>
          </div>

          {needsInitialSetup ? (
            <form onSubmit={handleInitialSetup} className="space-y-4 text-xs">
              <Input label="الاسم الكامل *" value={setupName} onChange={setSetupName} />
              <Input label="اسم المستخدم *" value={setupUsername} onChange={setSetupUsername} dir="ltr" />
              <Input label="البريد الإلكتروني *" value={setupEmail} onChange={setSetupEmail} dir="ltr" type="email" />
              <PasswordInput label="كلمة المرور *" value={setupPassword} onChange={setSetupPassword} show={showPassword} setShow={setShowPassword} />
              <PasswordInput label="تأكيد كلمة المرور *" value={setupConfirmPassword} onChange={setSetupConfirmPassword} show={showPassword} setShow={setShowPassword} />
              {message && <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-semibold">{message}</div>}
              <button disabled={isSubmitting} className="w-full py-3 rounded-xl bg-slate-900 text-white font-extrabold hover:bg-slate-800 disabled:opacity-60">
                إنشاء مدير النظام
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <Input label="البريد الإلكتروني أو اسم المستخدم *" value={identifier} onChange={setIdentifier} dir="ltr" icon={<LockKeyhole className="w-4 h-4 text-slate-400" />} />
              <PasswordInput label="كلمة المرور *" value={password} onChange={setPassword} show={showPassword} setShow={setShowPassword} />
              {message && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">{message}</div>}
              <button disabled={isSubmitting} className="w-full py-3 rounded-xl bg-slate-900 text-white font-extrabold hover:bg-slate-800 disabled:opacity-60">
                تسجيل الدخول
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const Input = ({
  label,
  value,
  onChange,
  type = 'text',
  dir,
  icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  dir?: 'rtl' | 'ltr';
  icon?: React.ReactNode;
}) => (
  <div>
    <label className="font-bold text-slate-700 block mb-1.5">{label}</label>
    <div className="relative">
      {icon && <div className="absolute start-3 top-1/2 -translate-y-1/2">{icon}</div>}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        dir={dir}
        className={`w-full p-3 ${icon ? 'ps-9' : ''} bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-slate-900/10`}
      />
    </div>
  </div>
);

const PasswordInput = ({
  label,
  value,
  onChange,
  show,
  setShow,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  setShow: (value: boolean) => void;
}) => (
  <div>
    <label className="font-bold text-slate-700 block mb-1.5">{label}</label>
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        dir="ltr"
        className="w-full p-3 pe-10 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-slate-900/10"
      />
      <button type="button" onClick={() => setShow(!show)} className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-500">
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  </div>
);
