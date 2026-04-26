'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface FlaggedTransaction {
  id: number;
  transactionId: string;
  userId: string;
  amount: number;
  timestamp: string;
  merchant: string;
  location: string;
  fraudType: 'FREQUENCY' | 'DAILY_LIMIT' | 'LOCATION_VELOCITY';
}

interface Props {
  items: FlaggedTransaction[];
  page: number;
  totalPages: number;
  total: number;
  onPage: (p: number) => void;
  loading?: boolean;
}

const BADGE_COLORS: Record<string, string> = {
  FREQUENCY: 'bg-red-900 text-red-200 border-red-700',
  DAILY_LIMIT: 'bg-orange-900 text-orange-200 border-orange-700',
  LOCATION_VELOCITY: 'bg-purple-900 text-purple-200 border-purple-700',
};

const BADGE_LABELS: Record<string, string> = {
  FREQUENCY: 'Velocity',
  DAILY_LIMIT: 'Daily Limit',
  LOCATION_VELOCITY: 'Location',
};

export function FraudResultsTable({ items, page, totalPages, total, onPage, loading }: Props) {
  if (!items.length) {
    return (
      <div className="py-12 text-center text-gray-400 text-sm">
        No flagged transactions found.
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${loading ? 'opacity-60 pointer-events-none' : ''}`}>
      <p className="text-sm text-gray-500">{total.toLocaleString()} flagged transaction{total !== 1 ? 's' : ''}</p>
      <div className="rounded-lg border border-gray-700 overflow-hidden bg-black">
        <Table>
          <TableHeader>
            <TableRow className="border-gray-700 hover:bg-gray-900">
              <TableHead className="text-gray-300">Fraud Type</TableHead>
              <TableHead className="text-gray-300">Transaction ID</TableHead>
              <TableHead className="text-gray-300">User ID</TableHead>
              <TableHead className="text-gray-300">Amount</TableHead>
              <TableHead className="text-gray-300">Timestamp</TableHead>
              <TableHead className="text-gray-300">Merchant</TableHead>
              <TableHead className="text-gray-300">Location</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((tx) => (
              <TableRow key={`${tx.id}`} className="border-gray-800 hover:bg-gray-900">
                <TableCell>
                  <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE_COLORS[tx.fraudType] ?? ''}`}>
                    {BADGE_LABELS[tx.fraudType] ?? tx.fraudType}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-xs text-gray-100">{tx.transactionId}</TableCell>
                <TableCell className="font-mono text-xs text-gray-100">{tx.userId}</TableCell>
                <TableCell className="font-mono text-xs text-gray-100">${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                <TableCell className="text-xs text-gray-300">{new Date(tx.timestamp).toLocaleString()}</TableCell>
                <TableCell className="text-xs text-gray-300">{tx.merchant ?? '—'}</TableCell>
                <TableCell className="text-xs text-gray-300">{tx.location ?? '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onPage(page - 1)} disabled={page <= 1}>
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={() => onPage(page + 1)} disabled={page >= totalPages}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
