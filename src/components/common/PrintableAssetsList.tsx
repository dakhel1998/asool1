import React from 'react';
import { Asset, Employee, Branch, Department } from '../../types';
import { Printer, X, Laptop, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  custodyStatusLabels,
  getAssetCustodyStatus,
  getCurrentHolderName,
  getCustodyStatusClass,
  isAssetAssignable,
} from '../../utils/assetCustody';

interface PrintableAssetsListProps {
  assets: Asset[];
  employees: Employee[];
  branches: Branch[];
  departments: Department[];
  onClose: () => void;
}

export const PrintableAssetsList: React.FC<PrintableAssetsListProps> = ({
  assets,
  employees,
  branches,
  departments,
  onClose,
}) => {
  const { language } = useApp();

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="print-shell fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex flex-col items-center p-2 sm:p-6 print:p-0 print:bg-white print:fixed print:inset-0 print:z-auto">
      {/* Top Action Bar - Hidden in Print */}
      <div className="w-full max-w-4xl mb-4 flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-200 shadow-lg print:hidden">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">معاينة طباعة قائمة الأصول (نموذج A4)</h2>
            <p className="text-[11px] text-slate-500">جاهز للطباعة أو الحفظ كملف PDF قياسي A4</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة / حفظ PDF</span>
          </button>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* A4 Printable Document Paper Sheet */}
      <div
        id="printable-a4-sheet"
        className="print-root w-full max-w-[210mm] min-h-[297mm] bg-white border border-slate-300 shadow-2xl rounded-xl p-8 sm:p-10 text-slate-900 font-sans print:shadow-none print:border-none print:p-4 print:max-w-none print:w-full print:rounded-none"
      >
        {/* Document Header */}
        <div className="flex items-center justify-between border-b-2 border-slate-900 pb-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-base shadow-sm">
              IT
            </div>
            <div>
              <h1 className="font-extrabold text-base text-slate-900">نظام إدارة عهد ومعدات تقنية المعلومات</h1>
              <p className="text-[11px] text-slate-500 font-medium">Enterprise IT Asset Management Report</p>
            </div>
          </div>

          <div className="text-end">
            <div className="inline-block px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold font-mono text-slate-800">
              تقرير الأصول - A4
            </div>
            <p className="text-[11px] text-slate-500 mt-1">تاريخ التقرير: {currentDate}</p>
            <p className="text-[10px] text-slate-400 font-mono">إجمالي العهد: {assets.length} أصل</p>
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className="text-center mb-6">
          <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
            جدول كشف الأصول والمعدات والمسؤوليات
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            بيانات تفصيلية تشمل كود الأصل، اسمه، حالته التشغيلية، والموظف المسؤول الحالي
          </p>
        </div>

        {/* Assets Summary Badges */}
        <div className="grid grid-cols-4 gap-3 mb-6 p-3 bg-slate-50 rounded-xl border border-slate-200 text-center text-xs">
          <div>
            <span className="text-[10px] text-slate-500 block">إجمالي الأصول</span>
            <span className="font-extrabold text-slate-900 text-sm">{assets.length}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">بعهدة جهة</span>
            <span className="font-extrabold text-emerald-600 text-sm">
              {assets.filter((a) => getAssetCustodyStatus(a) !== 'available_inventory').length}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">متوفرة بالمخزن</span>
            <span className="font-extrabold text-blue-600 text-sm">
              {assets.filter(isAssetAssignable).length}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">تحت الصيانة</span>
            <span className="font-extrabold text-amber-600 text-sm">
              {assets.filter((a) => a.status === 'maintenance').length}
            </span>
          </div>
        </div>

        {/* Main Required A4 Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-end border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white font-bold border border-slate-900">
                <th className="py-2.5 px-3 text-center w-10 border-e border-slate-800">#</th>
                <th className="py-2.5 px-3 border-e border-slate-800">كود الأصل (Asset Tag)</th>
                <th className="py-2.5 px-3 border-e border-slate-800">اسم الأصل والموديل</th>
                <th className="py-2.5 px-3 border-e border-slate-800 text-center">حالة الحيازة</th>
                <th className="py-2.5 px-3">الجهة الحالية</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 border border-slate-200">
              {assets.map((asset, index) => {
                const br = branches.find((b) => b.id === asset.branchId);
                const custodyStatus = getAssetCustodyStatus(asset);
                const holderName = getCurrentHolderName(asset, employees, branches, departments, language);

                return (
                  <tr
                    key={asset.id}
                    className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                  >
                    <td className="py-2 px-3 text-center font-mono text-slate-400 border-e border-slate-200 text-[11px]">
                      {index + 1}
                    </td>
                    <td className="py-2 px-3 border-e border-slate-200">
                      <span className="font-mono font-extrabold text-slate-900 block text-xs">
                        {asset.assetTag}
                      </span>
                      {asset.serialNumber && (
                        <span className="text-[10px] text-slate-400 font-mono block">
                          S/N: {asset.serialNumber}
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3 border-e border-slate-200">
                      <span className="font-bold text-slate-900 block">{asset.name}</span>
                      <span className="text-[10px] text-slate-500">
                        {asset.manufacturer} {asset.model ? `• ${asset.model}` : ''}
                      </span>
                    </td>
                    <td className="py-2 px-3 border-e border-slate-200 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${getCustodyStatusClass(custodyStatus)}`}
                      >
                        {custodyStatusLabels[custodyStatus]}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <div>
                        <span className="font-bold text-slate-900 block text-xs">{holderName}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {br ? br.nameAr : '-'}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Signatures */}
        <div className="mt-12 pt-6 border-t border-slate-200 grid grid-cols-2 gap-8 text-xs text-slate-700">
          <div>
            <p className="font-bold mb-8">إعداد مسؤول تقنية المعلومات:</p>
            <div className="border-b border-dashed border-slate-300 w-48 mb-2"></div>
            <p className="text-[11px] text-slate-500">التوقيع والتاريخ</p>
          </div>
          <div className="text-end">
            <p className="font-bold mb-8">اعتماد مدير الإدارة:</p>
            <div className="border-b border-dashed border-slate-300 w-48 ms-auto mb-2"></div>
            <p className="text-[11px] text-slate-500">التوقيع والتاريخ</p>
          </div>
        </div>

        {/* System Watermark */}
        <div className="mt-8 text-center text-[10px] text-slate-400 font-mono">
          تم استخراج هذا التقرير آلياً من Asset
        </div>
      </div>
    </div>
  );
};
