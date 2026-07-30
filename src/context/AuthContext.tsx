import React, { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppUser,
  AuditLogEntry,
  AuthSession,
  DataAccessScope,
  Language,
  PermissionKey,
  SystemRole,
  UserAccountStatus,
  UserRole,
} from '../types';

const USERS_KEY = 'asool_auth_users';
const ROLES_KEY = 'asool_auth_roles';
const SESSIONS_KEY = 'asool_auth_sessions';
const AUDIT_KEY = 'asool_auth_audit';
const SESSION_ID_KEY = 'asool_auth_session_id';
const PERSISTENT_SESSION_ID_KEY = 'asool_auth_persistent_session_id';
const SESSION_TIMEOUT_MS = 60 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;
const RECOVERY_DONE_KEY = 'asool_auth_admin_recovery_done';
const RECOVERY_EMAIL = 'dm.almubarak@gmail.com';
const RECOVERY_PASSWORD_SALT = 'codex-admin-recovery-2026-07-23';
const RECOVERY_PASSWORD_HASH = 'c9fb8b43ae8a7a050995014189b7d0d53a199d9ea35745ac124d24444da534d8';

const allPermissions: PermissionKey[] = [
  'dashboard.view',
  'assets.view',
  'assets.create',
  'assets.edit',
  'assets.status',
  'assets.retire',
  'assets.print_qr',
  'assets.export',
  'employees.view',
  'employees.create',
  'employees.edit',
  'custody.view',
  'custody.checkout',
  'custody.approve_checkout',
  'custody.checkin',
  'custody.approve_checkin',
  'custody.transfer',
  'custody.cancel',
  'custody.print',
  'custody.sign',
  'maintenance.view',
  'maintenance.create',
  'maintenance.assign',
  'maintenance.close',
  'maintenance.cost',
  'warranties.view',
  'licenses.view',
  'accessories.view',
  'reports.view',
  'reports.export',
  'settings.manage',
  'audit.view',
  'users.view',
  'users.create',
  'users.edit',
  'users.disable',
  'users.reset_password',
  'roles.manage',
];

export const permissionLabels: Record<PermissionKey, string> = {
  'dashboard.view': 'عرض لوحة التحكم',
  'assets.view': 'عرض الأصول',
  'assets.create': 'إنشاء أصل',
  'assets.edit': 'تعديل أصل',
  'assets.status': 'تغيير حالة أصل',
  'assets.retire': 'استبعاد أصل',
  'assets.print_qr': 'طباعة QR',
  'assets.export': 'تصدير الأصول',
  'employees.view': 'عرض الموظفين',
  'employees.create': 'إنشاء موظف',
  'employees.edit': 'تعديل موظف',
  'custody.view': 'عرض عمليات العهد',
  'custody.checkout': 'إنشاء تسليم',
  'custody.approve_checkout': 'اعتماد التسليم',
  'custody.checkin': 'إنشاء استلام',
  'custody.approve_checkin': 'اعتماد الاستلام',
  'custody.transfer': 'إنشاء نقل',
  'custody.cancel': 'إلغاء عملية',
  'custody.print': 'طباعة المحاضر',
  'custody.sign': 'توقيع المحاضر',
  'maintenance.view': 'عرض الصيانة',
  'maintenance.create': 'إنشاء طلب صيانة',
  'maintenance.assign': 'تعيين فني',
  'maintenance.close': 'إغلاق الصيانة',
  'maintenance.cost': 'تعديل التكلفة',
  'warranties.view': 'عرض الضمانات',
  'licenses.view': 'عرض التراخيص',
  'accessories.view': 'عرض الملحقات',
  'reports.view': 'عرض التقارير',
  'reports.export': 'تصدير التقارير',
  'settings.manage': 'إدارة الإعدادات العامة',
  'audit.view': 'عرض سجل التدقيق',
  'users.view': 'عرض المستخدمين',
  'users.create': 'إنشاء مستخدم',
  'users.edit': 'تعديل مستخدم',
  'users.disable': 'تعطيل مستخدم',
  'users.reset_password': 'إعادة تعيين كلمة المرور',
  'roles.manage': 'إدارة الأدوار والصلاحيات',
};

