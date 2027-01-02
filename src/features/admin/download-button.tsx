'use client';

import type { SalesReport } from '@/api/schemas';
import { Button } from '@/ui/button';
import { reportCsv } from './report-csv';

/** Excel reads a file as UTF-8 only when it starts with this mark. */
const BYTE_ORDER_MARK = '\uFEFF';

export function DownloadReport({ report, name }: { report: SalesReport; name: string }) {
  const download = () => {
    const file = new Blob([BYTE_ORDER_MARK, reportCsv(report)], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = `${name}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return (
    <Button data-testid="download-csv" look="line" icon="download" onClick={download}>
      Download CSV
    </Button>
  );
}
