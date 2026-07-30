import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DataTable, Column } from '../components/common/DataTable';
import { Asset } from '../types';
import { ShieldAlert, AlertTriangle, Clock, CheckCircle2, PhoneCall } from 'lucide-react';

interface WarrantiesPageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

export const WarrantiesPage: React.FC<WarrantiesPageProps> = ({ onNavigate }) => {
  const { t, assets, vendors } = useApp();

  const [timeFilter, setTimeFilter] = useState<'all' | 'expired' | '30' | '60' | '90'>('all');

  const now = new Date();

  const filteredAssets = assets.filter((a) => {
    if (!a.warrantyExpiryDate) return false;
    const exp = new Date(a.warrantyExpiryDate);
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 3600 * 24));

    if (timeFilter === 'expired') return diffDays <= 0;
    if (timeFilter === '30') return diffDays > 0 && diffDays <= 30;
    if (timeFilter === '60') return diffDays > 0 && diffDays <= 60;
    if (timeFilter === '90') return diffDays > 0 && diffDays <= 90;
    return true;
  });

  const columns: Column<Asset>[] = [
    {
      key: 'assetTag',
      header: t.assetTag,
      sortable: true,
      render: (a) => (
        <div>
          <span className="font-mono font-bold text-slate-900 block">{a.assetTag}</span>
          <span className="text-[10px] text-slate-400 font-mono">{a.serialNumber}</span>
        </div>
      ),
    },
    {
      key: 'name',
      header: t.assetName,
      render: (a) => (
        <div>
          <span className="font-bold text-slate-900 block">{a.name}</span>
          <span className="text-[11px] text-slate-500">{a.manufacturer}</span>
        </div>
      ),
    },
    {
      key: 'vendor',
      header: t.vendor,
      render: (a) => {
        const v = vendors.find((v) => v.id === a.vendorId);
        return <span className="text-xs text-slate-700">{v?.name || '-'}</span>;
      },
    },
    {
      key: 'warrantyExpiryDate',
      header: t.warrantyExpiry,
      sortable: true,
      render: (a) => {
        const exp = new Date(a.warrantyExpiryDate);
        const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 3600 * 24));

        let badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        let text = `متبقي ${diffDays} يوماً`;

        if (diffDays <= 0) {
          badgeColor = 'bg-rose-50 text-rose-700 border-rose-200';
          text = 'منتهي الضمان';
        } else if (diffDays <= 30) {
          badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
          text = `تنتهي في ${diffDays} يوماً`;
        }

        return (
          <div className="space-y-1">
            <span className="font-mono font-bold text-slate-900 block">{a.warrantyExpiryDate}</span>
            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeColor}`}>
              {text}
            </span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: t.actions,
      render: (a) => (
        <button
          onClick={() => onNavigate('/assets/detail', a.id)}
          className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          طلب دهم المورد
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Time Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setTimeFilter('all')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
            timeFilter === 'all' ? 'bg-slate-900 text-white font-bold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          جميع الأجهزة ({assets.length})
        </button>

        <button
          onClick={() => setTimeFilter('expired')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
            timeFilter === 'expired' ? 'bg-slate-900 text-white font-bold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {t.expired}
        </button>

        <button
          onClick={() => setTimeFilter('30')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
            timeFilter === '30' ? 'bg-slate-900 text-white font-bold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {t.expiring30}
        </button>

        <button
          onClick={() => setTimeFilter('60')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
            timeFilter === '60' ? 'bg-slate-900 text-white font-bold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {t.expiring60}
        </button>

        <button
          onClick={() => setTimeFilter('90')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
            timeFilter === '90' ? 'bg-slate-900 text-white font-bold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {t.expiring90}
        </button>
      </div>

      <DataTable
        title={t.warranties}
        subtitle="متابعة عقود الضمان والدعم الفني للموردين"
        data={filteredAssets}
        columns={columns}
        searchFields={['assetTag', 'name', 'serialNumber', 'manufacturer']}
        exportFileName="warranty-report"
      />
    </div>
  );
};
