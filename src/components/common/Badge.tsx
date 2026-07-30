import React from 'react';
import { AssetStatus, ConditionRating, MaintenancePriority, MaintenanceStatus } from '../../types';
import { useApp } from '../../context/AppContext';

interface BadgeProps {
  type: 'status' | 'condition' | 'priority' | 'maint_status' | 'custom';
  value: string;
  label?: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ type, value, label, className = '' }) => {
  const { t } = useApp();

  let colorClasses = 'bg-slate-100 text-slate-700 border-slate-200';
  let text = label || value;

  if (type === 'status') {
    switch (value as AssetStatus) {
      case 'available':
        colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
        text = label || t.status_available;
        break;
      case 'in_use':
        colorClasses = 'bg-blue-50 text-blue-700 border-blue-200/80';
        text = label || t.status_in_use;
        break;
      case 'maintenance':
        colorClasses = 'bg-amber-50 text-amber-700 border-amber-200/80';
        text = label || t.status_maintenance;
        break;
      case 'retired':
        colorClasses = 'bg-slate-100 text-slate-600 border-slate-200';
        text = label || t.status_retired;
        break;
      case 'lost':
        colorClasses = 'bg-rose-50 text-rose-700 border-rose-200/80';
        text = label || t.status_lost;
        break;
      case 'reserved':
        colorClasses = 'bg-purple-50 text-purple-700 border-purple-200/80';
        text = label || t.status_reserved;
        break;
    }
  } else if (type === 'condition') {
    switch (value as ConditionRating) {
      case 'new':
      case 'excellent':
        colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
        break;
      case 'good':
        colorClasses = 'bg-sky-50 text-sky-700 border-sky-200/80';
        break;
      case 'fair':
        colorClasses = 'bg-amber-50 text-amber-700 border-amber-200/80';
        break;
      case 'poor':
      case 'damaged':
        colorClasses = 'bg-rose-50 text-rose-700 border-rose-200/80';
        break;
    }
  } else if (type === 'priority') {
    switch (value as MaintenancePriority) {
      case 'low':
        colorClasses = 'bg-slate-100 text-slate-700 border-slate-200';
        text = label || t.prio_low;
        break;
      case 'medium':
        colorClasses = 'bg-sky-50 text-sky-700 border-sky-200';
        text = label || t.prio_medium;
        break;
      case 'high':
        colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
        text = label || t.prio_high;
        break;
      case 'critical':
        colorClasses = 'bg-rose-100 text-rose-800 border-rose-300 font-semibold animate-pulse';
        text = label || t.prio_critical;
        break;
    }
  } else if (type === 'maint_status') {
    switch (value as MaintenanceStatus) {
      case 'open':
        colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case 'in_progress':
        colorClasses = 'bg-blue-50 text-blue-700 border-blue-200';
        break;
      case 'waiting_parts':
        colorClasses = 'bg-purple-50 text-purple-700 border-purple-200';
        break;
      case 'completed':
        colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case 'cancelled':
        colorClasses = 'bg-slate-100 text-slate-600 border-slate-200';
        break;
    }
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClasses} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70 me-1.5"></span>
      {text}
    </span>
  );
};
