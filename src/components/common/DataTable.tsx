import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Download,
  Printer,
  Eye,
  Check,
  X,
  BookmarkPlus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  hiddenDefault?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchFields?: (keyof T)[];
  title?: string;
  subtitle?: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  secondaryActions?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  }[];
  onPrint?: () => void;
  printLabel?: string;
  filterComponent?: React.ReactNode;
  onRowClick?: (item: T) => void;
  exportFileName?: string;
  showExport?: boolean;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchFields,
  title,
  subtitle,
  primaryAction,
  secondaryActions = [],
  onPrint,
  printLabel,
  filterComponent,
  onRowClick,
  exportFileName = 'export-data',
  showExport = true,
}: DataTableProps<T>) {
  const { t, language, addSavedFilter, savedFilters } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    columns.forEach((col) => {
      initial[col.key] = !col.hiddenDefault;
    });
    return initial;
  });

  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filterSaveName, setFilterSaveName] = useState('');
  const [showSaveFilterModal, setShowSaveFilterModal] = useState(false);

  // Sorting
  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  // Filtered & Sorted Data
  const processedData = useMemo(() => {
    let result = [...data];

    // Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((item) => {
        if (searchFields && searchFields.length > 0) {
          return searchFields.some((field) => {
            const val = item[field];
            return val ? String(val).toLowerCase().includes(query) : false;
          });
        }
        // Fallback search across all properties
        return Object.values(item).some((val) =>
          val ? String(val).toLowerCase().includes(query) : false
        );
      });
    }

    // Sort
    if (sortKey) {
      result.sort((a: any, b: any) => {
        const valA = a[sortKey] ?? '';
        const valB = b[sortKey] ?? '';

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortOrder === 'asc' ? valA - valB : valB - valA;
        }

        return sortOrder === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    return result;
  }, [data, searchQuery, searchFields, sortKey, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(processedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, currentPage, pageSize]);

  // Export CSV / Excel
  const handleExportCSV = () => {
    if (!data.length) return;
    const activeCols = columns.filter((col) => visibleColumns[col.key]);
    const headers = activeCols.map((c) => c.header).join(',');

    const rows = processedData.map((item) =>
      activeCols
        .map((c) => {
          const raw = (item as any)[c.key];
          const clean = typeof raw === 'string' ? `"${raw.replace(/"/g, '""')}"` : raw ?? '';
          return clean;
        })
        .join(',')
    );

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${exportFileName}-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export PDF / Print
  const handlePrint = () => {
    window.print();
  };

  const handleSaveFilter = () => {
    if (!filterSaveName) return;
    addSavedFilter({
      name: filterSaveName,
      search: searchQuery,
      branchId: '',
      departmentId: '',
      type: '',
      status: '',
      warrantyStatus: '',
    });
    setFilterSaveName('');
    setShowSaveFilterModal(false);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
      {/* Header bar */}
      <div className="p-5 border-b border-slate-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            {title && <h2 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h2>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* CSV Export */}
            {showExport && (
              <button
                onClick={handleExportCSV}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
                title="تصدير بيانات CSV/Excel"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                {t.exportExcel}
              </button>
            )}

            {/* Print / PDF */}
            <button
              onClick={onPrint || handlePrint}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              title={printLabel || "طباعة أو حفظ PDF"}
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              {printLabel || 'طباعة'}
            </button>

            {primaryAction && (
              <button
                onClick={primaryAction.onClick}
                className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-all shadow-xs flex items-center gap-1.5"
              >
                {primaryAction.icon}
                {primaryAction.label}
              </button>
            )}

            {secondaryActions.map((action) => (
              <button
                key={action.label}
                onClick={action.onClick}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
              >
                {action.icon}
                {action.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Customization Row */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-1">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={t.searchPlaceholder}
              className="w-full text-xs font-medium ps-9 pe-8 py-2 bg-slate-50/80 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* Columns Visibility Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowColumnDropdown(!showColumnDropdown)}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                {t.columns}
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {showColumnDropdown && (
                <div className="absolute end-0 mt-1 w-52 bg-white rounded-xl shadow-lg border border-slate-200 p-2 z-20 space-y-1 text-xs">
                  <div className="px-2 py-1 font-semibold text-slate-500 text-[11px] uppercase tracking-wider">
                    {t.columns}
                  </div>
                  {columns.map((col) => (
                    <label
                      key={col.key}
                      className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={visibleColumns[col.key]}
                        onChange={(e) =>
                          setVisibleColumns({ ...visibleColumns, [col.key]: e.target.checked })
                        }
                        className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                      />
                      <span className="truncate">{col.header}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Save Filter Button */}
            <button
              onClick={() => setShowSaveFilterModal(true)}
              disabled={!searchQuery}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1.5"
              title={t.saveCurrentFilter}
            >
              <BookmarkPlus className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>
        </div>

        {/* Custom filter slot if provided */}
        {filterComponent && <div className="pt-2">{filterComponent}</div>}
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-start text-xs text-slate-700">
          <thead className="bg-slate-50/90 text-slate-600 font-semibold border-b border-slate-200/80">
            <tr>
              {columns
                .filter((col) => visibleColumns[col.key])
                .map((col) => (
                  <th
                    key={col.key}
                    onClick={() => col.sortable && handleSort(col.key)}
                    className={`px-4 py-3 text-start tracking-tight ${
                      col.sortable ? 'cursor-pointer hover:text-slate-900 select-none' : ''
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <span>{col.header}</span>
                      {col.sortable && sortKey === col.key && (
                        <span>
                          {sortOrder === 'asc' ? (
                            <ChevronUp className="w-3 h-3 text-slate-900" />
                          ) : (
                            <ChevronDown className="w-3 h-3 text-slate-900" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {paginatedData.length > 0 ? (
              paginatedData.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => onRowClick && onRowClick(item)}
                  className={`hover:bg-slate-50/80 transition-colors ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {columns
                    .filter((col) => visibleColumns[col.key])
                    .map((col) => (
                      <td key={col.key} className="px-4 py-3.5 align-middle">
                        {col.render ? col.render(item) : (item as any)[col.key] ?? '-'}
                      </td>
                    ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.filter((c) => visibleColumns[c.key]).length}
                  className="px-4 py-12 text-center text-slate-400 text-xs font-medium"
                >
                  {t.noData}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer & Pagination */}
      <div className="px-5 py-3.5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div>
          {t.showingItems
            .replace('{from}', String(processedData.length ? (currentPage - 1) * pageSize + 1 : 0))
            .replace(
              '{to}',
              String(Math.min(currentPage * pageSize, processedData.length))
            )
            .replace('{total}', String(processedData.length))}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-500">عرض:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-white border border-slate-200 text-xs rounded-md px-2 py-1 text-slate-700 focus:outline-hidden"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
            <span className="px-2 font-medium text-slate-700">
              {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>

      {/* Save Filter Modal */}
      {showSaveFilterModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">{t.saveCurrentFilter}</h3>
            <input
              type="text"
              value={filterSaveName}
              onChange={(e) => setFilterSaveName(e.target.value)}
              placeholder="اسم الفلتر المحفوظ..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowSaveFilterModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleSaveFilter}
                className="px-3 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
