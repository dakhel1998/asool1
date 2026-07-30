import React from 'react';
import { Asset, Employee, HandoverRecord } from '../../types';
import { QRCodeView, BarcodeView } from './QRCodeView';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Printer, CheckCircle2 } from 'lucide-react';

interface PrintableHandoverProps {
  asset: Asset;
  employee?: Employee;
  handover: HandoverRecord;
  onClose?: () => void;
}

export const PrintableHandover: React.FC<PrintableHandoverProps> = ({
  asset,
  employee,
  handover,
  onClose,
}) => {
  const { t, branches, departments } = useApp();

  const branch = branches.find((b) => b.id === asset.branchId);
  const dept = departments.find((d) => d.id === asset.departmentId);
  const isCheckin = handover.type === 'checkin';
  const recipientName = employee?.nameAr || handover.recipientName || handover.signedByName || 'الجهة المستلمة';
  const recipientCode = employee?.employeeId || handover.recipientType || '-';
  const recipientTitle = employee?.jobTitleAr || handover.recipientResponsibleName || '-';
  const recipientEmail = employee?.email || '-';
  const recipientPhone = employee?.phone || '-';
  const recipientKindText = employee ? 'الموظف' : 'الجهة';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="print-shell bg-slate-100 min-h-screen p-4 sm:p-8 flex flex-col items-center justify-center">
      {/* Top action bar */}
      <div className="w-full max-w-3xl mb-4 flex items-center justify-between print:hidden">
        <button
          onClick={onClose}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs"
        >
          &rarr; العودة للخلف
        </button>
        <button
          onClick={handlePrint}
          className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-md flex items-center gap-2"
        >
          <Printer className="w-4 h-4" />
          طباعة المحضر أو حفظ PDF
        </button>
      </div>

      {/* Printable Sheet */}
      <div
        id="printable-area"
        className="print-root w-full max-w-3xl bg-white border border-slate-200 shadow-xl rounded-2xl p-8 sm:p-12 text-slate-900 font-sans leading-relaxed print:shadow-none print:border-none print:p-0"
      >
        {/* Document Header with Logo & Official Letterhead */}
        <div className="flex items-center justify-between border-b-2 border-slate-900 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
                IT
              </div>
              <span className="font-extrabold text-lg text-slate-900 tracking-tight">
                {t.appName}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">إدارة تقنية المعلومات والأنظمة المؤسسية</p>
          </div>

          <div className="text-end">
            <div className="inline-block px-3 py-1 bg-slate-100 border border-slate-300 rounded-md text-xs font-mono font-bold">
              {handover.handoverNumber}
            </div>
            {handover.operationNumber && (
              <p className="text-[11px] text-slate-500 mt-1">رقم العملية: {handover.operationNumber}</p>
            )}
            <p className="text-[11px] text-slate-500 mt-1">تاريخ الإصدار: {handover.date}</p>
          </div>
        </div>

        {/* Title */}
        <div className="text-center my-6">
          <h1 className="text-xl font-extrabold text-slate-900 underline decoration-slate-300 underline-offset-8">
            {isCheckin
              ? 'محضر استلام عهدة تقنية معلومات من موظف (IT Asset Return Receipt)'
              : 'محضر تسليم عهدة تقنية معلومات (IT Asset Handover Receipt)'}
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            {isCheckin
              ? `تم تحرير هذا المحضر لإثبات استلام الأصل والملحقات من ${recipientKindText} وإغلاق العهدة المرتبطة به رسميًا.`
              : `تم تحرير هذا المحضر لإثبات تسليم المعدات المبينة أدناه إلى ${recipientKindText} المذكورة كعهدة مسؤولة.`}
          </p>
        </div>

        {/* Two Columns: Employee & Branch Info */}
        <div className="grid grid-cols-2 gap-6 my-6 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-xs">
          <div className="space-y-1.5">
            <span className="font-bold text-slate-500 uppercase tracking-wider text-[11px]">بيانات المستلم</span>
            <div className="font-bold text-sm text-slate-900">{recipientName}</div>
            <div><span className="text-slate-500">الرقم / النوع:</span> <span className="font-mono font-semibold">{recipientCode}</span></div>
            <div><span className="text-slate-500">المسمى / المسؤول:</span> {recipientTitle}</div>
            <div><span className="text-slate-500">البريد الإلكتروني:</span> {recipientEmail}</div>
          </div>

          <div className="space-y-1.5 border-s border-slate-200 ps-6">
            <span className="font-bold text-slate-500 uppercase tracking-wider text-[11px]">بيانات الموقع والفرع</span>
            <div className="font-bold text-sm text-slate-900">{branch?.nameAr}</div>
            <div><span className="text-slate-500">القسم / الإدارة:</span> {dept?.nameAr}</div>
            <div><span className="text-slate-500">الغرفة / المكتب:</span> {asset.location}</div>
            <div><span className="text-slate-500">رقم التواصل:</span> {recipientPhone}</div>
          </div>
        </div>

        {/* Asset Specifications Box */}
        <div className="my-6">
          <h3 className="text-xs font-bold text-slate-900 mb-2 uppercase tracking-wider">تفاصيل الأصل والمواصفات الفنية</h3>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-xs text-start">
              <tbody className="divide-y divide-slate-100">
                <tr className="bg-slate-50">
                  <td className="p-3 font-semibold text-slate-600 w-1/3">كود الأصل (Asset Tag)</td>
                  <td className="p-3 font-bold font-mono text-slate-900">{asset.assetTag}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-600">اسم الجهاز والموديل</td>
                  <td className="p-3 font-medium text-slate-900">{asset.name}</td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="p-3 font-semibold text-slate-600">الرقم التسلسلي (Serial Number)</td>
                  <td className="p-3 font-mono text-slate-900 font-bold">{asset.serialNumber}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-600">الشركة المصنعة / الفئة</td>
                  <td className="p-3 text-slate-900">{asset.manufacturer} - {asset.category}</td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="p-3 font-semibold text-slate-600">{isCheckin ? 'حالة الجهاز وقت الاستلام' : 'حالة الجهاز وقت التسليم'}</td>
                  <td className="p-3 text-slate-900 font-semibold">{asset.condition}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-600">الملحقات المرفقة</td>
                  <td className="p-3 text-slate-900">
                    {handover.includedAccessories?.length
                      ? handover.includedAccessories.join(' ، ')
                      : 'شاحن أصل وحقيبة'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Terms & Acknowledgment */}
        <div className="my-6 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-[11px] text-slate-700 space-y-2">
          <div className="font-bold text-slate-900 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-slate-900" />
            {isCheckin ? 'إقرار استلام وإغلاق عهدة:' : 'تعهد وإقرار واستلام العهدة:'}
          </div>
          {isCheckin ? (
            <ul className="list-disc list-inside space-y-1 leading-relaxed text-slate-600">
              <li>تم استلام الأصل من الموظف المذكور وإغلاق العهدة المرتبطة به في النظام.</li>
              <li>سبب الاستلام: {handover.returnReason || '-'}</li>
              <li>وجهة الأصل بعد الاستلام: {handover.returnDestination || 'inventory'}</li>
              <li>الملاحظات: {handover.notes || '-'}</li>
            </ul>
          ) : (
            <ul className="list-disc list-inside space-y-1 leading-relaxed text-slate-600">
              <li>أقر أنا الموظف المذكور أعلاه باستلام الجهاز والملحقات الموضحة بحالة سليمة وجاهزة للاستخدام.</li>
              <li>أتعهد بالمحافظة على العهدة واستخدامها فقط لأغراض العمل الرسمية وطبقاً لسياسات الأمان والحماية بالشركة.</li>
              <li>أتعهد بعدم نقل أو تسليم العهدة لموظف آخر إلا بعلم وإجراء رسمي من إدارة تقنية المعلومات.</li>
              <li>في حال ترك العمل أو الانتقال، ألتزم بإعادة كافة العهد المسلمة لي بحالة جيدة.</li>
            </ul>
          )}
        </div>

        {/* Signatures & Barcode */}
        <div className="grid grid-cols-2 gap-8 my-8 pt-4 border-t border-slate-200">
          {/* IT Manager / Issuer */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-700">توقيع مسؤول تقنية المعلومات (IT)</div>
            <div className="text-xs text-slate-600">الاسم: {handover.issuedByName}</div>
            <div className="h-20 border border-slate-200 rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center">
              {handover.receiverSignatureDataUrl ? (
                <img src={handover.receiverSignatureDataUrl} alt="توقيع مسؤول الاستلام" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-xs text-slate-400 font-mono">[ختم وتوقيع قسم IT]</span>
              )}
            </div>
          </div>

          {/* Employee Signature */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-700">توقيع الموظف المستلم</div>
            <div className="text-xs text-slate-600">الاسم: {recipientName}</div>
            <div className="h-20 border border-slate-200 rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center">
              {handover.signatureDataUrl ? (
                <img src={handover.signatureDataUrl} alt="توقيع الموظف" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-xs text-slate-400 font-mono">[التوقيع الإلكتروني]</span>
              )}
            </div>
          </div>
        </div>

        {/* Footer Barcodes */}
        <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <div>نظام IT Asset Management - وثيقة رسمية مؤتمتة</div>
          <div className="flex items-center gap-3">
            <BarcodeView value={asset.assetTag} />
            <QRCodeView value={asset.assetTag} size={50} />
          </div>
        </div>
      </div>
    </div>
  );
};
