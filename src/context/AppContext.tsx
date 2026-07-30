import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Asset,
  Employee,
  Branch,
  Department,
  Vendor,
  MaintenanceTicket,
  SoftwareLicense,
  Accessory,
  HandoverRecord,
  AssetHistoryTimeline,
  ActivityNotification,
  Language,
  UserRole,
  SavedFilter,
  AssetStatus,
  ConditionRating,
  AssetType,
  AssetHolderType,
} from '../types';
import { translations } from '../i18n/translations';
import { getAssetCustodyStatus } from '../utils/assetCustody';

interface AppContextType {
  // Config
  language: Language;
  setLanguage: (lang: Language) => void;
  dir: 'rtl' | 'ltr';
  t: typeof translations.ar;
  role: UserRole;
  setRole: (role: UserRole) => void;

  // Data
  assets: Asset[];
  employees: Employee[];
  branches: Branch[];
  departments: Department[];
  vendors: Vendor[];
  timelines: AssetHistoryTimeline[];
  handovers: HandoverRecord[];
  tickets: MaintenanceTicket[];
  licenses: SoftwareLicense[];
  accessories: Accessory[];
  notifications: ActivityNotification[];
  savedFilters: SavedFilter[];

  // CRUD Actions
  addAsset: (asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  deleteAsset: (id: string) => void;

  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  checkOutAsset: (params: {
    assetId: string;
    employeeId: string;
    notes?: string;
    includedAccessories?: string[];
    signatureDataUrl?: string;
    issuedByName: string;
  }) => HandoverRecord | undefined;

  checkInAsset: (params: {
    assetId: string;
    condition: ConditionRating;
    notes?: string;
    returnReason?: string;
    returnDestination?: HandoverRecord['returnDestination'];
    includedAccessories?: string[];
    accessoryReturnStatuses?: HandoverRecord['accessoryReturnStatuses'];
    signatureDataUrl?: string;
    receiverSignatureDataUrl?: string;
    receivedByName: string;
  }) => HandoverRecord | undefined;

  transferAssetBetweenEmployees: (params: {
    assetId: string;
    fromEmployeeId: string;
    toEmployeeId: string;
    notes?: string;
    signatureDataUrl?: string;
    issuedByName: string;
  }) => void;

  transferAssetBetweenBranches: (params: {
    assetId: string;
    toBranchId: string;
    toLocation: string;
    toEntityType?: Exclude<AssetHolderType, 'inventory' | 'employee'>;
    recipientName?: string;
    recipientResponsibleName?: string;
    includedAccessories?: string[];
    signatureDataUrl?: string;
    createHandover?: boolean;
    notes?: string;
    issuedByName: string;
  }) => HandoverRecord | undefined;

  createMaintenanceTicket: (ticket: Omit<MaintenanceTicket, 'id' | 'ticketNumber' | 'createdAt'>) => void;
  updateMaintenanceTicket: (id: string, updates: Partial<MaintenanceTicket>) => void;

  addSoftwareLicense: (lic: Omit<SoftwareLicense, 'id'>) => void;
  updateSoftwareLicense: (id: string, updates: Partial<SoftwareLicense>) => void;

  addAccessory: (acc: Omit<Accessory, 'id'>) => void;
  updateAccessoryQuantity: (id: string, deltaAvailable: number) => void;

  addBranch: (b: Omit<Branch, 'id'>) => void;
  updateBranch: (id: string, updates: Partial<Branch>) => void;
  deleteBranch: (id: string) => void;
  addDepartment: (d: Omit<Department, 'id'>) => void;
  updateDepartment: (id: string, updates: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;
  addVendor: (v: Omit<Vendor, 'id'>) => void;

  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  addSavedFilter: (filter: Omit<SavedFilter, 'id'>) => void;
  resetAllDataToDefaults: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'it_asset_mgmt_v2_data';
const initialAssets: Asset[] = [];
const initialEmployees: Employee[] = [];
const initialBranches: Branch[] = [];
const initialDepartments: Department[] = [];
const initialVendors: Vendor[] = [];
const initialTimelines: AssetHistoryTimeline[] = [];
const initialHandovers: HandoverRecord[] = [];
const initialTickets: MaintenanceTicket[] = [];
const initialLicenses: SoftwareLicense[] = [];
const initialAccessories: Accessory[] = [];
const initialNotifications: ActivityNotification[] = [];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('app_lang');
    return (saved as Language) || 'ar';
  });