const defaultRoles = (): SystemRole[] => {
  const now = new Date().toISOString();
  const role = (
    id: UserRole,
    nameAr: string,
    nameEn: string,
    permissions: PermissionKey[]
  ): SystemRole => ({
    id,
    nameAr,
    nameEn,
    permissions,
    editable: true,
    createdAt: now,
    updatedAt: now,
  });

  return [
    role('admin', 'مدير النظام', 'System Administrator', allPermissions),
    role('manager', 'مدير تقنية المعلومات', 'IT Manager', allPermissions.filter((item) => item !== 'roles.manage')),
    role('technician', 'فني صيانة', 'Maintenance Technician', [
      'dashboard.view',
      'assets.view',
      'custody.view',
      'custody.checkout',
      'custody.checkin',
      'custody.transfer',
      'custody.print',
      'custody.sign',
      'maintenance.view',
      'maintenance.create',
      'maintenance.assign',
      'maintenance.close',
      'warranties.view',
      'accessories.view',
    ]),
    role('hr', 'الموارد البشرية', 'Human Resources', [
      'dashboard.view',
      'employees.view',
      'employees.create',
      'employees.edit',
      'custody.view',
      'reports.view',
    ]),
    role('auditor', 'مدقق', 'Auditor', [
      'dashboard.view',
      'assets.view',
      'employees.view',
      'custody.view',
      'maintenance.view',
      'warranties.view',
      'licenses.view',
      'accessories.view',
      'reports.view',
      'audit.view',
    ]),
    role('employee', 'مستخدم محدود', 'Limited User', ['dashboard.view', 'assets.view', 'custody.view']),
  ];
};

type NewUserPayload = {
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  preferredLanguage: Language;
  timezone: string;
  employeeId?: string;
  companyName?: string;
  branchId?: string;
  departmentId?: string;
  roleId: UserRole | string;
  status: UserAccountStatus;
  temporaryPassword: string;
  forcePasswordChange: boolean;
  accountExpiresAt?: string;
  allowedBranchIds: string[];
  dataScope: DataAccessScope;
};

interface AuthContextType {
  users: AppUser[];
  roles: SystemRole[];
  auditLogs: AuditLogEntry[];
  currentUser?: AppUser;
  currentRole?: SystemRole;
  currentSession?: AuthSession;
  isAuthenticated: boolean;
  needsInitialSetup: boolean;
  login: (identifier: string, password: string, remember?: boolean) => Promise<{ ok: boolean; message?: string; mustChangePassword?: boolean }>;
  logout: () => void;
  createInitialAdmin: (payload: NewUserPayload) => Promise<{ ok: boolean; message?: string }>;
  createUser: (payload: NewUserPayload) => Promise<{ ok: boolean; message?: string; temporaryPassword?: string }>;
  updateUser: (id: string, updates: Partial<Omit<AppUser, 'passwordHash' | 'passwordSalt'>>) => { ok: boolean; message?: string };
  setUserStatus: (id: string, status: UserAccountStatus) => { ok: boolean; message?: string };
  resetUserPassword: (id: string, temporaryPassword: string, forceChange: boolean) => Promise<{ ok: boolean; message?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ ok: boolean; message?: string }>;
  endUserSessions: (id: string) => void;
  unlockUser: (id: string) => void;
  hasPermission: (permission: PermissionKey) => boolean;
  canAccessPath: (path: string) => boolean;
  generateStrongPassword: () => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const randomId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const bytesToHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');

const makeSalt = () => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

const hashPassword = async (password: string, salt = makeSalt()) => {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations: 120000,
      hash: 'SHA-256',
    },
    key,
    256
  );
  return { salt, hash: bytesToHex(bits) };
};

const normalize = (value: string) => value.trim().toLowerCase();

