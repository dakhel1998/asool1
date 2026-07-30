import React from 'react';
import { useAuth } from '../context/AuthContext';
import { DataTable, Column } from '../components/common/DataTable';
import { AuditLogEntry } from '../types';

export const AuditLogPage: React.FC = () => {
  const { auditLogs } = useAuth();
  const columns: Column<AuditLogEntry>[] = [
    { key: 'timestamp', header: 'التاريخ والوقت', sortable: true, render: (row) => <span className="font-mono text-xs">{row.timestamp.slice(0, 16).replace('T', ' ')}</span> },
    { key: 'actorName', header: 'المستخدم المنفذ', sortable: true },
    { key: 'action', header: 'نوع العملية', sortable: true },
    { key: 'targetName', header: 'المستخدم المتأثر', render: (row) => <span>{row.targetName || '-'}</span> },
    { key: 'userAgent', header: 'الجهاز أو المتصفح', hiddenDefault: true, render: (row) => <span className="text-[11px] text-slate-500">{row.userAgent || '-'}</span> },
    { key: 'details', header: 'التفاصيل', render: (row) => <span className="text-xs">{row.details || '-'}</span> },
  ];
  return (
    <DataTable
      title="سجل النشاط والتدقيق"
      subtitle={`إجمالي العمليات المسجلة: ${auditLogs.length}`}
      data={auditLogs}
      columns={columns}
      searchFields={['actorName', 'action', 'targetName', 'details', 'timestamp']}
      exportFileName="audit-log"
      showExport={false}
    />
  );
};
