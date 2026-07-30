import {
  Asset,
  AssetCustodyStatus,
  AssetHolderType,
  AssetStatus,
  Branch,
  Department,
  Employee,
} from '../types';

export const getAssetCustodyStatus = (asset: Asset): AssetCustodyStatus => {
  if (asset.custodyStatus) return asset.custodyStatus;
  if (asset.assignedEmployeeId) return 'employee';
  if (asset.status === 'in_use') return 'employee';
  return 'available_inventory';
};

export const getAssetHolderType = (asset: Asset): AssetHolderType => {
  if (asset.currentHolderType) return asset.currentHolderType;
  if (asset.assignedEmployeeId) return 'employee';
  return 'inventory';
};

export const isOperationallyAssignable = (status: AssetStatus) =>
  status === 'available' || status === 'in_use';

export const isAssetAssignable = (asset: Asset) =>
  asset.status === 'available' &&
  getAssetCustodyStatus(asset) === 'available_inventory' &&
  getAssetHolderType(asset) === 'inventory' &&
  !asset.assignedEmployeeId;

export const getOperationalStatusLabel = (asset: Asset) => {
  if (asset.status === 'maintenance') return 'تحت الصيانة';
  if (asset.status === 'retired') return 'مستبعد';
  if (asset.status === 'lost') return 'مفقود';
  if (asset.status === 'reserved') return 'محجوز';
  if (asset.condition === 'damaged' || asset.condition === 'poor') return 'تالف';
  if (asset.condition === 'fair') return 'يحتاج صيانة';
  return 'سليم';
};

export const getOperationalStatusClass = (asset: Asset) => {
  if (asset.status === 'maintenance') return 'bg-amber-50 text-amber-700 border-amber-200/80';
  if (asset.status === 'retired') return 'bg-slate-100 text-slate-600 border-slate-200';
  if (asset.status === 'lost' || asset.condition === 'damaged' || asset.condition === 'poor') {
    return 'bg-rose-50 text-rose-700 border-rose-200/80';
  }
  if (asset.condition === 'fair') return 'bg-orange-50 text-orange-700 border-orange-200/80';
  return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
};

export const custodyStatusLabels: Record<AssetCustodyStatus, string> = {
  available_inventory: 'متوفر في المخزون',
  employee: 'بعهدة موظف',
  branch: 'بعهدة فرع',
  site: 'بعهدة موقع',
  department: 'بعهدة قسم',
  shared: 'عهدة مشتركة',
  sub_store: 'في مخزن فرعي',
  in_transfer: 'قيد النقل',
  pending_checkin: 'بانتظار الاستلام',
};

export const holderTypeLabels: Record<AssetHolderType, string> = {
  inventory: 'مخزون',
  employee: 'موظف',
  branch: 'فرع',
  site: 'موقع',
  department: 'قسم أو إدارة',
  shared: 'عهدة مشتركة',
  sub_store: 'مخزن فرعي',
};

export const getCustodyStatusClass = (status: AssetCustodyStatus) => {
  if (status === 'available_inventory') return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
  if (status === 'in_transfer' || status === 'pending_checkin') return 'bg-amber-50 text-amber-700 border-amber-200/80';
  if (status === 'employee') return 'bg-blue-50 text-blue-700 border-blue-200/80';
  return 'bg-indigo-50 text-indigo-700 border-indigo-200/80';
};

export const getCurrentHolderName = (
  asset: Asset,
  employees: Employee[],
  branches: Branch[],
  departments: Department[],
  language: 'ar' | 'en'
) => {
  const holderType = getAssetHolderType(asset);
  if (holderType === 'employee') {
    const employee = employees.find((item) => item.id === (asset.currentHolderId || asset.assignedEmployeeId));
    return employee ? (language === 'ar' ? employee.nameAr : employee.nameEn) : asset.currentHolderName || '-';
  }
  if (holderType === 'branch' || holderType === 'sub_store') {
    const branch = branches.find((item) => item.id === (asset.currentHolderId || asset.branchId));
    return asset.currentHolderName || (branch ? (language === 'ar' ? branch.nameAr : branch.nameEn) : '-');
  }
  if (holderType === 'department') {
    const department = departments.find((item) => item.id === (asset.currentHolderId || asset.departmentId));
    return asset.currentHolderName || (department ? (language === 'ar' ? department.nameAr : department.nameEn) : '-');
  }
  if (holderType === 'site' || holderType === 'shared') return asset.currentHolderName || asset.location || '-';
  return 'المخزون الرئيسي';
};
