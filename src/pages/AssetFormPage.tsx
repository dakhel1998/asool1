import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Asset, AssetType, AssetStatus, ConditionRating } from '../types';
import { Save, ChevronRight, Sparkles, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AssetFormPageProps {
  assetId?: string;
  onNavigate: (path: string, paramId?: string) => void;
}

export const AssetFormPage: React.FC<AssetFormPageProps> = ({ assetId, onNavigate }) => {
  const {
    t,
    language,
    assets,
    branches,
    departments,
    vendors,
    addAsset,
    updateAsset,
  } = useApp();

  const isEdit = !!assetId;
  const existingAsset = assets.find((a) => a.id === assetId);

  // Helper: Generate non-repeating unique asset tag
  const generateUniqueAssetTag = (): string => {
    const year = new Date().getFullYear();
    let maxNum = 0;

    assets.forEach((a) => {
      if (a.assetTag) {
        // Extract numbers from tags like AST-2026-005 or AST-101
        const matches = a.assetTag.match(/\d+/g);
        if (matches && matches.length > 0) {
          const lastNum = parseInt(matches[matches.length - 1], 10);
          if (!isNaN(lastNum) && lastNum > maxNum) {
            maxNum = lastNum;
          }
        }
      }
    });

    let nextNum = maxNum + 1;
    let candidate = `AST-${year}-${String(nextNum).padStart(3, '0')}`;

    // Loop until we guarantee a completely unique tag that does not exist in any asset
    while (
      assets.some(
        (a) =>
          a.assetTag?.trim().toLowerCase() === candidate.toLowerCase() &&
          a.id !== assetId
      )
    ) {
      nextNum++;
      candidate = `AST-${year}-${String(nextNum).padStart(3, '0')}`;
    }

    return candidate;
  };

  const generateUniqueBarcode = (): string => {
    return `BC${Date.now().toString().slice(-8)}${Math.floor(10 + Math.random() * 90)}`;
  };

  // Form states
  const [assetTag, setAssetTag] = useState<string>(
    existingAsset?.assetTag || ''
  );

  useEffect(() => {
    if (!existingAsset && !assetTag) {
      setAssetTag(generateUniqueAssetTag());
    }
  }, [assets]);

  const [name, setName] = useState(existingAsset?.name || '');
  const [type, setType] = useState<AssetType>(existingAsset?.type || 'laptop');
  const [category, setCategory] = useState(existingAsset?.category || 'Computers & Laptops');
  const [manufacturer, setManufacturer] = useState(existingAsset?.manufacturer || 'Apple');
  const [model, setModel] = useState(existingAsset?.model || '');
  const [serialNumber, setSerialNumber] = useState(existingAsset?.serialNumber || '');
  const [barcode, setBarcode] = useState(existingAsset?.barcode || '');
  const [purchaseDate, setPurchaseDate] = useState(
    existingAsset?.purchaseDate || new Date().toISOString().split('T')[0]
  );
  const [purchasePrice, setPurchasePrice] = useState<number>(existingAsset?.purchasePrice || 0);
  const [vendorId, setVendorId] = useState(existingAsset?.vendorId || vendors[0]?.id || '');
  const [status, setStatus] = useState<AssetStatus>(existingAsset?.status || 'available');
  const [condition, setCondition] = useState<ConditionRating>(existingAsset?.condition || 'excellent');
  const [branchId, setBranchId] = useState(existingAsset?.branchId || branches[0]?.id || '');
  const [location, setLocation] = useState(existingAsset?.location || 'المستودع الرئيسي');
  const [departmentId, setDepartmentId] = useState(existingAsset?.departmentId || departments[0]?.id || '');
  const [warrantyMonths, setWarrantyMonths] = useState(existingAsset?.warrantyMonths || 24);
  const [warrantyExpiryDate, setWarrantyExpiryDate] = useState(
    existingAsset?.warrantyExpiryDate || '2026-01-01'
  );
  const [notes, setNotes] = useState(existingAsset?.notes || '');
  const [ram, setRam] = useState(existingAsset?.specifications?.RAM || '16 GB');
  const [storage, setStorage] = useState(existingAsset?.specifications?.Storage || '512 GB SSD');

  // Duplicate Check
  const isDuplicateTag = assets.some(
    (a) =>
      a.assetTag?.trim().toLowerCase() === assetTag.trim().toLowerCase() &&
      a.id !== assetId
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !serialNumber) {
      alert('يرجى إدخال اسم الأصل والرقم التسلسلي');
      return;
    }

    if (isDuplicateTag) {
      alert('⚠️ كود الأصل (Asset Tag) مكرر ومستخدم سابقاً لأصل آخر! يرجى الضغط على زر "توليد كود تلقائي" لإنشاء كود غير مكرر.');
      return;
    }

    const payload = {
      assetTag: assetTag.trim(),
      name,
      type,
      category,
      manufacturer,
      model,
      serialNumber,
      barcode: barcode || assetTag,
      purchaseDate,
      purchasePrice: Number(purchasePrice),
      currency: 'SAR',
      vendorId,
      status,
      condition,
      branchId,
      location,
      departmentId,
      warrantyMonths: Number(warrantyMonths),
      warrantyExpiryDate,
      notes,
      specifications: {
        RAM: ram,
        Storage: storage,
      },
    };

    if (isEdit && assetId) {
      updateAsset(assetId, payload);
    } else {
      addAsset(payload);
    }

    onNavigate('/assets');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('/assets')}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition-colors"
        >
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          {t.allAssets}
        </button>

        <h1 className="text-lg font-bold text-slate-900">
          {isEdit ? 'تعديل بيانات الأصل' : t.addAsset}
        </h1>
      </div>

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
        {/* Basic Metadata */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
            1. البيانات الأساسية
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-700">{t.assetTag} *</label>
                <button
                  type="button"
                  onClick={() => setAssetTag(generateUniqueAssetTag())}
                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded-md transition-colors"
                  title="توليد كود فريد تلقائياً بدون تكرار"
                >
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  <span>توليد تلقائي (فريد)</span>
                </button>
              </div>

              <div className="relative flex items-center">
                <input
                  type="text"
                  value={assetTag}
                  onChange={(e) => setAssetTag(e.target.value)}
                  required
                  placeholder="AST-2026-001"
                  className={`w-full text-xs font-mono font-bold p-2.5 bg-slate-50 border rounded-lg focus:outline-hidden pe-10 transition-colors ${
                    isDuplicateTag
                      ? 'border-rose-300 bg-rose-50/50 text-rose-900'
                      : 'border-slate-200 focus:border-slate-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setAssetTag(generateUniqueAssetTag())}
                  className="absolute end-1.5 p-1 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-slate-100 transition-colors"
                  title="توليد كود تلقائي جديد"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Status Message */}
              {isDuplicateTag ? (
                <div className="flex items-center gap-1 text-[10px] font-bold text-rose-600 mt-1.5">
                  <AlertCircle className="w-3 h-3 text-rose-500 shrink-0" />
                  <span>هذا الكود مستخدم بالفعل! اضغط (توليد تلقائي)</span>
                </div>
              ) : assetTag ? (
                <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 mt-1.5">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span>كود فريد متاح (غير مكرر بالنظام)</span>
                </div>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-700 block mb-1">{t.assetName}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: MacBook Pro 16 M3 Max"
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.type}</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as AssetType)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="laptop">{t.type_laptop}</option>
                <option value="desktop">{t.type_desktop}</option>
                <option value="monitor">{t.type_monitor}</option>
                <option value="printer">{t.type_printer}</option>
                <option value="server">{t.type_server}</option>
                <option value="switch">{t.type_switch}</option>
                <option value="router">{t.type_router}</option>
                <option value="firewall">{t.type_firewall}</option>
                <option value="mobile">{t.type_mobile}</option>
                <option value="tablet">{t.type_tablet}</option>
                <option value="camera">{t.type_camera}</option>
                <option value="sim_card">{t.type_sim_card}</option>
                <option value="custom">{t.type_custom}</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.manufacturer}</label>
              <input
                type="text"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="Apple, Dell, HP, Cisco..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.model}</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="الموديل أو الفئة..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.serialNumber}</label>
              <input
                type="text"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                required
                placeholder="الرقم التسلسلي S/N"
                className="w-full text-xs font-mono p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-700">{t.barcode}</label>
                <button
                  type="button"
                  onClick={() => setBarcode(generateUniqueBarcode())}
                  className="text-[10px] font-bold text-slate-600 hover:text-slate-800 flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-md transition-colors"
                  title="توليد باركود تلقائياً"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>توليد تلقائي</span>
                </button>
              </div>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="الباركود إن وجد"
                className="w-full text-xs font-mono p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.status}</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AssetStatus)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="available">{t.status_available}</option>
                <option value="in_use">{t.status_in_use}</option>
                <option value="maintenance">{t.status_maintenance}</option>
                <option value="retired">{t.status_retired}</option>
                <option value="lost">{t.status_lost}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Location & Purchasing */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
            2. الموقع، المورد والضمان
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.branch}</label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {language === 'ar' ? b.nameAr : b.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.department}</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {language === 'ar' ? d.nameAr : d.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.location}</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="الدور الثاني - مكتب 204"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.vendor}</label>
              <select
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.purchasePrice} (SAR)</label>
              <input
                type="number"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(Number(e.target.value))}
                className="w-full text-xs font-mono p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">{t.warrantyExpiry}</label>
              <input
                type="date"
                value={warrantyExpiryDate}
                onChange={(e) => setWarrantyExpiryDate(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="font-semibold text-slate-700 text-xs block mb-1">{t.notes}</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="أية ملاحظات إضافية حول الجهاز أو ملحقاته..."
            className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onNavigate('/assets')}
            className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            {t.save}
          </button>
        </div>
      </form>
    </div>
  );
};