const recoverLockedAdmin = (items: AppUser[]) => {
  if (typeof localStorage === 'undefined' || localStorage.getItem(RECOVERY_DONE_KEY) === '1') return items;

  let changed = false;
  const recovered = items.map<AppUser>((user) => {
    const matchesRecoveryUser = normalize(user.email) === RECOVERY_EMAIL || normalize(user.username) === RECOVERY_EMAIL;
    if (!matchesRecoveryUser) return user;

    changed = true;
    return {
      ...user,
      passwordHash: RECOVERY_PASSWORD_HASH,
      passwordSalt: RECOVERY_PASSWORD_SALT,
      status: 'active',
      failedLoginAttempts: 0,
      lockedUntil: undefined,
      forcePasswordChange: false,
      updatedAt: new Date().toISOString(),
    };
  });

  if (changed) {
    localStorage.setItem(USERS_KEY, JSON.stringify(recovered));
    localStorage.removeItem(SESSIONS_KEY);
    sessionStorage.removeItem(SESSION_ID_KEY);
    localStorage.setItem(RECOVERY_DONE_KEY, '1');
  }

  return recovered;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<AppUser[]>(() => recoverLockedAdmin(readJson<AppUser[]>(USERS_KEY, [])));
  const [roles, setRoles] = useState<SystemRole[]>(() => readJson<SystemRole[]>(ROLES_KEY, defaultRoles()));
  const [sessions, setSessions] = useState<AuthSession[]>(() => readJson<AuthSession[]>(SESSIONS_KEY, []));
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => readJson<AuditLogEntry[]>(AUDIT_KEY, []));
  const [sessionId, setSessionId] = useState(() => sessionStorage.getItem(SESSION_ID_KEY) || '');

  useEffect(() => localStorage.setItem(USERS_KEY, JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem(ROLES_KEY, JSON.stringify(roles)), [roles]);
  useEffect(() => localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions)), [sessions]);
  useEffect(() => localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLogs)), [auditLogs]);

  const currentSession = sessions.find((item) => item.id === sessionId);
  const currentUser = users.find((item) => item.id === currentSession?.userId);
  const currentRole = roles.find((item) => item.id === currentUser?.roleId);
  const now = Date.now();
  const isAuthenticated =
    Boolean(currentUser && currentSession) &&
    new Date(currentSession?.expiresAt || 0).getTime() > now &&
    currentUser?.status === 'active' &&
    (!currentUser?.accountExpiresAt || new Date(currentUser.accountExpiresAt).getTime() > now);

  useEffect(() => {
    if (!sessionId || !currentSession) return;
    if (!isAuthenticated) {
      sessionStorage.removeItem(SESSION_ID_KEY);
      localStorage.removeItem(PERSISTENT_SESSION_ID_KEY);
      setSessionId('');
    }
  }, [currentSession, isAuthenticated, sessionId]);

  const writeAudit = (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'actorName' | 'actorUserId'> & { actorName?: string; actorUserId?: string }) => {
    const log: AuditLogEntry = {
      id: randomId('audit'),
      actorUserId: entry.actorUserId || currentUser?.id,
      actorName: entry.actorName || currentUser?.fullName || 'النظام',
      action: entry.action,
      targetUserId: entry.targetUserId,
      targetName: entry.targetName,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      details: entry.details,
    };
    setAuditLogs((prev) => [log, ...prev].slice(0, 1000));
  };

  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    const bytes = new Uint8Array(14);
    crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((byte) => chars[byte % chars.length])
      .join('');
  };

  const validateUnique = (payload: Pick<NewUserPayload, 'username' | 'email'>, excludeId?: string) => {
    const username = normalize(payload.username);
    const email = normalize(payload.email);
    if (users.some((user) => user.id !== excludeId && normalize(user.username) === username)) {
      return 'اسم المستخدم مستخدم مسبقاً.';
    }
    if (users.some((user) => user.id !== excludeId && normalize(user.email) === email)) {
      return 'البريد الإلكتروني مستخدم مسبقاً.';
    }
    return '';
  };

  const buildUser = async (payload: NewUserPayload, actorName: string): Promise<AppUser> => {
    const password = await hashPassword(payload.temporaryPassword);
    const nowIso = new Date().toISOString();
    return {
      id: randomId('usr'),
      fullName: payload.fullName.trim(),
      username: payload.username.trim(),
      email: payload.email.trim(),
      phone: payload.phone?.trim(),
      preferredLanguage: payload.preferredLanguage,
      timezone: payload.timezone,
      employeeId: payload.employeeId,
      companyName: payload.companyName,
      branchId: payload.branchId,
      departmentId: payload.departmentId,
      roleId: payload.roleId,
      status: payload.status,
      passwordHash: password.hash,
      passwordSalt: password.salt,
      forcePasswordChange: payload.forcePasswordChange,
      accountExpiresAt: payload.accountExpiresAt,
      allowedBranchIds: payload.allowedBranchIds,
      dataScope: payload.dataScope,
      failedLoginAttempts: 0,
      createdAt: nowIso,
      createdByName: actorName,
      updatedAt: nowIso,
    };
  };

  const createInitialAdmin = async (payload: NewUserPayload) => {
    if (users.length > 0) return { ok: false, message: 'تم إعداد أول مدير مسبقاً.' };
    const user = await buildUser({ ...payload, roleId: 'admin', status: 'active' }, 'الإعداد الأولي');
    setUsers([user]);
    writeAudit({
      actorName: 'الإعداد الأولي',
      action: 'إنشاء أول مدير نظام',
      targetUserId: user.id,
      targetName: user.fullName,
    });
    return { ok: true };
  };

  const createUser = async (payload: NewUserPayload) => {
    if (!hasPermission('users.create')) return { ok: false, message: 'لا تملك صلاحية إنشاء مستخدم.' };
    const uniqueError = validateUnique(payload);
    if (uniqueError) return { ok: false, message: uniqueError };
    const user = await buildUser(payload, currentUser?.fullName || 'النظام');
    setUsers((prev) => [user, ...prev]);
    writeAudit({ action: 'إنشاء مستخدم', targetUserId: user.id, targetName: user.fullName });
    return { ok: true, temporaryPassword: payload.temporaryPassword };
  };

  const login = async (identifier: string, password: string, remember = false) => {
    void remember;
    const safeError = 'بيانات الدخول غير صحيحة.';
    const user = users.find(
      (item) => normalize(item.username) === normalize(identifier) || normalize(item.email) === normalize(identifier)
    );
    if (!user) {
      writeAudit({ actorName: 'محاولة دخول', action: 'تسجيل دخول فاشل', details: 'معرف غير مطابق' });
      return { ok: false, message: safeError };
    }
    if (user.status === 'inactive') return { ok: false, message: 'الحساب معطل.' };
    if (user.status === 'pending_activation') return { ok: false, message: 'الحساب غير مفعل.' };
    if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
      return { ok: false, message: 'حدثت محاولات دخول كثيرة. يرجى المحاولة لاحقاً.' };
    }
    if (user.accountExpiresAt && new Date(user.accountExpiresAt).getTime() <= Date.now()) {
      return { ok: false, message: 'انتهت صلاحية الحساب.' };
    }

    const passwordResult = await hashPassword(password, user.passwordSalt);
    if (passwordResult.hash !== user.passwordHash) {
      setUsers((prev) =>
        prev.map((item) => {
          if (item.id !== user.id) return item;
          const attempts = item.failedLoginAttempts + 1;
          return {
            ...item,
            failedLoginAttempts: attempts,
            lockedUntil: attempts >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_MS).toISOString() : item.lockedUntil,
            status: attempts >= MAX_FAILED_ATTEMPTS ? 'locked' : item.status,
          };
        })
      );
      writeAudit({ actorName: user.fullName, actorUserId: user.id, action: 'تسجيل دخول فاشل', targetUserId: user.id, targetName: user.fullName });
      return { ok: false, message: attemptsMessage(user.failedLoginAttempts + 1) || safeError };
    }

    const newSession: AuthSession = {
      id: randomId('sess'),
      userId: user.id,
      createdAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + SESSION_TIMEOUT_MS).toISOString(),
      userAgent: navigator.userAgent,
    };
    setSessions((prev) => [newSession, ...prev.filter((item) => item.userId !== user.id || new Date(item.expiresAt).getTime() > Date.now())]);
    sessionStorage.setItem(SESSION_ID_KEY, newSession.id);
    localStorage.removeItem(PERSISTENT_SESSION_ID_KEY);
    setSessionId(newSession.id);
    setUsers((prev) =>
      prev.map((item) =>
        item.id === user.id
          ? { ...item, status: 'active', failedLoginAttempts: 0, lockedUntil: undefined, lastLoginAt: newSession.createdAt, updatedAt: newSession.createdAt }
          : item
      )
    );
    writeAudit({ actorName: user.fullName, actorUserId: user.id, action: 'تسجيل دخول ناجح', targetUserId: user.id, targetName: user.fullName });
    return { ok: true, mustChangePassword: user.forcePasswordChange };
  };

  const logout = () => {
    if (sessionId) {
      setSessions((prev) => prev.filter((item) => item.id !== sessionId));
      sessionStorage.removeItem(SESSION_ID_KEY);
      localStorage.removeItem(PERSISTENT_SESSION_ID_KEY);
      writeAudit({ action: 'تسجيل الخروج', targetUserId: currentUser?.id, targetName: currentUser?.fullName });
    }
    setSessionId('');
  };

  const updateUser = (id: string, updates: Partial<Omit<AppUser, 'passwordHash' | 'passwordSalt'>>) => {
    if (!hasPermission('users.edit') && currentUser?.id !== id) return { ok: false, message: 'لا تملك صلاحية تعديل هذا المستخدم.' };
    const target = users.find((user) => user.id === id);
    if (!target) return { ok: false, message: 'المستخدم غير موجود.' };
    if (updates.username || updates.email) {
      const uniqueError = validateUnique(
        { username: updates.username || target.username, email: updates.email || target.email },
        id
      );
      if (uniqueError) return { ok: false, message: uniqueError };
    }
    setUsers((prev) =>
      prev.map((user) => (user.id === id ? { ...user, ...updates, updatedAt: new Date().toISOString() } : user))
    );
    writeAudit({ action: 'تعديل مستخدم', targetUserId: id, targetName: updates.fullName || target.fullName });
    return { ok: true };
  };

  const activeAdmins = () => users.filter((user) => user.roleId === 'admin' && user.status === 'active');

  const setUserStatus = (id: string, status: UserAccountStatus) => {
    if (!hasPermission('users.disable')) return { ok: false, message: 'لا تملك صلاحية تغيير حالة المستخدم.' };
    const target = users.find((user) => user.id === id);
    if (!target) return { ok: false, message: 'المستخدم غير موجود.' };
    if (target.id === currentUser?.id && status !== 'active') return { ok: false, message: 'لا يمكنك تعطيل حسابك الحالي.' };
    if (target.roleId === 'admin' && target.status === 'active' && status !== 'active' && activeAdmins().length <= 1) {
      return { ok: false, message: 'لا يمكن تعطيل آخر مدير نظام فعال.' };
    }
    setUsers((prev) => prev.map((user) => (user.id === id ? { ...user, status, updatedAt: new Date().toISOString() } : user)));
    if (status !== 'active') setSessions((prev) => prev.filter((session) => session.userId !== id));
    writeAudit({ action: status === 'active' ? 'تفعيل مستخدم' : 'تعطيل أو قفل مستخدم', targetUserId: id, targetName: target.fullName });
    return { ok: true };
  };

  const resetUserPassword = async (id: string, temporaryPassword: string, forceChange: boolean) => {
    if (!hasPermission('users.reset_password')) return { ok: false, message: 'لا تملك صلاحية إعادة تعيين كلمة المرور.' };
    const target = users.find((user) => user.id === id);
    if (!target) return { ok: false, message: 'المستخدم غير موجود.' };
    const password = await hashPassword(temporaryPassword);
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id
          ? { ...user, passwordHash: password.hash, passwordSalt: password.salt, forcePasswordChange: forceChange, updatedAt: new Date().toISOString() }
          : user
      )
    );
    setSessions((prev) => prev.filter((session) => session.userId !== id));
    writeAudit({ action: 'إعادة تعيين كلمة المرور', targetUserId: id, targetName: target.fullName });
    return { ok: true };
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!currentUser) return { ok: false, message: 'انتهت الجلسة، يرجى تسجيل الدخول مجدداً.' };
    const current = await hashPassword(currentPassword, currentUser.passwordSalt);
    if (current.hash !== currentUser.passwordHash) return { ok: false, message: 'كلمة المرور الحالية غير صحيحة.' };
    const next = await hashPassword(newPassword);
    setUsers((prev) =>
      prev.map((user) =>
        user.id === currentUser.id
          ? { ...user, passwordHash: next.hash, passwordSalt: next.salt, forcePasswordChange: false, updatedAt: new Date().toISOString() }
          : user
      )
    );
    setSessions((prev) => prev.filter((session) => session.userId !== currentUser.id || session.id === sessionId));
    writeAudit({ action: 'تغيير كلمة المرور', targetUserId: currentUser.id, targetName: currentUser.fullName });
    return { ok: true };
  };

  const endUserSessions = (id: string) => {
    setSessions((prev) => prev.filter((session) => session.userId !== id));
    const target = users.find((user) => user.id === id);
    writeAudit({ action: 'إنهاء جميع الجلسات', targetUserId: id, targetName: target?.fullName });
  };

  const unlockUser = (id: string) => {
    const target = users.find((user) => user.id === id);
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id ? { ...user, status: user.status === 'locked' ? 'active' : user.status, failedLoginAttempts: 0, lockedUntil: undefined } : user
      )
    );
    writeAudit({ action: 'إلغاء قفل الحساب', targetUserId: id, targetName: target?.fullName });
  };

  const hasPermission = (permission: PermissionKey) => {
    if (!currentUser || !currentRole || !isAuthenticated) return false;
    return currentRole.permissions.includes(permission);
  };

  const canAccessPath = (path: string) => {
    if (path === '/' || path.startsWith('/profile')) return true;
    const rules: Array<[string, PermissionKey]> = [
      ['/dashboard', 'dashboard.view'],
      ['/assets', 'assets.view'],
      ['/employees', 'employees.view'],
      ['/custody', 'custody.view'],
      ['/maintenance', 'maintenance.view'],
      ['/warranties', 'warranties.view'],
      ['/licenses', 'licenses.view'],
      ['/accessories', 'accessories.view'],
      ['/reports', 'reports.view'],
      ['/settings/users', 'users.view'],
      ['/settings/roles', 'roles.manage'],
      ['/settings/audit', 'audit.view'],
      ['/settings', 'settings.manage'],
    ];
    const matched = rules.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
    return matched ? hasPermission(matched[1]) : true;
  };

  const value = useMemo<AuthContextType>(
    () => ({
      users,
      roles,
      auditLogs,
      currentUser,
      currentRole,
      currentSession,
      isAuthenticated,
      needsInitialSetup: users.length === 0,
      login,
      logout,
      createInitialAdmin,
      createUser,
      updateUser,
      setUserStatus,
      resetUserPassword,
      changePassword,
      endUserSessions,
      unlockUser,
      hasPermission,
      canAccessPath,
      generateStrongPassword,
    }),
    [auditLogs, currentRole, currentSession, currentUser, isAuthenticated, roles, sessionId, sessions, users]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const attemptsMessage = (attempts: number) =>
  attempts >= MAX_FAILED_ATTEMPTS ? 'حدثت محاولات دخول كثيرة. تم قفل الحساب مؤقتاً.' : '';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
