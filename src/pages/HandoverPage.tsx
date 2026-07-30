import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { SignatureCanvas } from '../components/common/SignatureCanvas';
import { PrintableHandover } from '../components/common/PrintableHandover';
import {
  FileCheck,
  UserCheck,
  RotateCcw,
  ArrowLeftRight,
  Building,
  Printer,
  FileText,
} from 'lucide-react';
import { ConditionRating } from '../types';
import { getAssetCustodyStatus, getAssetHolderType, getCurrentHolderName, isAssetAssignable } from '../utils/assetCustody';

interface HandoverPageProps {
  initialSubPath?: string;
  preselectedAssetId?: string;
  onNavigate: (path: string, paramId?: string) => void;
}

export const HandoverPage: React.FC<HandoverPageProps> = ({
  initialSubPath = 'checkout',
  preselectedAssetId,
  onNavigate,
}) => {
  const {
    t,
    language,
    assets,
    employees,
    branches,
    departments,
    handovers,
    checkOutAsset,
    checkInAsset,
    transferAssetBetweenEmployees,
    transferAssetBetweenBranches,
  } = useApp();

  const getSubPathTab = (path?: string) => {
    if (!path) return 'checkout';
    const clean = path.replace('/handover/', '').replace('/handover', '');
    if (clean === 'transfer' || clean === 'transfer-employee' || clean === 'transfer-branch' || clean === 'checkin' || clean === 'checkout' || clean === 'history') {
      if (clean === 'transfer-employee' || clean === 'transfer-branch') return 'transfer';
      return clean;
    }
    return 'checkout';
  };

  const [activeTab, setActiveTab] = useState<'checkout' | 'checkin' | 'transfer' | 'history'>(
    getSubPathTab(initialSubPath)
  );

  useEffect(() => {
    const target = getSubPathTab(initialSubPath);
    setActiveTab(target);
  }, [initialSubPath]);

  // Form States for Check-out
  const availableAssets = assets.filter((a) => isAssetAssignable(a) || (a.id === preselectedAssetId && isAssetAssignable(a)));
  const inUseAssets = assets.filter((a) => getAssetCustodyStatus(a) !== 'available_inventory');

  const [selectedAssetId, setSelectedAssetId] = useState(preselectedAssetId || availableAssets[0]?.id || '');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(employees[0]?.id || '');
  const [notes, setNotes] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [issuedByName, setIssuedByName] = useState('م. بدر المطيري (مسؤول IT)');

  // Accessories checkboxes
  const [accCharger, setAccCharger] = useState(true);
  const [accBag, setAccBag] = useState(true);
  const [accMouse, setAccMouse] = useState(false);

  // Check-in States
  const [checkInAssetId, setCheckInAssetId] = useState(inUseAssets[0]?.id || '');
  const [returnCondition, setReturnCondition] = useState<ConditionRating>('excellent');
  const [returnDestination, setReturnDestination] = useState<'inventory' | 'maintenance' | 'retired' | 'lost' | 'transfer'>('inventory');
  const [returnReason, setReturnReason] = useState('انتهاء الحاجة');
  const [otherReturnReason, setOtherReturnReason] = useState('');
  const [returnConditionNotes, setReturnConditionNotes] = useState('');
  const [returnEmployeeSignatureDataUrl, setReturnEmployeeSignatureDataUrl] = useState('');
  const [returnReceiverSignatureDataUrl, setReturnReceiverSignatureDataUrl] = useState('');
  const [accessoryStatuses, setAccessoryStatuses] = useState<Record<string, { status: 'received' | 'not_received' | 'damaged' | 'lost'; notes: string }>>({});

  // Transfers
  const [fromEmployeeId, setFromEmployeeId] = useState(employees[0]?.id || '');
  const [toEmployeeId, setToEmployeeId] = useState(employees[1]?.id || '');
  const [toBranchId, setToBranchId] = useState(branches[1]?.id || '');
  const [recipientType, setRecipientType] = useState<'employee' | 'branch' | 'site' | 'department' | 'shared' | 'sub_store'>('employee');
  const [transferTargetType, setTransferTargetType] = useState<'employee' | 'branch' | 'site' | 'department' | 'sub_store'>('employee');
  const [customLocation, setCustomLocation] = useState('');

  // Print Modal State
  const [printHandoverRecord, setPrintHandoverRecord] = useState<any | null>(null);

  const pageMeta = {
    checkout: {
      title: 'تسليم أصل لموظف',
      description: 'اختيار الأصل والموظف وتوثيق عملية التسليم',
      group: 'بدء عملية جديدة',
    },
    checkin: {
      title: 'استلام أصل من موظف',
      description: 'إرجاع الأصل إلى المخزون وتحديث حالته',
      group: 'بدء عملية جديدة',
    },
    transfer: {
      title: 'نقل أصل',
      description: 'نقل الأصل بين الموظفين أو الفروع أو المواقع مع حفظ سجل العملية',
      group: 'بدء عملية جديدة',
    },
    history: {
      title: 'سجل العمليات',
      description: 'استعراض محاضر التسليم والاستلام الموثقة',
      group: 'سجل العمليات',
    },
  }[activeTab];

  const selectedCheckInAsset = assets.find((asset) => asset.id === checkInAssetId);
  const checkInEmployee = employees.find((employee) => employee.id === selectedCheckInAsset?.assignedEmployeeId);
  const checkInHolderName = selectedCheckInAsset
    ? getCurrentHolderName(selectedCheckInAsset, employees, branches, departments, language)
    : '-';
  const checkInHolderType = selectedCheckInAsset ? getAssetHolderType(selectedCheckInAsset) : 'inventory';
  const activeCheckoutHandover = handovers.find(
    (handover) =>
      handover.assetId === checkInAssetId &&
      handover.status === 'active'
  );
  const checkoutAccessories = activeCheckoutHandover?.includedAccessories || [];

  useEffect(() => {
    if (!preselectedAssetId) return;

    setSelectedAssetId(preselectedAssetId);
    setCheckInAssetId(preselectedAssetId);
    const preselectedAsset = assets.find((asset) => asset.id === preselectedAssetId);
    if (preselectedAsset?.assignedEmployeeId) {
      setSelectedEmployeeId(preselectedAsset.assignedEmployeeId);
    }
  }, [assets, preselectedAssetId]);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId || (recipientType === 'employee' && !selectedEmployeeId)) {
      alert('يرجى اختيار الأصل والجهة المستلمة');
      return;
    }

    const accessoriesList: string[] = [];
    if (accCharger) accessoriesList.push('الشاحن الأصلي');
    if (accBag) accessoriesList.push('حقيبة الجهاز');
    if (accMouse) accessoriesList.push('فأرة لاسلكية');

    if (recipientType !== 'employee') {
      const selectedBranch = branches.find((branch) => branch.id === toBranchId);
      const recipientLabel =
        recipientType === 'branch'
          ? selectedBranch
            ? language === 'ar'
              ? selectedBranch.nameAr
              : selectedBranch.nameEn
            : customLocation
          : customLocation;
      const createdHandover = transferAssetBetweenBranches({
        assetId: selectedAssetId,
        toBranchId,
        toLocation: customLocation || 'موقع عهدة غير موظف',
        toEntityType: recipientType,
        recipientName: recipientLabel || customLocation,
        recipientResponsibleName: recipientLabel || customLocation,
        includedAccessories: accessoriesList,
        signatureDataUrl,
        notes,
        issuedByName,
      });
      if (createdHandover) {
        alert('تم تسليم الأصل إلى الجهة المحددة وإنشاء محضر رسمي وتحديث حالة الحيازة بنجاح.');
        onNavigate('/custody/operations');
      } else {
        alert('تعذر تسليم الأصل. تأكد أن الأصل متوفر في المخزون وليس تحت الصيانة أو بعهدة جهة أخرى.');
      }
      return;
    }

    const createdHandover = checkOutAsset({
      assetId: selectedAssetId,
      employeeId: selectedEmployeeId,
      notes,
      includedAccessories: accessoriesList,
      signatureDataUrl,
      issuedByName,
    });

    if (createdHandover) {
      const ast = assets.find((a) => a.id === selectedAssetId);
      const emp = employees.find((e) => e.id === selectedEmployeeId);
      if (ast && emp) {
        setPrintHandoverRecord({ handover: createdHandover, asset: ast, employee: emp });
      }
    } else {
      alert('تم التسليم والتوقيع بنجاح!');
      onNavigate('/custody/operations');
    }
  };

  const handleCheckinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkInAssetId) return;
    if (returnReason === 'سبب آخر' && !otherReturnReason.trim()) {
      alert('يرجى توضيح سبب الاستلام.');
      return;
    }
    if (!returnEmployeeSignatureDataUrl || !returnReceiverSignatureDataUrl) {
      alert('يرجى حفظ توقيع الموظف وتوقيع مسؤول الاستلام قبل الاعتماد.');
      return;
    }

    const returnedAccessories = checkoutAccessories.map((name) => ({
      name,
      status: accessoryStatuses[name]?.status || 'received',
      notes: accessoryStatuses[name]?.notes || '',
    }));

    const createdHandover = checkInAsset({
      assetId: checkInAssetId,
      condition: returnCondition,
      notes: [returnConditionNotes, notes].filter(Boolean).join(' - '),
      returnReason: returnReason === 'سبب آخر' ? otherReturnReason : returnReason,
      returnDestination,
      includedAccessories: checkoutAccessories,
      accessoryReturnStatuses: returnedAccessories,
      signatureDataUrl: returnEmployeeSignatureDataUrl,
      receiverSignatureDataUrl: returnReceiverSignatureDataUrl,
      receivedByName: issuedByName,
    });

    if (createdHandover && selectedCheckInAsset && checkInEmployee) {
      setPrintHandoverRecord({ handover: createdHandover, asset: selectedCheckInAsset, employee: checkInEmployee });
      return;
    }

    alert('تم الاستلام وإنشاء محضر الاستلام وتحديث سجلات الأصل والجهة الحالية بنجاح.');
    onNavigate('/custody/operations');
  };

  const handleTransferEmpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId) return;

    if (transferTargetType === 'employee') {
      if (!toEmployeeId) return;
      transferAssetBetweenEmployees({
        assetId: selectedAssetId,
        fromEmployeeId,
        toEmployeeId,
        notes,
        signatureDataUrl,
        issuedByName,
      });
    } else {
      if (!toBranchId) return;
      transferAssetBetweenBranches({
        assetId: selectedAssetId,
        toBranchId,
        toLocation: customLocation || 'الموقع الجديد',
        toEntityType: transferTargetType,
        recipientName: customLocation || branches.find((branch) => branch.id === toBranchId)?.nameAr,
        recipientResponsibleName: customLocation || branches.find((branch) => branch.id === toBranchId)?.nameAr,
        signatureDataUrl,
        notes,
        issuedByName,
      });
    }

    alert('تم نقل الأصل بنجاح!');
    onNavigate('/custody/operations');
  };

  const handleTransferBranchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId || !toBranchId) return;

    transferAssetBetweenBranches({
      assetId: selectedAssetId,
      toBranchId,
      toLocation: 'المقر الجديد',
      toEntityType: 'branch',
      recipientName: branches.find((branch) => branch.id === toBranchId)?.nameAr,
      notes,
      issuedByName,
    });

    alert('تم نقل الأصل إلى الفرع الجديد بنجاح!');
    onNavigate('/custody/operations');
  };

  if (printHandoverRecord) {
    return (
      <PrintableHandover
        asset={printHandoverRecord.asset}
        employee={printHandoverRecord.employee}
        handover={printHandoverRecord.handover}
        onClose={() => setPrintHandoverRecord(null)}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-slate-400">
          تسليم واستلام العهد / {pageMeta.group} / {pageMeta.title}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{pageMeta.title}</h1>
            <p className="text-xs text-slate-500 mt-1">{pageMeta.description}</p>
          </div>
          <button
            onClick={() => onNavigate('/custody')}
            type="button"
            className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors"
          >
            العودة إلى صفحة تسليم واستلام العهد
          </button>
        </div>
      </div>

      {/* Tab 1: Checkout Form */}
      {activeTab === 'checkout' && (
        <form onSubmit={handleCheckoutSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
            تسليم أصل جديد لموظف (Check-out)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-700 block mb-1">تسليم الأصل إلى</label>
              <select
                value={recipientType}
                onChange={(e) => setRecipientType(e.target.value as typeof recipientType)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="employee">موظف</option>
                <option value="branch">فرع</option>
                <option value="site">موقع عمل</option>
                <option value="department">قسم أو إدارة</option>
                <option value="shared">عهدة مشتركة</option>
                <option value="sub_store">مخزن فرعي</option>
              </select>
            </div>

            {/* Select Asset */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">اختر الأصل الجاهز بالمخزن *</label>
              <select
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="">-- اختر جهازا متوفراً --</option>
                {availableAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.assetTag} - {a.name} ({a.serialNumber})
                  </option>
                ))}
              </select>
            </div>

            {recipientType === 'employee' && (
            <div>
              <label className="font-semibold text-slate-700 block mb-1">الموظف المستلم *</label>
              <select
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {language === 'ar' ? e.nameAr : e.nameEn} ({e.employeeId})
                  </option>
                ))}
              </select>
              {employees.find((e) => e.id === selectedEmployeeId) && (
                <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-500">
                  {(() => {
                    const emp = employees.find((e) => e.id === selectedEmployeeId);
                    const br = branches.find((b) => b.id === emp?.branchId);
                    return (
                      <>
                        <span>الرقم الوظيفي: {emp?.employeeId}</span>
                        <span>الفرع: {br ? (language === 'ar' ? br.nameAr : br.nameEn) : '-'}</span>
                        <span>الإدارة: {emp?.managementAr || '-'}</span>
                        <span>المسمى: {emp?.jobTitleAr || '-'}</span>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
            )}

            {recipientType === 'branch' && (
              <>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">الفرع المستلم</label>
                  <select
                    value={toBranchId}
                    onChange={(e) => setToBranchId(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>{language === 'ar' ? b.nameAr : b.nameEn}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">موقع التخزين داخل الفرع</label>
                  <input
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
                  />
                </div>
              </>
            )}

            {(recipientType === 'site' || recipientType === 'department' || recipientType === 'shared' || recipientType === 'sub_store') && (
              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-700 block mb-1">الجهة المستلمة أو الحائزة للأصل</label>
                <input
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder="اكتب اسم الموقع أو القسم أو المخزن..."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
                />
              </div>
            )}
          </div>

          {/* Accessories Selection */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-700 text-xs block">الملحقات المسلمة مع العهدة:</label>
            <div className="flex items-center gap-4 text-xs text-slate-700">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accCharger}
                  onChange={(e) => setAccCharger(e.target.checked)}
                  className="rounded border-slate-300"
                />
                الشاحن الأصلي
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accBag}
                  onChange={(e) => setAccBag(e.target.checked)}
                  className="rounded border-slate-300"
                />
                حقيبة حماية
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accMouse}
                  onChange={(e) => setAccMouse(e.target.checked)}
                  className="rounded border-slate-300"
                />
                فأرة لاسلكية
              </label>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="font-semibold text-slate-700 text-xs block mb-1">{t.notes}</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="ملاحظات حول حالة الجهاز أو شروط التسليم..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
            />
          </div>

          {/* Signature Canvas */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            <SignatureCanvas onSave={(url) => setSignatureDataUrl(url)} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-xs flex items-center gap-2"
            >
              <FileCheck className="w-4 h-4" />
              اعتماد التسليم وإنشاء المحضر
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Check-in Form */}
      {activeTab === 'checkin' && (
        <form onSubmit={handleCheckinSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
            استلام أصل من موظف وإعادة للمخزن (Check-in)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">اختر الأصل المسلم حالياً *</label>
              <select
                value={checkInAssetId}
                onChange={(e) => setCheckInAssetId(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                {inUseAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.assetTag} - {a.name} ({a.serialNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">حالة الأصل وقت الاستلام *</label>
              <select
                value={returnCondition}
                onChange={(e) => setReturnCondition(e.target.value as ConditionRating)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="excellent">ممتاز (Excellent)</option>
                <option value="good">جيد (Good)</option>
                <option value="fair">مقبول (Fair)</option>
                <option value="damaged">تالف / يحتاج صيانة (Damaged)</option>
              </select>
            </div>
          </div>

          {selectedCheckInAsset && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <span className="text-[11px] text-slate-400 font-semibold">الأصل والجهة الحالية</span>
                <div className="font-bold text-slate-900">{selectedCheckInAsset.name}</div>
                <div className="text-[11px] text-slate-500 font-mono">{selectedCheckInAsset.assetTag} • {selectedCheckInAsset.serialNumber}</div>
                <div className="text-[11px] text-slate-600">الجهة الحالية: {checkInHolderName}</div>
                <div className="text-[11px] text-slate-600">نوع الجهة: {checkInHolderType}</div>
                <div className="text-[11px] text-slate-600">تاريخ التسليم: {selectedCheckInAsset.assignedDate || activeCheckoutHandover?.date || '-'}</div>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <span className="text-[11px] text-slate-400 font-semibold">محضر التسليم المرتبط</span>
                <div className="font-mono font-bold text-slate-900">{activeCheckoutHandover?.handoverNumber || 'لا يوجد محضر تسليم نشط'}</div>
                <div className="text-[11px] text-slate-600">الموقع الحالي: {selectedCheckInAsset.location || '-'}</div>
                <div className="text-[11px] text-slate-600">
                  الملحقات المسجلة: {checkoutAccessories.length ? checkoutAccessories.join('، ') : 'لا توجد ملحقات مسجلة'}
                </div>
              </div>
            </div>
          )}

          {checkoutAccessories.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900">الملحقات المستلمة</h3>
              <div className="space-y-2">
                {checkoutAccessories.map((accessory) => (
                  <div key={accessory} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center text-xs bg-slate-50 border border-slate-100 rounded-xl p-3">
                    <div className="font-bold text-slate-900">{accessory}</div>
                    <select
                      value={accessoryStatuses[accessory]?.status || 'received'}
                      onChange={(event) =>
                        setAccessoryStatuses((prev) => ({
                          ...prev,
                          [accessory]: { status: event.target.value as 'received' | 'not_received' | 'damaged' | 'lost', notes: prev[accessory]?.notes || '' },
                        }))
                      }
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="received">تم الاستلام</option>
                      <option value="not_received">لم يتم الاستلام</option>
                      <option value="damaged">تالف</option>
                      <option value="lost">مفقود</option>
                    </select>
                    <input
                      value={accessoryStatuses[accessory]?.notes || ''}
                      onChange={(event) =>
                        setAccessoryStatuses((prev) => ({
                          ...prev,
                          [accessory]: { status: prev[accessory]?.status || 'received', notes: event.target.value },
                        }))
                      }
                      placeholder="ملاحظات الملحق"
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="font-semibold text-slate-700 text-xs block mb-1">سبب الاستلام</label>
            <select
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
            >
              <option>نهاية الخدمة</option>
              <option>استبدال الجهاز</option>
              <option>نقل الموظف</option>
              <option>صيانة</option>
              <option>ترقية الجهاز</option>
              <option>انتهاء الحاجة</option>
              <option>تلف الأصل</option>
              <option>سبب آخر</option>
            </select>
            {returnReason === 'سبب آخر' && (
              <input
                value={otherReturnReason}
                onChange={(e) => setOtherReturnReason(e.target.value)}
                placeholder="اكتب سبب الاستلام"
                className="mt-2 w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">وجهة الأصل بعد الاستلام</label>
              <select
                value={returnDestination}
                onChange={(e) => setReturnDestination(e.target.value as typeof returnDestination)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="inventory">المخزون</option>
                <option value="maintenance">الصيانة</option>
                <option value="retired">تالف</option>
                <option value="lost">مفقود</option>
                <option value="transfer">نقل مباشر</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">وصف الحالة</label>
              <input
                value={returnConditionNotes}
                onChange={(e) => setReturnConditionNotes(e.target.value)}
                placeholder="وصف مختصر لحالة الأصل عند الاستلام"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 text-xs block mb-1">ملاحظات إضافية:</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="استقال الموظف، استبدال جهاز، عطل، إلخ..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <h3 className="text-xs font-bold text-slate-900 mb-3">توقيع الموظف المسلم للعهدة</h3>
              <SignatureCanvas onSave={(url) => setReturnEmployeeSignatureDataUrl(url)} />
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <h3 className="text-xs font-bold text-slate-900 mb-3">توقيع مسؤول الاستلام</h3>
              <SignatureCanvas onSave={(url) => setReturnReceiverSignatureDataUrl(url)} />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-xs"
            >
              اعتماد الاستلام وإنشاء المحضر
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Unified Transfer */}
      {activeTab === 'transfer' && (
        <form onSubmit={handleTransferEmpSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-indigo-600" />
            نقل عهدة من موظف إلى موظف آخر (Transfer Between Employees)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Select Asset */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">اختر الأصل المراد نقله *</label>
              <select
                value={selectedAssetId}
                onChange={(e) => {
                  const astId = e.target.value;
                  setSelectedAssetId(astId);
                  const ast = assets.find((a) => a.id === astId);
                  if (ast?.assignedEmployeeId) {
                    setFromEmployeeId(ast.assignedEmployeeId);
                  }
                }}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="">-- اختر الأصل --</option>
                {assets.map((a) => {
                  const emp = employees.find((e) => e.id === a.assignedEmployeeId);
                  return (
                    <option key={a.id} value={a.id}>
                      {a.assetTag} - {a.name} ({emp ? (language === 'ar' ? emp.nameAr : emp.nameEn) : 'المخزن الرئيسي'})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* From Employee */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">من الموظف الحالي</label>
              <select
                value={fromEmployeeId}
                onChange={(e) => setFromEmployeeId(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="">-- المخزن الرئيسي --</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {language === 'ar' ? e.nameAr : e.nameEn} ({e.employeeId})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{'\u0646\u0648\u0639 \u062c\u0647\u0629 \u0627\u0644\u0646\u0642\u0644 *'}</label>
              <select
                value={transferTargetType}
                onChange={(e) => setTransferTargetType(e.target.value as typeof transferTargetType)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="employee">{'\u0645\u0648\u0638\u0641'}</option>
                <option value="branch">{'\u0641\u0631\u0639'}</option>
                <option value="site">{'\u0645\u0648\u0642\u0639'}</option>
                <option value="department">{'\u0642\u0633\u0645'}</option>
                <option value="sub_store">{'\u0645\u0633\u062a\u0648\u062f\u0639 \u0641\u0631\u0639\u064a'}</option>
              </select>
            </div>

            {/* To Employee */}
            {transferTargetType === 'employee' && (
            <div>
              <label className="font-semibold text-slate-700 block mb-1">إلى الموظف الجديد المستلم *</label>
              <select
                value={toEmployeeId}
                onChange={(e) => setToEmployeeId(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="">-- اختر الموظف المستلم --</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {language === 'ar' ? e.nameAr : e.nameEn} - {e.employeeId} ({e.departmentId})
                  </option>
                ))}
              </select>
            </div>
            )}

            {transferTargetType !== 'employee' && (
              <>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">{'\u0627\u0644\u0641\u0631\u0639 \u0623\u0648 \u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u0645\u0633\u062a\u0644\u0645 *'}</label>
                  <select
                    value={toBranchId}
                    onChange={(e) => setToBranchId(e.target.value)}
                    required
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
                  >
                    <option value="">{'-- \u0627\u062e\u062a\u0631 \u0627\u0644\u0641\u0631\u0639 --'}</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {language === 'ar' ? b.nameAr : b.nameEn} ({b.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">{'\u0627\u0633\u0645 \u0627\u0644\u0645\u0648\u0642\u0639 \u0623\u0648 \u0627\u0644\u0642\u0633\u0645 \u0623\u0648 \u0627\u0644\u0645\u0633\u062a\u0648\u062f\u0639'}</label>
                  <input
                    type="text"
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    placeholder={'\u0627\u0643\u062a\u0628 \u0627\u0644\u0645\u0648\u0642\u0639 \u0623\u0648 \u0627\u0644\u062c\u0647\u0629 \u0627\u0644\u0645\u0633\u062a\u0644\u0645\u0629...'}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <label className="font-semibold text-slate-700 text-xs block mb-1">سبب النقل / ملاحظات:</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="تغيير المسمى الوظيفي، استلام مهام جديدة..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
            />
          </div>

          {/* Signature Canvas */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            <SignatureCanvas onSave={(url) => setSignatureDataUrl(url)} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-xs flex items-center gap-2"
            >
              <ArrowLeftRight className="w-4 h-4" />
              تأكيد نقل العهدة بين الموظفين
            </button>
          </div>
        </form>
      )}

      {/* Legacy branch transfer form is intentionally hidden after unifying transfer into one page. */}
      {false && (
        <form onSubmit={handleTransferBranchSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Building className="w-4 h-4 text-emerald-600" />
            نقل أصل بين الفروع والمقرات (Transfer Between Branches)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Select Asset */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">اختر الأصل المراد تحويله *</label>
              <select
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="">-- اختر الأصل --</option>
                {assets.map((a) => {
                  const br = branches.find((b) => b.id === a.branchId);
                  return (
                    <option key={a.id} value={a.id}>
                      {a.assetTag} - {a.name} (الفرع الحالي: {br ? (language === 'ar' ? br.nameAr : br.nameEn) : 'غير محدد'})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* To Branch */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">إلى الفرع المستلم الجديد *</label>
              <select
                value={toBranchId}
                onChange={(e) => setToBranchId(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="">-- اختر الفرع المستلم --</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {language === 'ar' ? b.nameAr : b.nameEn} ({b.cityAr})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 text-xs block mb-1">سبب التحويل بين الفروع / ملاحظات:</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="تغطية احتياج فرع جديد، دعم الفروع الإقليمية..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-xs flex items-center gap-2"
            >
              <Building className="w-4 h-4" />
              تأكيد النقل إلى الفرع الجديد
            </button>
          </div>
        </form>
      )}

      {/* Tab 5: History Records */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
            سجل جميع محاضر التسليم والاستلام الموثقة
          </h2>

          <div className="space-y-3">
            {handovers.map((h) => {
              const ast = assets.find((a) => a.id === h.assetId);
              const emp = employees.find((e) => e.id === h.employeeId);
              return (
                <div
                  key={h.id}
                  className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{h.handoverNumber}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{h.date}</span>
                    </div>
                    <div className="font-bold text-slate-800">{ast?.name}</div>
                    <div className="text-slate-500">
                      المستلم: {emp ? (language === 'ar' ? emp.nameAr : emp.nameEn) : h.signedByName}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (ast && emp) {
                        setPrintHandoverRecord({ handover: h, asset: ast, employee: emp });
                      }
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-600" />
                    عرض المحضر والطباعة
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
