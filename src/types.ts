export type Language = 'ar' | 'en';

export type UserRole = 'admin' | 'manager' | 'technician' | 'hr' | 'auditor' | 'employee';

export type UserAccountStatus = 'active' | 'inactive' | 'pending_activation' | 'locked';

export type PermissionKey =
  | 'dashboard.view'
  | 'assets.view'
  | 'assets.create'
  | 'assets.edit'
  | 'assets.status'
  | 'assets.retire'
  | 'assets.print_qr'
  | 'assets.export'
  | 'employees.view'
  | 'employees.create'
  | 'employees.edit'
  | 'custody.view'
  | 'custody.checkout'
  | 'custody.approve_checkout'
  | 'custody.checkin'
  | 'custody.approve_checkin'
  | 'custody.transfer'
  | 'custody.cancel'
  | 'custody.print'
  | 'custody.sign'
  | 'maintenance.view'
  | 'maintenance.create'
  | 'maintenance.assign'
  | 'maintenance.close'
  | 'maintenance.cost'
  | 'warranties.view'
  | 'licenses.view'
  | 'accessories.view'
  | 'reports.view'
  | 'reports.export'
  | 'settings.manage'
  | 'audit.view'
  | 'users.view'
  | 'users.create'
  | 'users.edit'
  | 'users.disable'
  | 'users.reset_password'
  | 'roles.manage';

export type DataAccessScope =
  | 'all_companies'
  | 'company'
  | 'all_company_branches'
  | 'specific_branches'
  | 'own_branch'
  | 'own_department'
  | 'own_assets';

