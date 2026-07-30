import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Bell,
  Globe,
  Command,
  X,
  Laptop,
  User,
  KeyRound,
  LogOut,
  Building2,
  Wrench,
  ChevronRight,
  ShieldAlert,
  Menu,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  onNavigate: (path: string, paramId?: string) => void;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate, onToggleMobileMenu }) => {
  const {
    t,
    language,
    setLanguage,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    assets,
    employees,
    branches,
  } = useApp();
  const { currentUser, currentRole, logout } = useAuth();

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Unread count
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (showSearchModal) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [showSearchModal]);

  // Global search matching
  const searchResults = React.useMemo(() => {
    if (!globalQuery.trim()) return { assets: [], employees: [], branches: [] };
    const q = globalQuery.toLowerCase().trim();

    const matchedAssets = assets
      .filter(
        (a) =>
          a.assetTag.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.serialNumber.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
      )
      .slice(0, 5);

    const matchedEmployees = employees
      .filter(
        (e) =>
          e.nameAr.toLowerCase().includes(q) ||
          e.nameEn.toLowerCase().includes(q) ||
          e.employeeId.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q)
      )
      .slice(0, 5);

    const matchedBranches = branches
      .filter(
        (b) =>
          b.nameAr.toLowerCase().includes(q) ||
          b.nameEn.toLowerCase().includes(q) ||
          b.city.toLowerCase().includes(q)
      )
      .slice(0, 3);

    return { assets: matchedAssets, employees: matchedEmployees, branches: matchedBranches };
  }, [globalQuery, assets, employees, branches]);

  return (
    <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
      <div className="w-full max-w-[1920px] mx-auto h-16 px-3 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1 max-w-md">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="p-2 rounded-xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 text-slate-700 md:hidden transition-colors"
            title="القائمة / Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        {/* Search trigger bar */}
        <button
          onClick={() => setShowSearchModal(true)}
          className="w-full text-start px-3.5 py-2 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 rounded-xl text-xs text-slate-400 flex items-center justify-between transition-all group"
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
            <span>{t.searchPlaceholder}</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-mono text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded-md">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
        </button>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Language switcher */}
        <button
          onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
          className="px-2.5 py-1.5 rounded-lg border border-slate-200/80 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
          title="تغيير اللغة / Change Language"
        >
          <Globe className="w-3.5 h-3.5 text-indigo-600" />
          <span>{language === 'ar' ? 'English' : 'العربية'}</span>
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg border border-slate-200/80 bg-slate-50 hover:bg-slate-100 text-slate-600 relative transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -end-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute end-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-40 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-slate-900" />
                  <h3 className="text-xs font-bold text-slate-900">{t.notifications}</h3>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsAsRead}
                    className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    {t.markAllRead}
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 pe-1">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationAsRead(n.id);
                        if (n.targetPath) {
                          onNavigate(n.targetPath);
                          setShowNotifications(false);
                        }
                      }}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                        n.isRead
                          ? 'bg-slate-50/60 border-slate-100 text-slate-600'
                          : 'bg-indigo-50/40 border-indigo-100 text-slate-900 font-medium'
                      }`}
                    >
                      <div className="font-bold mb-1 flex items-center justify-between">
                        <span>{language === 'ar' ? n.titleAr : n.titleEn}</span>
                        {!n.isRead && <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full" />}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        {language === 'ar' ? n.messageAr : n.messageEn}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block">{n.timestamp}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-slate-400 text-xs py-4">لا توجد إشعارات حالياً</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile avatar */}
        <div className="relative flex items-center gap-2.5 ps-2 border-s border-slate-200">
          <button
            onClick={() => setShowAccountMenu(!showAccountMenu)}
            className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center hover:bg-slate-800 transition-colors"
            title={language === 'ar' ? 'حساب المستخدم' : 'User account'}
          >
            {currentUser?.fullName
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0])
              .join('')
              .toUpperCase() || 'IT'}
          </button>

          {showAccountMenu && (
            <div className="absolute end-0 top-10 w-56 bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 z-40 text-xs space-y-0.5">
              <div className="px-2.5 py-2 border-b border-slate-100 mb-1">
                <div className="font-extrabold text-slate-900">{currentUser?.fullName || (language === 'ar' ? 'المستخدم' : 'User')}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {currentRole ? (language === 'ar' ? currentRole.nameAr : currentRole.nameEn) : '-'}
                </div>
              </div>
              <button
                onClick={() => {
                  onNavigate('/profile');
                  setShowAccountMenu(false);
                }}
                className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-slate-50 text-slate-700 flex items-center gap-2"
              >
                <User className="w-3.5 h-3.5" />
                {language === 'ar' ? 'الملف الشخصي' : 'Profile'}
              </button>
              <button
                onClick={() => {
                  onNavigate('/profile?changePassword=1');
                  setShowAccountMenu(false);
                }}
                className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-slate-50 text-slate-700 flex items-center gap-2"
              >
                <KeyRound className="w-3.5 h-3.5" />
                {language === 'ar' ? 'تغيير كلمة المرور' : 'Change password'}
              </button>
              <button
                onClick={() => {
                  logout();
                  setShowAccountMenu(false);
                }}
                className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-rose-50 text-rose-700 flex items-center gap-2 font-bold"
              >
                <LogOut className="w-3.5 h-3.5" />
                {language === 'ar' ? 'تسجيل الخروج' : 'Sign out'}
              </button>
            </div>
          )}
        </div>
        </div>
      </div>

      {/* Global Search Spotlight Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center pt-20 p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-100 flex items-center gap-3">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="ابحث في الأصول، الموظفين، الفروع، السيريال، الأكواد..."
                className="w-full text-sm font-medium border-none focus:outline-hidden text-slate-900 placeholder:text-slate-400"
              />
              <button
                onClick={() => setShowSearchModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 max-h-[60vh] overflow-y-auto space-y-4">
              {globalQuery.trim() ? (
                <>
                  {/* Assets */}
                  {searchResults.assets.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Laptop className="w-3.5 h-3.5" /> الأصول والمعدات ({searchResults.assets.length})
                      </div>
                      <div className="space-y-1">
                        {searchResults.assets.map((a) => (
                          <div
                            key={a.id}
                            onClick={() => {
                              onNavigate('/assets/detail', a.id);
                              setShowSearchModal(false);
                            }}
                            className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between cursor-pointer group transition-colors"
                          >
                            <div>
                              <div className="font-bold text-xs text-slate-900 group-hover:text-indigo-600">
                                {a.name}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono">
                                {a.assetTag} • {a.serialNumber}
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-300 rtl:rotate-180 group-hover:text-slate-600" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Employees */}
                  {searchResults.employees.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" /> الموظفون ({searchResults.employees.length})
                      </div>
                      <div className="space-y-1">
                        {searchResults.employees.map((e) => (
                          <div
                            key={e.id}
                            onClick={() => {
                              onNavigate('/employees/detail', e.id);
                              setShowSearchModal(false);
                            }}
                            className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between cursor-pointer group transition-colors"
                          >
                            <div>
                              <div className="font-bold text-xs text-slate-900 group-hover:text-indigo-600">
                                {language === 'ar' ? e.nameAr : e.nameEn}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {e.employeeId} • {language === 'ar' ? e.jobTitleAr : e.jobTitleEn}
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-300 rtl:rotate-180 group-hover:text-slate-600" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.assets.length === 0 &&
                    searchResults.employees.length === 0 && (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        لم يتم العثور على نتائج مطابقة لـ "{globalQuery}"
                      </div>
                    )}
                </>
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs">
                  اكتب اسم الجهاز، الرقم التسلسلي، الموظف، أو كود الأصل للبحث السريع.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
