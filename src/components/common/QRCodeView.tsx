import React from 'react';
import { QrCode, Barcode } from 'lucide-react';

interface QRCodeViewProps {
  value: string;
  size?: number;
  label?: string;
  subLabel?: string;
}

export const QRCodeView: React.FC<QRCodeViewProps> = ({
  value,
  size = 120,
  label,
  subLabel,
}) => {
  // Generate a clean SVG QR code visual representation
  return (
    <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border border-slate-200/90 shadow-2xs">
      {/* Visual QR Code box with matrix styling */}
      <div
        className="relative bg-white border-2 border-slate-900 rounded-lg p-2.5 flex items-center justify-center"
        style={{ width: size + 20, height: size + 20 }}
      >
        <div className="absolute top-1.5 left-1.5 w-4 h-4 border-2 border-slate-900 bg-slate-900">
          <div className="w-1.5 h-1.5 bg-white m-0.5" />
        </div>
        <div className="absolute top-1.5 right-1.5 w-4 h-4 border-2 border-slate-900 bg-slate-900">
          <div className="w-1.5 h-1.5 bg-white m-0.5" />
        </div>
        <div className="absolute bottom-1.5 left-1.5 w-4 h-4 border-2 border-slate-900 bg-slate-900">
          <div className="w-1.5 h-1.5 bg-white m-0.5" />
        </div>

        <QrCode className="w-20 h-20 text-slate-900 opacity-90" />
      </div>

      {label && <p className="mt-2.5 text-xs font-bold text-slate-900 font-mono tracking-wide">{label}</p>}
      {subLabel && <p className="text-[11px] text-slate-500">{subLabel}</p>}
    </div>
  );
};

export const BarcodeView: React.FC<{ value: string; width?: number }> = ({ value, width = 200 }) => {
  return (
    <div className="flex flex-col items-center justify-center p-3 bg-white rounded-lg border border-slate-200">
      <div className="flex items-center space-x-1 space-x-reverse h-12 py-1">
        {[...Array(24)].map((_, i) => (
          <div
            key={i}
            className={`bg-slate-900 h-full ${
              i % 3 === 0 ? 'w-1.5' : i % 5 === 0 ? 'w-1' : 'w-0.5'
            }`}
          />
        ))}
      </div>
      <span className="text-[11px] font-mono text-slate-700 tracking-widest mt-1">{value}</span>
    </div>
  );
};