export interface SystemRole {
  id: UserRole | string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  permissions: PermissionKey[];
  editable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppUser {
  id: string;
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
  passwordHash: string;
  passwordSalt: string;
  forcePasswordChange: boolean;
  accountExpiresAt?: string;
  allowedBranchIds: string[];
  dataScope: DataAccessScope;
  failedLoginAttempts: number;
  lockedUntil?: string;
  lastLoginAt?: string;
  createdAt: string;
  createdByName: string;
  updatedAt: string;
}

export interface AuthSession {
  id: string;
  userId: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  userAgent?: string;
}

export interface AuditLogEntry {
  id: string;
  actorUserId?: string;
  actorName: string;
  action: string;
  targetUserId?: string;
  targetName?: string;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  details?: string;
}

export type AssetType =
  | 'laptop'
  | 'desktop'
  | 'monitor'
  | 'printer'
  | 'scanner'
  | 'mobile'
  | 'tablet'
  | 'server'
  | 'switch'
  | 'router'
  | 'firewall'
  | 'ups'
  | 'camera'
  | 'access_point'
  | 'keyboard'
  | 'mouse'
  | 'docking_station'
  | 'headset'
  | 'sim_card'
  | 'software_license'
  | 'custom';

export type AssetStatus = 'available' | 'in_use' | 'maintenance' | 'retired' | 'lost' | 'reserved';

export type AssetCustodyStatus =
  | 'available_inventory'
  | 'employee'
  | 'branch'
  | 'site'
  | 'department'
  | 'shared'
  | 'sub_store'
  | 'in_transfer'
  | 'pending_checkin';

export type AssetHolderType =
  | 'inventory'
  | 'employee'
  | 'branch'
  | 'site'
  | 'department'
  | 'shared'
  | 'sub_store';

export type ConditionRating = 'new' | 'excellent' | 'good' | 'fair' | 'poor' | 'damaged';

export interface Branch {
  id: string;
  nameAr: string;
  nameEn: string;
  code: string;
  city: string;
  address: string;
  managerName?: string;
  phone?: string;
}

export interface Department {
  id: string;
  nameAr: string;
  nameEn: string;
  code: string;
  headName?: string;
}

export interface Vendor {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  website?: string;
  address?: string;
}

export interface Employee {
  id: string;
  employeeId: string;
  nameAr: string;
  nameEn: string;
  email: string;
  phone: string;
  jobTitleAr: string;
  jobTitleEn: string;
  departmentId: string;
  branchId: string;
  managementAr?: string;
  managementEn?: string;
  avatarUrl?: string;
  status: 'active' | 'on_leave' | 'terminated';
  hireDate: string;
}

export interface Asset {
  id: string;
  assetTag: string;
  name: string;
  type: AssetType;
  category: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  barcode?: string;
  purchaseDate: string;
  purchasePrice: number;
  currency: string;
  vendorId: string;
  status: AssetStatus;
  custodyStatus?: AssetCustodyStatus;
  currentHolderType?: AssetHolderType;
  currentHolderId?: string;
  currentHolderName?: string;
  lastOperation?: string;
  condition: ConditionRating;
  branchId: string;
  location: string; // Room / Floor / Desk
  departmentId: string;
  assignedEmployeeId?: string;
  assignedDate?: string;
  warrantyMonths: number;
  warrantyExpiryDate: string;
  notes?: string;
  imageUrl?: string;
  specifications?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface AssetHistoryTimeline {
  id: string;
  assetId: string;
  timestamp: string;
  eventType: 'purchase' | 'checkout' | 'checkin' | 'transfer_employee' | 'transfer_branch' | 'maintenance' | 'status_change' | 'disposal' | 'license_assigned';
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  performedBy: string; // Name or User ID
  relatedEmployeeId?: string;
  relatedBranchId?: string;
  signatureDataUrl?: string;
  cost?: number;
}

export interface HandoverRecord {
  id: string;
  handoverNumber: string; // e.g. HND-2024-089
  assetId: string;
  employeeId: string;
  type: 'checkout' | 'checkin' | 'transfer_employee' | 'transfer_branch';
  date: string;
  conditionAtHandover: ConditionRating;
  notes?: string;
  includedAccessories?: string[];
  signatureDataUrl?: string;
  receiverSignatureDataUrl?: string;
  signedByName?: string;
  issuedByName: string;
  status: 'active' | 'returned' | 'transferred';
  fromEmployeeId?: string;
  fromBranchId?: string;
  toBranchId?: string;
  recipientType?: AssetHolderType;
  recipientId?: string;
  recipientName?: string;
  recipientResponsibleName?: string;
  operationNumber?: string;
  relatedHandoverId?: string;
  returnReason?: string;
  returnDestination?: 'inventory' | 'maintenance' | 'retired' | 'lost' | 'transfer';
  receivedByName?: string;
  completedAt?: string;
  accessoryReturnStatuses?: {
    name: string;
    status: 'received' | 'not_received' | 'damaged' | 'lost';
    notes?: string;
  }[];
}

export type MaintenancePriority = 'low' | 'medium' | 'high' | 'critical';
export type MaintenanceStatus = 'open' | 'in_progress' | 'waiting_parts' | 'completed' | 'cancelled';

export interface MaintenanceTicket {
  id: string;
  ticketNumber: string; // e.g. MNT-2024-042
  assetId: string;
  faultType: string;
  description: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  technicianName: string;
  estimatedCost: number;
  actualCost?: number;
  startDate: string;
  completionDate?: string;
  sparePartsReplaced?: string[];
  warrantyClaim: boolean;
  notes?: string;
  createdAt: string;
}

export interface SoftwareLicense {
  id: string;
  softwareName: string;
  publisher: string;
  licenseKey: string;
  type: string; // Subscription, Perpetual, Volume
  totalSeats: number;
  assignedEmployeeIds: string[];
  purchaseDate: string;
  expirationDate: string;
  costPerSeat: number;
  currency: string;
  vendorId: string;
  notes?: string;
}

export interface Accessory {
  id: string;
  name: string;
  category: 'mouse' | 'keyboard' | 'charger' | 'bag' | 'hdmi' | 'dock' | 'sim_card' | 'other';
  manufacturer: string;
  totalQuantity: number;
  availableQuantity: number;
  branchId: string;
  linkedAssetId?: string;
  unitCost: number;
}

export interface ActivityNotification {
  id: string;
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  timestamp: string;
  type: 'warranty' | 'license' | 'maintenance' | 'handover' | 'system';
  isRead: boolean;
  targetPath?: string;
}

export interface SavedFilter {
  id: string;
  name: string;
  search: string;
  branchId: string;
  departmentId: string;
  type: string;
  status: string;
  warrantyStatus: string;
}
