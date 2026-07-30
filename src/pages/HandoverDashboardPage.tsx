import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  Download,
  Laptop,
  Printer,
  Search,
  UserCheck,
} from 'lucide-react';
import { getAssetCustodyStatus, isAssetAssignable } from '../utils/assetCustody';

interface HandoverDashboardPageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

export const HandoverDashboardPage: React.FC<HandoverDashboardPageProps> = ({ onNavigate }) => {
  const { assets, employees } = useApp();
  const [quickSearchType, setQuickSearchType] = useState<'employee' | 'asset' | null>(null);
  const [quickSearchValue, setQuickSearchValue] = useState('');
  const [quickSearchError, setQuickSearchError] = useState('');
  const quickSearchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (quickSearchType) {
      setQuickSearchValue('');
      setQuickSearchError('');
      setTimeout(() => quickSearchInputRef.current?.focus(), 50);
    }
  }, [quickSearchType]);

  const submitQuickSearch = () => {
    const query = quickSearchValue.trim().toLowerCase();
    if (!quickSearchType || !query) {
      setQuickSearchError('أدخل الرقم أو امسح الباركود أولاً.');
      return;
    }

    if (quickSearchType === 'employee') {
      const employee = employees.find((item) =>
        [item.id, item.employeeId, item.email, item.nameAr, item.nameEn]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase() === query)
      );

      if (employee) {
        onNavigate(`/employees/${employee.id}`);
        return;
      }

      setQuickSearchError('لم يتم العثور على موظف بهذا الرقم.');
      return;
    }

    const asset = assets.find((item) =>
      [item.id, item.assetTag, item.serialNumber, item.barcode]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase() === query)
    );

    if (asset) {
      onNavigate(`/assets/${asset.id}`);
      return;
    }

    setQuickSearchError('لم يتم العثور على أصل بهذا الرقم أو الباركود.');
  };

  const operationCards = [
    {
      title: 'تسليم أصل',
      description: 'تسليم أصل متوفر إلى موظف أو فرع أو موقع عمل مع توثيق المستلم والحالة والتوقيع.',
      action: 'بدء التسليم',
      path: '/custody/checkout',
      icon: UserCheck,
    },
    {
      title: 'استلام أصل',
      description: 'استرجاع أصل من موظف أو فرع أو موقع وإعادته إلى المخزون أو تحويله إلى الصيانة.',
      action: 'بدء الاستلام',
      path: '/custody/checkin',
      icon: ArrowDownLeft,
    },
    {
      title: 'نقل أصل',
      description: 'نقل الأصل بين الموظفين أو الفروع أو المواقع مع حفظ سجل التسليم والاستلام.',
      action: 'بدء النقل',
      path: '/custody/transfer',
      icon: ArrowLeftRight,
    },
  ];

  const stats = [
    { label: 'الأصول المتاحة', value: assets.filter(isAssetAssignable).length },
    { label: 'الأصول المسلمة', value: assets.filter((asset) => getAssetCustodyStatus(asset) !== 'available_inventory').length },
    { label: 'الأصول قيد النقل', value: assets.filter((asset) => getAssetCustodyStatus(asset) === 'in_transfer').length },
    { label: 'بانتظار الاستلام', value: assets.filter((asset) => getAssetCustodyStatus(asset) === 'pending_checkin').length },
    { label: 'العمليات المفتوحة', value: assets.filter((asset) => getAssetCustodyStatus(asset) !== 'available_inventory').length },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">تسليم واستلام العهد</h1>
        <p className="text-sm text-slate-500">
          إدارة تسليم الأصول للموظفين واستلامها ونقلها وتوثيق جميع العمليات والمحاضر.
        </p>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-2xs">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {stats.map((item) => (
            <div key={item.label} className="bg-slate-50 border border-slate-100 rounded-lg p-3">
              <div className="text-lg font-extrabold text-slate-900">{item.value}</div>
              <div className="text-[11px] font-bold text-slate-500 mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {operationCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.path}
              className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-2xs min-h-[230px] flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">{card.title}</h2>
                  <p className="text-xs text-slate-500 leading-6 mt-2">{card.description}</p>
                </div>
              </div>
              <button
                onClick={() => onNavigate(card.path)}
                className="mt-5 w-full px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
              >
                {card.action}
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-2xs space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">إجراءات سريعة</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <button
              onClick={() => setQuickSearchType('employee')}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                quickSearchType === 'employee'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Search className={`w-4 h-4 ${quickSearchType === 'employee' ? 'text-white' : 'text-slate-500'}`} />
              البحث عن عهدة موظف
            </button>

            <button
              onClick={() => setQuickSearchType('asset')}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                quickSearchType === 'asset'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Laptop className={`w-4 h-4 ${quickSearchType === 'asset' ? 'text-white' : 'text-slate-500'}`} />
              البحث برقم الأصل
            </button>

            {quickSearchType && (
              <div className="col-span-2 lg:col-span-4 p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    {quickSearchType === 'employee'
                      ? 'رقم الموظف أو باركود العهدة'
                      : 'رقم الأصل أو الباركود'}
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      ref={quickSearchInputRef}
                      type="text"
                      value={quickSearchValue}
                      onChange={(event) => {
                        setQuickSearchValue(event.target.value);
                        setQuickSearchError('');
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          submitQuickSearch();
                        }
                      }}
                      placeholder={
                        quickSearchType === 'employee'
                          ? 'اكتب رقم الموظف أو امسح الباركود...'
                          : 'اكتب رقم الأصل أو امسح الباركود...'
                      }
                      className="flex-1 px-3 py-2.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                    />
                    <button
                      onClick={submitQuickSearch}
                      className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                    >
                      بحث
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    يدعم قارئ الباركود: امسح الرمز وسيتم إدخال الرقم في الحقل، ثم اضغط Enter أو زر بحث.
                  </p>
                  {quickSearchError && (
                    <p className="text-[11px] font-bold text-rose-600 mt-2">{quickSearchError}</p>
                  )}
                </div>
              </div>
            )}

            {[
              { label: 'طباعة محضر', icon: Printer, path: '/custody/operations' },
              { label: 'تصدير سجل العمليات', icon: Download, path: '/custody/operations' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={() => onNavigate(item.path)}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-2 transition-colors"
                >
                  <Icon className="w-4 h-4 text-slate-500" />
                  {item.label}
                </button>
              );
            })}
          </div>
      </div>
    </div>
  );
};
