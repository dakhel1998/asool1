import React, { useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

import { DashboardPage } from './pages/DashboardPage';
import { AssetsListPage } from './pages/AssetsListPage';
import { AssetDetailPage } from './pages/AssetDetailPage';
import { AssetFormPage } from './pages/AssetFormPage';
import { HandoverDashboardPage } from './pages/HandoverDashboardPage';
import { HandoverPage } from './pages/HandoverPage';
import { HandoverRecordsPage } from './pages/HandoverRecordsPage';
import { EmployeesListPage } from './pages/EmployeesListPage';
import { EmployeeDetailPage } from './pages/EmployeeDetailPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { WarrantiesPage } from './pages/WarrantiesPage';
import { LicensesPage } from './pages/LicensesPage';
import { AccessoriesPage } from './pages/AccessoriesPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { PrintableHandover } from './components/common/PrintableHandover';
import { LoginPage } from './pages/LoginPage';
import { UsersPage } from './pages/UsersPage';
import { UserFormPage } from './pages/UserFormPage';
import { UserDetailPage } from './pages/UserDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { AuditLogPage } from './pages/AuditLogPage';
import { useDomTranslations } from './i18n/domTranslations';

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-3">
      <h1 className="text-xl font-extrabold text-slate-900">الصفحة غير موجودة</h1>
      <p className="text-xs text-slate-500">الرابط المطلوب غير متاح داخل النظام.</p>
      <button
        onClick={() => navigate('/dashboard')}
        className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
      >
        العودة إلى لوحة التحكم
      </button>
    </div>
  );
}

function AssetDetailRoute() {
  const { assetId } = useParams();
  const { assets } = useApp();
  const navigate = useNavigate();
  const asset = assets.find((item) => item.id === assetId || item.assetTag === assetId);

  if (!asset) {
    return <NotFoundPage />;
  }

  return <AssetDetailPage assetId={asset.id} onNavigate={createNavigateAdapter(navigate)} />;
}

function AssetEditRoute() {
  const { assetId } = useParams();
  return <AssetFormPage assetId={assetId} onNavigate={createNavigateAdapter(useNavigate())} />;
}

function UserDetailRoute() {
  const { userId } = useParams();
  return userId ? <UserDetailPage userId={userId} /> : <NotFoundPage />;
}

function UserEditRoute() {
  const { userId } = useParams();
  return <UserFormPage userId={userId} />;
}

function EmployeeDetailRoute() {
  const { employeeId } = useParams();
  const { employees } = useApp();
  const navigate = useNavigate();
  const employee = employees.find((item) => item.id === employeeId || item.employeeId === employeeId);

  if (!employee) {
    return <NotFoundPage />;
  }

  return <EmployeeDetailPage employeeId={employee.id} onNavigate={createNavigateAdapter(navigate)} />;
}

function CustodyOperationRoute() {
  const { operationId } = useParams();
  const { handovers, assets, employees } = useApp();
  const navigate = useNavigate();
  const handover = handovers.find(
    (item) => item.id === operationId || item.handoverNumber === operationId
  );
  const asset = assets.find((item) => item.id === handover?.assetId);
  const employee = employees.find((item) => item.id === handover?.employeeId);

  if (!handover || !asset) {
    return <NotFoundPage />;
  }

  return (
    <PrintableHandover
      asset={asset}
      employee={employee}
      handover={handover}
      onClose={() => {
        if (window.history.length > 1) {
          navigate(-1);
        } else {
          navigate('/custody/operations');
        }
      }}
    />
  );
}

function createNavigateAdapter(navigate: ReturnType<typeof useNavigate>) {
  return (path: string, id?: string) => {
    const target = resolveAppPath(path, id);
    navigate(target);
  };
}

