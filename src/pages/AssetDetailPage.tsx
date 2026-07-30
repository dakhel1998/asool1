import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Badge } from '../components/common/Badge';
import { QRCodeView, BarcodeView } from '../components/common/QRCodeView';
import { PrintableHandover } from '../components/common/PrintableHandover';
import { Employee, HandoverRecord } from '../types';
import {
  Laptop,
  ArrowLeft,
  Calendar,
  Building,
  UserCheck,
  ShieldCheck,
  Wrench,
  FileText,
  History,
  QrCode,
  DollarSign,
  Tag,
  PenSquare,
  Trash2,
  Share2,
  Printer,
  ChevronRight,
} from 'lucide-react';
import {
  custodyStatusLabels,
  getAssetCustodyStatus,
  getAssetHolderType,
  getCurrentHolderName,
  holderTypeLabels,
  isAssetAssignable,
} from '../utils/assetCustody';

interface AssetDetailPageProps {
  assetId: string;
  onNavigate: (path: string, paramId?: string) => void;
}

export const AssetDetailPage: React.FC<AssetDetailPageProps> = ({ assetId, onNavigate }) => {
  const {
    t,
    language,
    assets,
    employees,
    branches,
    departments,
    vendors,
    timelines,
    handovers,
    deleteAsset,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'handovers' | 'specs'>('details');
  const [previewHandover, setPreviewHandover] = useState<{
    handover: HandoverRecord;
    employee: Employee;
  } | null>(null);

  const asset = assets.find((a) => a.id === assetId);

  if (!asset) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">لم يتم العثور على الأصل</h2>
        <button
          onClick={() => onNavigate('/assets')}
          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
        >
          العودة لقائمة الأصول
        </button>
      </div>
    );
  }

  const branch = branches.find((b) => b.id === asset.branchId);
  const dept = departments.find((d) => d.id === asset.departmentId);
  const vendor = vendors.find((v) => v.id === asset.vendorId);
  const custodyStatus = getAssetCustodyStatus(asset);
  const holderType = getAssetHolderType(asset);
  const currentHolderName = getCurrentHolderName(asset, employees, branches, departments, language);

  const assetTimelines = timelines.filter((tl) => tl.assetId === asset.id);
  const assetHandovers = handovers.filter((h) => h.assetId === asset.id);

  if (previewHandover) {
    return (
      <PrintableHandover
        asset={asset}
        employee={previewHandover.employee}
        handover={previewHandover.handover}
        onClose={() => setPreviewHandover(null)}
      />
    );
  }

  // Warranty Days Left
  const warrantyDaysLeft = asset.warrantyExpiryDate
    ? Math.ceil((new Date(asset.warrantyExpiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24))
    : 0;

  const handleDelete = () => {
    if (confirm('هل أنت تأكد من إلغاء وحذف هذا الأصل من النظام؟')) {
      deleteAsset(asset.id);
      onNavigate('/assets');
    }
  };

  const handlePrintBarcode = () => {
    const printWindow = window.open('', '_blank', 'width=420,height=360');
    if (!printWindow) {
      alert('تعذر فتح نافذة الطباعة. يرجى السماح بالنوافذ المنبثقة ثم المحاولة مرة أخرى.');
      return;
    }

    const escapeHtml = (value: string) =>
      value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const barcodeBars = Array.from({ length: 34 })
      .map((_, index) => {
        const width = index % 3 === 0 ? 4 : index % 5 === 0 ? 3 : 1.5;
        const height = index % 7 === 0 ? 42 : 50;
        return `<span style="display:block;width:${width}px;height:${height}px;background:#0f172a;"></span>`;
      })
      .join('');

    printWindow.document.write(`
      <!doctype html>
      <html lang="ar" dir="rtl">
        <head>
          <meta charset="utf-8" />
          <title>طباعة باركود ${escapeHtml(asset.assetTag)}</title>
          <style>
            @page { size: 70mm 38mm; margin: 4mm; }
            * { box-sizing: border-box; }
            body {
              margin: 0;
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              background: #ffffff;
              color: #0f172a;
              font-family: Arial, Tahoma, sans-serif;
            }
            .label {
              width: 62mm;
              min-height: 30mm;
              border: 1px solid #0f172a;
              border-radius: 6px;
              padding: 7px 8px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 5px;
              page-break-inside: avoid;
            }
            .asset-name {
              width: 100%;
              font-size: 9px;
              font-weight: 700;
              text-align: center;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .barcode {
              direction: ltr;
              height: 52px;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 2px;
            }
            .asset-tag {
              font-family: Consolas, "Courier New", monospace;
              font-size: 12px;
              font-weight: 800;
              letter-spacing: 1px;
            }
            .serial {
              font-family: Consolas, "Courier New", monospace;
              font-size: 8px;
              color: #475569;
            }
            @media print {
              body { min-height: auto; }
            }
          </style>
        </head>
        <body>
          <div class="label">
            <div class="asset-name">${escapeHtml(asset.name)}</div>
            <div class="barcode" aria-label="${escapeHtml(asset.assetTag)}">${barcodeBars}</div>
            <div class="asset-tag">${escapeHtml(asset.assetTag)}</div>
            ${asset.serialNumber ? `<div class="serial">${escapeHtml(asset.serialNumber)}</div>` : ''}
          </div>
          <script>
            window.onload = function () {
              window.focus();
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('/assets')}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition-colors"
        >
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          {t.allAssets}
        </button>

        <div className="flex items-center gap-2">
          {isAssetAssignable(asset) && (
            <button
              onClick={() => onNavigate('/handover/checkout', asset.id)}
              className="px-3.5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
            >
              <UserCheck className="w-4 h-4" />
              {t.checkOut}
            </button>
          )}

          {asset.status === 'in_use' && (
            <button
              onClick={() => onNavigate('/handover/checkin', asset.id)}
              className="px-3.5 py-2 text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all flex items-center gap-1.5"
            >
              {t.checkIn}
            </button>
          )}

          <button
            onClick={() => onNavigate('/assets/edit', asset.id)}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            title={t.edit}
          >
            <PenSquare className="w-4 h-4" />
          </button>

          <button
            onClick={handleDelete}
            className="p-2 rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 transition-colors"
            title={t.delete}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Asset Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-start gap-4">
            {asset.imageUrl ? (
              <img
                src={asset.imageUrl}
                alt={asset.name}
                className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-2xs"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                <Laptop className="w-10 h-10" />
              </div>
            )}

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                  {asset.assetTag}
                </span>
                <Badge type="status" value={asset.status} />
                <Badge type="condition" value={asset.condition} label={`الحالة: ${asset.condition}`} />
              </div>

              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{asset.name}</h1>
              <p className="text-xs text-slate-500 font-mono">
                {asset.manufacturer} • {asset.model} • S/N: {asset.serialNumber}
              </p>
            </div>
          </div>

          {/* Quick Price & Location Box */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-end space-y-1 self-stretch sm:self-auto min-w-[200px]">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">سعر الشراء</span>
            <div className="text-lg font-bold text-slate-900 font-mono">
              {asset.purchasePrice?.toLocaleString()} {t.currencySar}
            </div>
            <span className="text-xs text-slate-500 block">
              {branch ? (language === 'ar' ? branch.nameAr : branch.nameEn) : ''} • {asset.location}
            </span>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'details' ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            التفاصيل العامة
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'timeline' ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            سجل الأصل (Git History) ({assetTimelines.length})
          </button>
          <button
            onClick={() => setActiveTab('handovers')}
            className={`px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'handovers' ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            محاضر التسليم ({assetHandovers.length})
          </button>
        </div>

        {/* Tab 1: Details */}
        {activeTab === 'details' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
            {/* Left Specs */}
            <div className="lg:col-span-2 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">الجهة الحالية</span>
                  <div className="font-bold text-slate-900">
                    {currentHolderName}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono block">
                    {holderTypeLabels[holderType]} • {custodyStatusLabels[custodyStatus]}
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">{t.branch} والفرع</span>
                  <div className="font-bold text-slate-900">
                    {branch ? (language === 'ar' ? branch.nameAr : branch.nameEn) : '-'}
                  </div>
                  <span className="text-[10px] text-slate-500 block">
                    القسم: {dept ? (language === 'ar' ? dept.nameAr : dept.nameEn) : '-'}
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">{t.purchaseDate} والمورد</span>
                  <div className="font-bold text-slate-900">{asset.purchaseDate}</div>
                  <span className="text-[10px] text-slate-500 block">المورد: {vendor?.name || '-'}</span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">{t.warrantyExpiry}</span>
                  <div className="font-bold text-slate-900">{asset.warrantyExpiryDate}</div>
                  <span
                    className={`text-[10px] font-bold block ${
                      warrantyDaysLeft > 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {warrantyDaysLeft > 0 ? `متبقي ${warrantyDaysLeft} يوماً` : 'منتهي الضمان'}
                  </span>
                </div>
              </div>

              {/* Technical Specifications */}
              {asset.specifications && Object.keys(asset.specifications).length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">{t.specifications}</h3>
                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                    <table className="w-full text-start">
                      <tbody className="divide-y divide-slate-100">
                        {Object.entries(asset.specifications).map(([k, v]) => (
                          <tr key={k} className="hover:bg-slate-50">
                            <td className="p-3 font-semibold text-slate-500 w-1/3 bg-slate-50/50">{k}</td>
                            <td className="p-3 font-medium text-slate-900">{v}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Notes */}
              {asset.notes && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-700 space-y-1">
                  <span className="font-bold text-slate-900 block">{t.notes}:</span>
                  <p className="leading-relaxed text-slate-600">{asset.notes}</p>
                </div>
              )}
            </div>

            {/* Right: QR Code & Barcode Card */}
            <div className="space-y-4">
              <QRCodeView
                value={asset.assetTag}
                size={140}
                label={asset.assetTag}
                subLabel={asset.serialNumber}
              />
              <div className="flex items-stretch gap-2">
                <div className="flex-1">
                  <BarcodeView value={asset.assetTag} />
                </div>
                <button
                  type="button"
                  onClick={handlePrintBarcode}
                  title="طباعة الباركود"
                  className="w-11 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors flex items-center justify-center"
                >
                  <Printer className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Timeline History (Git-like timeline) */}
        {activeTab === 'timeline' && (
          <div className="pt-2 space-y-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              سجل التغييرات والعمليات للأصل (Audit Timeline)
            </h3>

            <div className="relative border-s-2 border-slate-200 ms-3 space-y-6">
              {assetTimelines.map((tl) => (
                <div key={tl.id} className="relative ps-6 group">
                  <div className="absolute -start-[7px] top-0 w-3 h-3 rounded-full bg-slate-900 border-2 border-white ring-2 ring-slate-200" />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">
                        {language === 'ar' ? tl.titleAr : tl.titleEn}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{tl.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {language === 'ar' ? tl.descriptionAr : tl.descriptionEn}
                    </p>
                    <div className="text-[10px] text-slate-400">بواسطة: {tl.performedBy}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Handovers */}
        {activeTab === 'handovers' && (
          <div className="pt-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">محاضر التسليم والاستلام الموثقة</h3>
            {assetHandovers.length > 0 ? (
              <div className="space-y-3">
                {assetHandovers.map((h) => {
                  const handoverEmployee = employees.find((e) => e.id === h.employeeId);

                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => {
                        if (handoverEmployee) {
                          setPreviewHandover({ handover: h, employee: handoverEmployee });
                        }
                      }}
                      className="w-full text-start p-4 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/80 text-xs space-y-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-300"
                    >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-slate-900">{h.handoverNumber}</span>
                      <span className="text-[10px] text-slate-500">{h.date}</span>
                    </div>
                    <div className="text-slate-700">المستلم: {h.signedByName}</div>
                    {h.signatureDataUrl && (
                      <div className="pt-2">
                        <span className="text-[10px] text-slate-400 block mb-1">التوقيع الإلكتروني الموثق:</span>
                        <img src={h.signatureDataUrl} alt="التوقيع" className="h-10 border border-slate-200 rounded-md bg-white" />
                      </div>
                    )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-slate-400 text-xs py-8 text-center">لا توجد محاضر تسليم مسبقة لهذا الأصل</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
