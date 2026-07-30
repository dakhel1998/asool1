import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DataTable, Column } from '../components/common/DataTable';
import { Accessory } from '../types';
import { Layers, Plus, Package } from 'lucide-react';

interface AccessoriesPageProps {
  onNavigate: (path: string, paramId?: string) => void;
}

export const AccessoriesPage: React.FC<AccessoriesPageProps> = ({ onNavigate }) => {
  const { t, accessories, addAccessory, branches } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'mouse' | 'keyboard' | 'charger' | 'bag' | 'hdmi' | 'dock' | 'other'>('mouse');
  const [manufacturer, setManufacturer] = useState('');
  const [totalQuantity, setTotalQuantity] = useState(10);
  const [unitCost, setUnitCost] = useState(150);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    addAccessory({
      name,
      category,
      manufacturer,
      totalQuantity: Number(totalQuantity),
      availableQuantity: Number(totalQuantity),
      branchId: branches[0]?.id || '',
      unitCost: Number(unitCost),
    });

    setShowAddModal(false);
    setName('');
  };

  const columns: Column<Accessory>[] = [
    {
      key: 'name',
      header: 'اسم الملحق / المعدة',
      sortable: true,
      render: (a) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-slate-900 block">{a.name}</span>
            <span className="text-[10px] text-slate-400">{a.manufacturer}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: t.category,
      render: (a) => <span className="text-xs uppercase font-medium text-slate-700">{a.category}</span>,
    },
    {
      key: 'quantity',
      header: 'الكمية والمخزون',
      render: (a) => (
        <div className="space-y-1">
          <span className="font-bold text-xs text-slate-900 block">
            {a.availableQuantity} متوفر من {a.totalQuantity}
          </span>
          <span className="text-[10px] text-slate-400">مُسلم: {a.totalQuantity - a.availableQuantity}</span>
        </div>
      ),
    },
    {
      key: 'unitCost',
      header: 'تكلفة القطعة',
      sortable: true,
      render: (a) => (
        <span className="font-mono text-xs font-semibold text-slate-900">
          {a.unitCost.toLocaleString()} {t.currencySar}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <DataTable
        title={t.accessories}
        subtitle="إدارة الملحقات والمعدات الطرفية (ماوس، كيبورد، شواحن، قواعد توصيل)"
        data={accessories}
        columns={columns}
        searchFields={['name', 'manufacturer', 'category']}
        exportFileName="accessories-inventory"
        primaryAction={{
          label: 'إضافة ملحق جديد',
          onClick: () => setShowAddModal(true),
          icon: <Plus className="w-4 h-4" />,
        }}
      />

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">إضافة ملحق جديد للمخزن</h3>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">اسم الملحق *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="مثال: Logitech MX Master 3S Wireless"
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">الفئة</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="mouse">فأرة (Mouse)</option>
                  <option value="keyboard">لوحة مفاتيح (Keyboard)</option>
                  <option value="dock">قاعدة توصيل (Dock)</option>
                  <option value="charger">شاحن (Charger)</option>
                  <option value="hdmi">مُحول / HDMI</option>
                  <option value="bag">حقيبة (Bag)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">الشركة المصنعة</label>
                <input
                  type="text"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">الكمية الإجمالية</label>
                <input
                  type="number"
                  value={totalQuantity}
                  onChange={(e) => setTotalQuantity(Number(e.target.value))}
                  className="w-full text-xs font-mono p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">سعر القطعة (SAR)</label>
                <input
                  type="number"
                  value={unitCost}
                  onChange={(e) => setUnitCost(Number(e.target.value))}
                  className="w-full text-xs font-mono p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
              >
                حفظ البيانات
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