function resolveAppPath(path: string, id?: string) {
  if (path === '/assets/new' || path === '/assets/create') return '/assets/create';
  if (path === '/assets/detail') return id ? `/assets/${id}` : '/assets';
  if (path === '/assets/edit') return id ? `/assets/${id}/edit` : '/assets';
  if (path === '/employees/detail') return id ? `/employees/${id}` : '/employees';
  if (path === '/handover') return '/custody';
  if (path === '/handover/checkout') return id ? `/custody/checkout?assetId=${id}` : '/custody/checkout';
  if (path === '/handover/checkin') return id ? `/custody/checkin?assetId=${id}` : '/custody/checkin';
  if (path === '/handover/transfer-employee') return '/custody/transfer';
  if (path === '/handover/transfer-branch') return '/custody/transfer';
  if (path === '/handover/records') return '/custody/operations';
  if (path.startsWith('/handover/records/')) {
    return path.replace('/handover/records', '/custody/operations');
  }
  return path;
}

function HandoverRoute({ subPath }: { subPath: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const preselectedAssetId = new URLSearchParams(location.search).get('assetId') || undefined;

  return (
    <HandoverPage
      initialSubPath={subPath}
      preselectedAssetId={preselectedAssetId}
      onNavigate={createNavigateAdapter(navigate)}
    />
  );
}

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useApp();
  const { isAuthenticated, currentUser, canAccessPath } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const onNavigate = createNavigateAdapter(navigate);
  useDomTranslations(language);

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (currentUser?.forcePasswordChange && !location.pathname.startsWith('/profile')) {
    return <Navigate to="/profile?changePassword=1" replace />;
  }

  const canOpenCurrentPath = canAccessPath(location.pathname);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased selection:bg-slate-900 selection:text-white">
      <Header
        onNavigate={onNavigate}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      <div className="flex-1 flex w-full max-w-[1920px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-6 gap-6">
        <Sidebar
          currentPath={location.pathname}
          mobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0">
          {!canOpenCurrentPath ? (
            <NoPermissionPage />
          ) : (
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage onNavigate={onNavigate} />} />

            <Route path="/assets" element={<AssetsListPage onNavigate={onNavigate} />} />
            <Route path="/assets/create" element={<AssetFormPage onNavigate={onNavigate} />} />
            <Route path="/assets/new" element={<Navigate to="/assets/create" replace />} />
            <Route path="/assets/:assetId" element={<AssetDetailRoute />} />
            <Route path="/assets/:assetId/edit" element={<AssetEditRoute />} />

            <Route path="/employees" element={<EmployeesListPage onNavigate={onNavigate} />} />
            <Route path="/employees/:employeeId" element={<EmployeeDetailRoute />} />

            <Route path="/profile" element={<ProfilePage />} />

            <Route path="/custody" element={<HandoverDashboardPage onNavigate={onNavigate} />} />
            <Route path="/custody/checkout" element={<HandoverRoute subPath="/handover/checkout" />} />
            <Route path="/custody/checkin" element={<HandoverRoute subPath="/handover/checkin" />} />
            <Route path="/custody/transfer" element={<HandoverRoute subPath="/handover/transfer" />} />
            <Route path="/custody/transfers/employees" element={<Navigate to="/custody/transfer" replace />} />
            <Route path="/custody/transfers/branches" element={<Navigate to="/custody/transfer" replace />} />
            <Route path="/custody/operations" element={<HandoverRecordsPage onNavigate={onNavigate} />} />
            <Route path="/custody/operations/active" element={<HandoverRecordsPage initialStatus="active" onNavigate={onNavigate} />} />
            <Route path="/custody/operations/pending" element={<HandoverRecordsPage initialStatus="pending_approval" onNavigate={onNavigate} />} />
            <Route path="/custody/operations/completed" element={<HandoverRecordsPage initialStatus="completed" onNavigate={onNavigate} />} />
            <Route path="/custody/operations/cancelled" element={<HandoverRecordsPage initialStatus="cancelled" onNavigate={onNavigate} />} />
            <Route path="/custody/operations/missing" element={<HandoverRecordsPage focusMissingOnly onNavigate={onNavigate} />} />
            <Route path="/custody/operations/checkout" element={<HandoverRecordsPage initialType="checkout" onNavigate={onNavigate} />} />
            <Route path="/custody/operations/checkin" element={<HandoverRecordsPage initialType="checkin" onNavigate={onNavigate} />} />
            <Route path="/custody/operations/transfer" element={<HandoverRecordsPage initialType="transfer" onNavigate={onNavigate} />} />
            <Route path="/custody/operations/:operationId" element={<CustodyOperationRoute />} />
            <Route path="/custody/receipts" element={<HandoverRecordsPage onNavigate={onNavigate} />} />

            <Route path="/maintenance" element={<MaintenancePage onNavigate={onNavigate} />} />
            <Route path="/warranties" element={<WarrantiesPage onNavigate={onNavigate} />} />
            <Route path="/licenses" element={<LicensesPage onNavigate={onNavigate} />} />
            <Route path="/accessories" element={<AccessoriesPage onNavigate={onNavigate} />} />
            <Route path="/reports" element={<ReportsPage onNavigate={onNavigate} />} />
            <Route path="/settings" element={<SettingsPage onNavigate={onNavigate} />} />
            <Route path="/settings/users" element={<UsersPage onNavigate={onNavigate} />} />
            <Route path="/settings/users/create" element={<UserFormPage />} />
            <Route path="/settings/users/:userId" element={<UserDetailRoute />} />
            <Route path="/settings/users/:userId/edit" element={<UserEditRoute />} />
            <Route path="/settings/roles" element={<SettingsPage initialTab="roles" onNavigate={onNavigate} />} />
            <Route path="/settings/audit" element={<AuditLogPage />} />

            <Route path="/handover" element={<Navigate to="/custody" replace />} />
            <Route path="/handover/checkout" element={<Navigate to={`/custody/checkout${location.search}`} replace />} />
            <Route path="/handover/checkin" element={<Navigate to={`/custody/checkin${location.search}`} replace />} />
            <Route path="/handover/transfer-employee" element={<Navigate to="/custody/transfer" replace />} />
            <Route path="/handover/transfer-branch" element={<Navigate to="/custody/transfer" replace />} />
            <Route path="/handover/records/active" element={<Navigate to="/custody/operations/active" replace />} />
            <Route path="/handover/records/pending" element={<Navigate to="/custody/operations/pending" replace />} />
            <Route path="/handover/records/completed" element={<Navigate to="/custody/operations/completed" replace />} />
            <Route path="/handover/records/cancelled" element={<Navigate to="/custody/operations/cancelled" replace />} />
            <Route path="/handover/records/missing" element={<Navigate to="/custody/operations/missing" replace />} />
            <Route path="/handover/records/checkout" element={<Navigate to="/custody/operations/checkout" replace />} />
            <Route path="/handover/records/checkin" element={<Navigate to="/custody/operations/checkin" replace />} />
            <Route path="/handover/records/transfer" element={<Navigate to="/custody/operations/transfer" replace />} />
            <Route path="/handover/records/*" element={<Navigate to="/custody/operations" replace />} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          )}
        </main>
      </div>
    </div>
  );
}

function NoPermissionPage() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-3">
      <h1 className="text-xl font-extrabold text-slate-900">لا تملك صلاحية الوصول</h1>
      <p className="text-xs text-slate-500">هذه الصفحة أو العملية تتطلب صلاحية غير مضافة إلى دورك الحالي.</p>
    </div>
  );
}

function RootRoutes() {
  const { isAuthenticated } = useAuth();
  const { language } = useApp();
  useDomTranslations(language);
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/*" element={<AppLayout />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <BrowserRouter>
          <RootRoutes />
        </BrowserRouter>
      </AuthProvider>
    </AppProvider>
  );
}