  const [role, setRoleState] = useState<UserRole>('admin');

  // Load state from localStorage or start with empty production-safe datasets.
  const [assets, setAssets] = useState<Asset[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_assets`);
    return stored ? JSON.parse(stored) : initialAssets;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_employees`);
    return stored ? JSON.parse(stored) : initialEmployees;
  });

  const [branches, setBranches] = useState<Branch[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_branches`);
    return stored ? JSON.parse(stored) : initialBranches;
  });

  const [departments, setDepartments] = useState<Department[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_departments`);
    return stored ? JSON.parse(stored) : initialDepartments;
  });

  const [vendors, setVendors] = useState<Vendor[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_vendors`);
    return stored ? JSON.parse(stored) : initialVendors;
  });

  const [timelines, setTimelines] = useState<AssetHistoryTimeline[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_timelines`);
    return stored ? JSON.parse(stored) : initialTimelines;
  });

  const [handovers, setHandovers] = useState<HandoverRecord[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_handovers`);
    return stored ? JSON.parse(stored) : initialHandovers;
  });

  const [tickets, setTickets] = useState<MaintenanceTicket[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_tickets`);
    return stored ? JSON.parse(stored) : initialTickets;
  });

  const [licenses, setLicenses] = useState<SoftwareLicense[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_licenses`);
    return stored ? JSON.parse(stored) : initialLicenses;
  });

  const [accessories, setAccessories] = useState<Accessory[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_accessories`);
    return stored ? JSON.parse(stored) : initialAccessories;
  });

  const [notifications, setNotifications] = useState<ActivityNotification[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_notifications`);
    return stored ? JSON.parse(stored) : initialNotifications;
  });

  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>(() => {
    const stored = localStorage.getItem(`${LOCAL_STORAGE_KEY}_filters`);
    return stored ? JSON.parse(stored) : [];
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_assets`, JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_employees`, JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_branches`, JSON.stringify(branches));
  }, [branches]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_departments`, JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_vendors`, JSON.stringify(vendors));
  }, [vendors]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_timelines`, JSON.stringify(timelines));
  }, [timelines]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_handovers`, JSON.stringify(handovers));
  }, [handovers]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_tickets`, JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_licenses`, JSON.stringify(licenses));
  }, [licenses]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_accessories`, JSON.stringify(accessories));
  }, [accessories]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_notifications`, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_filters`, JSON.stringify(savedFilters));
  }, [savedFilters]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  const setRole = (r: UserRole) => {
    setRoleState(r);
  };

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const t = translations[language];
  const dir = language === 'ar' ? 'rtl' : 'ltr';

  // Actions
  const addAsset = (data: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = `ast-${Date.now()}`;
    const now = new Date().toISOString();
    const newAsset: Asset = {
      ...data,
      id,
      custodyStatus: data.assignedEmployeeId ? 'employee' : data.custodyStatus || 'available_inventory',
      currentHolderType: data.assignedEmployeeId ? 'employee' : data.currentHolderType || 'inventory',
      currentHolderId: data.assignedEmployeeId || data.currentHolderId,
      lastOperation: data.lastOperation || 'تسجيل أصل جديد',
      createdAt: now,
      updatedAt: now,
    };
    setAssets((prev) => [newAsset, ...prev]);

    // Timeline
    const tl: AssetHistoryTimeline = {
      id: `tl-${Date.now()}`,
      assetId: id,
      timestamp: new Date().toLocaleString(),
      eventType: 'purchase',
      titleAr: 'إنشاء وتسجيل أصل جديد',
      titleEn: 'New Asset Registered',
      descriptionAr: `تم تسجيل الأصل ${newAsset.assetTag} - ${newAsset.name} في النظام.`,
      descriptionEn: `Registered ${newAsset.assetTag} - ${newAsset.name} in system.`,
      performedBy: 'مستخدم النظام',
      cost: newAsset.purchasePrice,
    };
    setTimelines((prev) => [tl, ...prev]);
  };

  const updateAsset = (id: string, updates: Partial<Asset>) => {
    const now = new Date().toISOString();
    setAssets((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates, updatedAt: now } : item))
    );
  };

  const deleteAsset = (id: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  };

  const addEmployee = (data: Omit<Employee, 'id'>) => {
    const newEmp: Employee = { ...data, id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
    setEmployees((prev) => [newEmp, ...prev]);
  };

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, ...updates } : emp))
    );
  };

  const deleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    setAssets((prev) =>
      prev.map((asset) =>
        asset.assignedEmployeeId === id
          ? {
              ...asset,
              status: 'available',
              custodyStatus: 'available_inventory',
              currentHolderType: 'inventory',
              currentHolderId: undefined,
              currentHolderName: undefined,
              lastOperation: 'إرجاع تلقائي للمخزون بعد حذف الموظف',
              assignedEmployeeId: undefined,
              assignedDate: undefined,
            }
          : asset
      )
    );
    setLicenses((prev) =>
      prev.map((license) => ({
        ...license,
        assignedEmployeeIds: license.assignedEmployeeIds.filter((employeeId) => employeeId !== id),
      }))
    );
  };

  const checkOutAsset = ({
    assetId,
    employeeId,
    notes,
    includedAccessories,
    signatureDataUrl,
    issuedByName,
  }: {
    assetId: string;
    employeeId: string;
    notes?: string;
    includedAccessories?: string[];
    signatureDataUrl?: string;
    issuedByName: string;
  }) => {
    const emp = employees.find((e) => e.id === employeeId);
    const targetAsset = assets.find((a) => a.id === assetId);
    if (!targetAsset || !emp) return undefined;
    if (
      targetAsset.status !== 'available' ||
      getAssetCustodyStatus(targetAsset) !== 'available_inventory' ||
      targetAsset.assignedEmployeeId
    ) {
      return undefined;
    }

    const handoverNumber = `HND-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    // Update asset
    updateAsset(assetId, {
      status: 'in_use',
      custodyStatus: 'employee',
      currentHolderType: 'employee',
      currentHolderId: employeeId,
      currentHolderName: language === 'ar' ? emp.nameAr : emp.nameEn,
      lastOperation: `تسليم إلى موظف - ${handoverNumber}`,
      assignedEmployeeId: employeeId,
      assignedDate: new Date().toISOString().split('T')[0],
      branchId: emp.branchId,
      departmentId: emp.departmentId,
    });

    // Add Handover
    const handover: HandoverRecord = {
      id: `hnd-${Date.now()}`,
      handoverNumber,
      assetId,
      employeeId,
      type: 'checkout',
      date: new Date().toISOString().split('T')[0],
      conditionAtHandover: targetAsset.condition,
      notes,
      includedAccessories,
      signatureDataUrl,
      signedByName: language === 'ar' ? emp.nameAr : emp.nameEn,
      issuedByName,
      status: 'active',
    };
    setHandovers((prev) => [handover, ...prev]);

    // Add Timeline
    const tl: AssetHistoryTimeline = {
      id: `tl-${Date.now()}`,
      assetId,
      timestamp: new Date().toLocaleString(),
      eventType: 'checkout',
      titleAr: 'تسليم عهدة لموظف',
      titleEn: 'Checked out to Employee',
      descriptionAr: `تم تسليم الجهاز للموظف ${emp.nameAr} (${emp.employeeId}).`,
      descriptionEn: `Checked out to ${emp.nameEn} (${emp.employeeId}).`,
      performedBy: issuedByName,
      relatedEmployeeId: employeeId,
      signatureDataUrl,
    };
    setTimelines((prev) => [tl, ...prev]);

    return handover;
  };

  const checkInAsset = ({
    assetId,
    condition,
    notes,
    returnReason,
    returnDestination = 'inventory',
    includedAccessories,
    accessoryReturnStatuses,
    signatureDataUrl,
    receiverSignatureDataUrl,
    receivedByName,
  }: {
    assetId: string;
    condition: ConditionRating;
    notes?: string;
    returnReason?: string;
    returnDestination?: HandoverRecord['returnDestination'];
    includedAccessories?: string[];
    accessoryReturnStatuses?: HandoverRecord['accessoryReturnStatuses'];
    signatureDataUrl?: string;
    receiverSignatureDataUrl?: string;
    receivedByName: string;
  }) => {
    const targetAsset = assets.find((a) => a.id === assetId);
    if (!targetAsset) return undefined;

    const prevEmployeeId = targetAsset.assignedEmployeeId;
    const emp = employees.find((e) => e.id === prevEmployeeId);
    const previousHolderType = targetAsset.currentHolderType || (prevEmployeeId ? 'employee' : 'inventory');
    const previousHolderName =
      emp?.nameAr ||
      targetAsset.currentHolderName ||
      branches.find((branch) => branch.id === targetAsset.currentHolderId || branch.id === targetAsset.branchId)?.nameAr ||
      'الجهة الحالية';
    if (getAssetCustodyStatus(targetAsset) === 'available_inventory' || previousHolderType === 'inventory') {
      return undefined;
    }

    const activeHandover = handovers.find(
      (h) => h.assetId === assetId && h.status === 'active'
    );
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();
    const sequence = String(Math.floor(100000 + Math.random() * 900000));
    const handoverNumber = `RCV-${new Date().getFullYear()}-${sequence}`;
    const operationNumber = `HND-RCV-${new Date().getFullYear()}-${sequence}`;
    const nextStatus: AssetStatus =
      returnDestination === 'maintenance'
        ? 'maintenance'
        : returnDestination === 'retired'
          ? 'retired'
          : returnDestination === 'lost'
            ? 'lost'
            : 'available';

    updateAsset(assetId, {
      status: nextStatus,
      custodyStatus: returnDestination === 'transfer' ? 'pending_checkin' : 'available_inventory',
      currentHolderType: 'inventory',
      currentHolderId: undefined,
      currentHolderName: undefined,
      lastOperation: `استلام من ${previousHolderName} - ${handoverNumber}`,
      assignedEmployeeId: undefined,
      assignedDate: undefined,
      condition,
      location:
        returnDestination === 'maintenance'
          ? 'الصيانة'
          : returnDestination === 'retired'
            ? 'تالف / مستبعد'
            : returnDestination === 'lost'
              ? 'مفقود'
              : 'المخزون',
    });

    const checkinRecord: HandoverRecord = {
      id: `rcv-${Date.now()}`,
      handoverNumber,
      operationNumber,
      assetId,
      employeeId: prevEmployeeId || '',
      type: 'checkin',
      date: today,
      conditionAtHandover: condition,
      notes,
      includedAccessories: includedAccessories || activeHandover?.includedAccessories || [],
      accessoryReturnStatuses,
      signatureDataUrl,
      receiverSignatureDataUrl,
      signedByName: language === 'ar' ? previousHolderName : emp?.nameEn || previousHolderName,
      issuedByName: receivedByName,
      receivedByName,
      status: 'returned',
      fromEmployeeId: prevEmployeeId,
      fromBranchId: previousHolderType === 'branch' || previousHolderType === 'sub_store' ? targetAsset.currentHolderId || targetAsset.branchId : undefined,
      recipientType: previousHolderType,
      recipientId: targetAsset.currentHolderId,
      recipientName: previousHolderName,
      relatedHandoverId: activeHandover?.id,
      returnReason,
      returnDestination,
      completedAt: now,
    };

    // Mark previous active handover as returned
    setHandovers((prev) =>
      [checkinRecord, ...prev.map((h) =>
        h.assetId === assetId && h.status === 'active' ? { ...h, status: 'returned' } : h
      )]
    );

    // Timeline
    const tl: AssetHistoryTimeline = {
      id: `tl-${Date.now()}`,
      assetId,
      timestamp: new Date().toLocaleString(),
      eventType: 'checkin',
      titleAr: 'استلام عهدة من جهة حالية',
      titleEn: 'Checked in to Inventory',
      descriptionAr: `تم استلام الأصل من ${previousHolderName} بحالة ${condition}. الوجهة بعد الاستلام: ${returnDestination}. رقم المحضر: ${handoverNumber}. ${returnReason || ''} ${notes || ''}`,
      descriptionEn: `Returned from ${emp?.nameEn || previousHolderName} in ${condition} condition. Receipt: ${handoverNumber}. ${notes || ''}`,
      performedBy: receivedByName,
      relatedEmployeeId: prevEmployeeId,
      signatureDataUrl,
    };
    setTimelines((prev) => [tl, ...prev]);
    return checkinRecord;
  };

  const transferAssetBetweenEmployees = ({
    assetId,
    fromEmployeeId,
    toEmployeeId,
    notes,
    signatureDataUrl,
    issuedByName,
  }: {
    assetId: string;
    fromEmployeeId: string;
    toEmployeeId: string;
    notes?: string;
    signatureDataUrl?: string;
    issuedByName: string;
  }) => {
    const fromEmp = employees.find((e) => e.id === fromEmployeeId);
    const toEmp = employees.find((e) => e.id === toEmployeeId);
    if (!toEmp) return;

    updateAsset(assetId, {
      status: 'in_use',
      custodyStatus: 'employee',
      currentHolderType: 'employee',
      currentHolderId: toEmployeeId,
      currentHolderName: language === 'ar' ? toEmp.nameAr : toEmp.nameEn,
      lastOperation: `نقل إلى موظف - ${toEmp.employeeId}`,
      assignedEmployeeId: toEmployeeId,
      assignedDate: new Date().toISOString().split('T')[0],
      branchId: toEmp.branchId,
      departmentId: toEmp.departmentId,
    });

    const tl: AssetHistoryTimeline = {
      id: `tl-${Date.now()}`,
      assetId,
      timestamp: new Date().toLocaleString(),
      eventType: 'transfer_employee',
      titleAr: 'نقل عهدة بين موظفين',
      titleEn: 'Transferred between Employees',
      descriptionAr: `تم نقل الأصل من الموظف ${fromEmp?.nameAr || 'غير محدد'} إلى ${toEmp.nameAr}.`,
      descriptionEn: `Transferred from ${fromEmp?.nameEn || 'N/A'} to ${toEmp.nameEn}.`,
      performedBy: issuedByName,
      relatedEmployeeId: toEmployeeId,
      signatureDataUrl,
    };
    setTimelines((prev) => [tl, ...prev]);
  };

  const transferAssetBetweenBranches = ({
    assetId,
    toBranchId,
    toLocation,
    toEntityType = 'branch',
    recipientName,
    recipientResponsibleName,
    includedAccessories,
    signatureDataUrl,
    createHandover = true,
    notes,
    issuedByName,
  }: {
    assetId: string;
    toBranchId: string;
    toLocation: string;
    toEntityType?: Exclude<AssetHolderType, 'inventory' | 'employee'>;
    recipientName?: string;
    recipientResponsibleName?: string;
    includedAccessories?: string[];
    signatureDataUrl?: string;
    createHandover?: boolean;
    notes?: string;
    issuedByName: string;
  }) => {
    const targetAsset = assets.find((a) => a.id === assetId);
    const fromBranch = branches.find((b) => b.id === targetAsset?.branchId);
    const toBranch = branches.find((b) => b.id === toBranchId);
    if (!targetAsset || !toBranch) return undefined;
    if (targetAsset.status === 'maintenance' || targetAsset.status === 'retired' || targetAsset.status === 'lost') {
      return undefined;
    }

    const sequence = String(Math.floor(100000 + Math.random() * 900000));
    const handoverNumber = `HND-${new Date().getFullYear()}-${sequence}`;
    const operationNumber = `TRN-${new Date().getFullYear()}-${sequence}`;
    const holderName = recipientName || (toEntityType === 'branch' ? toBranch.nameAr : toLocation);

    updateAsset(assetId, {
      status: 'in_use',
      custodyStatus: toEntityType,
      currentHolderType: toEntityType,
      currentHolderId: toEntityType === 'branch' || toEntityType === 'sub_store' ? toBranchId : toLocation,
      currentHolderName: holderName,
      lastOperation: `تسليم إلى ${holderName} - ${handoverNumber}`,
      assignedEmployeeId: undefined,
      assignedDate: undefined,
      branchId: toBranchId,
      location: toLocation,
    });

    const handover: HandoverRecord | undefined = createHandover
      ? {
          id: `hnd-${Date.now()}`,
          handoverNumber,
          operationNumber,
          assetId,
          employeeId: '',
          type: 'transfer_branch',
          date: new Date().toISOString().split('T')[0],
          conditionAtHandover: targetAsset.condition,
          notes,
          includedAccessories,
          signatureDataUrl,
          signedByName: recipientResponsibleName || holderName,
          issuedByName,
          status: 'active',
          fromBranchId: fromBranch?.id,
          toBranchId,
          recipientType: toEntityType,
          recipientId: toEntityType === 'branch' || toEntityType === 'sub_store' ? toBranchId : toLocation,
          recipientName: holderName,
          recipientResponsibleName,
        }
      : undefined;

    if (handover) {
      setHandovers((prev) => [handover, ...prev]);
    }

    const tl: AssetHistoryTimeline = {
      id: `tl-${Date.now()}`,
      assetId,
      timestamp: new Date().toLocaleString(),
      eventType: 'transfer_branch',
      titleAr: 'تسليم أو نقل أصل إلى جهة',
      titleEn: 'Transferred between Branches',
      descriptionAr: `تم تسليم/نقل الأصل من ${fromBranch?.nameAr || 'المخزون'} إلى ${holderName} (${toLocation}). رقم المحضر: ${handoverNumber}. ${notes || ''}`,
      descriptionEn: `Transferred from ${fromBranch?.nameEn} to ${toBranch?.nameEn} (${toLocation}).`,
      performedBy: issuedByName,
      relatedBranchId: toBranchId,
      signatureDataUrl,
    };
    setTimelines((prev) => [tl, ...prev]);
    return handover;
  };

  const createMaintenanceTicket = (
    data: Omit<MaintenanceTicket, 'id' | 'ticketNumber' | 'createdAt'>
  ) => {
    const ticketNumber = `MNT-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const newTicket: MaintenanceTicket = {
      ...data,
      id: `mnt-${Date.now()}`,
      ticketNumber,
      createdAt: new Date().toISOString(),
    };

    setTickets((prev) => [newTicket, ...prev]);

    // Update asset status to maintenance
    updateAsset(data.assetId, { status: 'maintenance' });

    // Timeline
    const tl: AssetHistoryTimeline = {
      id: `tl-${Date.now()}`,
      assetId: data.assetId,
      timestamp: new Date().toLocaleString(),
      eventType: 'maintenance',
      titleAr: `فتح طلب صيانة (${ticketNumber})`,
      titleEn: `Maintenance Ticket Opened (${ticketNumber})`,
      descriptionAr: `العطل: ${data.faultType} - ${data.description}`,
      descriptionEn: `Fault: ${data.faultType} - ${data.description}`,
      performedBy: data.technicianName,
      cost: data.estimatedCost,
    };
    setTimelines((prev) => [tl, ...prev]);
  };

  const updateMaintenanceTicket = (id: string, updates: Partial<MaintenanceTicket>) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const updated = { ...t, ...updates };
          // If completed, update asset back to available or in_use
          if (updates.status === 'completed' && t.status !== 'completed') {
            const targetAsset = assets.find((a) => a.id === t.assetId);
            if (targetAsset) {
              const newStatus: AssetStatus = targetAsset.assignedEmployeeId ? 'in_use' : 'available';
              updateAsset(targetAsset.id, { status: newStatus });
            }
          }
          return updated;
        }
        return t;
      })
    );
  };

  const addSoftwareLicense = (lic: Omit<SoftwareLicense, 'id'>) => {
    const newLic: SoftwareLicense = { ...lic, id: `lic-${Date.now()}` };
    setLicenses((prev) => [newLic, ...prev]);
  };

  const updateSoftwareLicense = (id: string, updates: Partial<SoftwareLicense>) => {
    setLicenses((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...updates } : l))
    );
  };

  const addAccessory = (acc: Omit<Accessory, 'id'>) => {
    const newAcc: Accessory = { ...acc, id: `acc-${Date.now()}` };
    setAccessories((prev) => [newAcc, ...prev]);
  };

  const updateAccessoryQuantity = (id: string, deltaAvailable: number) => {
    setAccessories((prev) =>
      prev.map((acc) =>
        acc.id === id
          ? { ...acc, availableQuantity: Math.max(0, acc.availableQuantity + deltaAvailable) }
          : acc
      )
    );
  };

  const addBranch = (b: Omit<Branch, 'id'>) => {
    const newB: Branch = { ...b, id: `b-${Date.now()}` };
    setBranches((prev) => [...prev, newB]);
  };

  const updateBranch = (id: string, updates: Partial<Branch>) => {
    setBranches((prev) => prev.map((branch) => (branch.id === id ? { ...branch, ...updates } : branch)));
  };

  const deleteBranch = (id: string) => {
    setBranches((prev) => {
      const remainingBranches = prev.filter((branch) => branch.id !== id);
      const fallbackBranchId = remainingBranches[0]?.id || '';
      setEmployees((employeesPrev) =>
        employeesPrev.map((employee) =>
          employee.branchId === id ? { ...employee, branchId: fallbackBranchId } : employee
        )
      );
      setAssets((assetsPrev) =>
        assetsPrev.map((asset) => {
          if (asset.currentHolderType === 'branch' && asset.currentHolderId === id) {
            return {
              ...asset,
              status: 'available',
              custodyStatus: 'available_inventory',
              currentHolderType: 'inventory',
              currentHolderId: undefined,
              currentHolderName: undefined,
              assignedEmployeeId: undefined,
              assignedDate: undefined,
              branchId: fallbackBranchId,
              lastOperation: 'إرجاع للمخزون بعد حذف الفرع',
            };
          }
          return asset.branchId === id ? { ...asset, branchId: fallbackBranchId } : asset;
        })
      );
      return remainingBranches;
    });
  };

  const addDepartment = (d: Omit<Department, 'id'>) => {
    const newD: Department = { ...d, id: `d-${Date.now()}` };
    setDepartments((prev) => [...prev, newD]);
  };

  const updateDepartment = (id: string, updates: Partial<Department>) => {
    setDepartments((prev) =>
      prev.map((department) => (department.id === id ? { ...department, ...updates } : department))
    );
  };

  const deleteDepartment = (id: string) => {
    setDepartments((prev) => {
      const remainingDepartments = prev.filter((department) => department.id !== id);
      const fallbackDepartmentId = remainingDepartments[0]?.id || '';
      setEmployees((employeesPrev) =>
        employeesPrev.map((employee) =>
          employee.departmentId === id ? { ...employee, departmentId: fallbackDepartmentId } : employee
        )
      );
      setAssets((assetsPrev) =>
        assetsPrev.map((asset) => {
          if (asset.currentHolderType === 'department' && asset.currentHolderId === id) {
            return {
              ...asset,
              status: 'available',
              custodyStatus: 'available_inventory',
              currentHolderType: 'inventory',
              currentHolderId: undefined,
              currentHolderName: undefined,
              assignedEmployeeId: undefined,
              assignedDate: undefined,
              departmentId: fallbackDepartmentId,
              lastOperation: 'إرجاع للمخزون بعد حذف القسم',
            };
          }
          return asset.departmentId === id ? { ...asset, departmentId: fallbackDepartmentId } : asset;
        })
      );
      return remainingDepartments;
    });
  };

  const addVendor = (v: Omit<Vendor, 'id'>) => {
    const newV: Vendor = { ...v, id: `v-${Date.now()}` };
    setVendors((prev) => [...prev, newV]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const addSavedFilter = (filter: Omit<SavedFilter, 'id'>) => {
    const newF: SavedFilter = { ...filter, id: `f-${Date.now()}` };
    setSavedFilters((prev) => [...prev, newF]);
  };

  const resetAllDataToDefaults = () => {
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_assets`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_employees`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_branches`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_departments`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_vendors`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_timelines`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_handovers`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_tickets`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_licenses`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_accessories`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_notifications`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_filters`);

    setAssets(initialAssets);
    setEmployees(initialEmployees);
    setBranches(initialBranches);
    setDepartments(initialDepartments);
    setVendors(initialVendors);
    setTimelines(initialTimelines);
    setHandovers(initialHandovers);
    setTickets(initialTickets);
    setLicenses(initialLicenses);
    setAccessories(initialAccessories);
    setNotifications(initialNotifications);
    setSavedFilters([]);
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        dir,
        t,
        role,
        setRole,
        assets,
        employees,
        branches,
        departments,
        vendors,
        timelines,
        handovers,
        tickets,
        licenses,
        accessories,
        notifications,
        savedFilters,
        addAsset,
        updateAsset,
        deleteAsset,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        checkOutAsset,
        checkInAsset,
        transferAssetBetweenEmployees,
        transferAssetBetweenBranches,
        createMaintenanceTicket,
        updateMaintenanceTicket,
        addSoftwareLicense,
        updateSoftwareLicense,
        addAccessory,
        updateAccessoryQuantity,
        addBranch,
        updateBranch,
        deleteBranch,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        addVendor,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addSavedFilter,
        resetAllDataToDefaults,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
