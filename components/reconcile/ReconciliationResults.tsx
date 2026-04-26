'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { DiscrepancyTable } from './DiscrepancyTable';
import { reconcileFiles } from '@/lib/api';

interface Summary {
  totalInA: number;
  totalInB: number;
  missingInA: number;
  missingInB: number;
  amountMismatches: number;
  statusMismatches: number;
}

interface ReconcileResult {
  summary: Summary;
  missingInA: Record<string, string>[];
  missingInB: Record<string, string>[];
  amountMismatches: Record<string, string>[];
  statusMismatches: Record<string, string>[];
  page: number;
  limit: number;
  totalPages: number;
}

interface Props {
  result: ReconcileResult;
  fileA: File;
  fileB: File;
}

const MISSING_COLS = [
  { key: 'transactionId', label: 'Transaction ID' },
  { key: 'timestamp', label: 'Timestamp' },
  { key: 'amount', label: 'Amount' },
  { key: 'currency', label: 'Currency' },
  { key: 'status', label: 'Status' },
];

const AMOUNT_COLS = [
  { key: 'transactionId', label: 'Transaction ID' },
  { key: 'amountInA', label: 'Amount (System A)' },
  { key: 'amountInB', label: 'Amount (System B)' },
  { key: 'currency', label: 'Currency' },
];

const STATUS_COLS = [
  { key: 'transactionId', label: 'Transaction ID' },
  { key: 'statusInA', label: 'Status (System A)' },
  { key: 'statusInB', label: 'Status (System B)' },
];

export function ReconciliationResults({ result: initial, fileA, fileB }: Props) {
  const [result, setResult] = useState(initial);
  const [loading, setLoading] = useState(false);

  const changePage = async (p: number) => {
    setLoading(true);
    try {
      const fresh = await reconcileFiles(fileA, fileB, p, result.limit);
      setResult(fresh);
    } finally {
      setLoading(false);
    }
  };

  const { summary } = result;

  const statCards = [
    { label: 'Records in A', value: summary.totalInA, color: 'bg-blue-50 text-blue-700' },
    { label: 'Records in B', value: summary.totalInB, color: 'bg-purple-50 text-purple-700' },
    { label: 'Missing in A', value: summary.missingInA, color: 'bg-orange-50 text-orange-700' },
    { label: 'Missing in B', value: summary.missingInB, color: 'bg-orange-50 text-orange-700' },
    { label: 'Amount Mismatches', value: summary.amountMismatches, color: 'bg-red-50 text-red-700' },
    { label: 'Status Mismatches', value: summary.statusMismatches, color: 'bg-yellow-50 text-yellow-700' },
  ];

  return (
    <div className={`space-y-6 ${loading ? 'opacity-60 pointer-events-none' : ''}`}>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map((s) => (
          <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
            <div className="text-2xl font-bold">{s.value.toLocaleString()}</div>
            <div className="text-xs font-medium mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Discrepancies</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="missingInB">
            <TabsList className="mb-4">
              <TabsTrigger value="missingInB">
                Missing in B <Badge variant="secondary" className="ml-2">{summary.missingInB}</Badge>
              </TabsTrigger>
              <TabsTrigger value="missingInA">
                Missing in A <Badge variant="secondary" className="ml-2">{summary.missingInA}</Badge>
              </TabsTrigger>
              <TabsTrigger value="amounts">
                Amounts <Badge variant="secondary" className="ml-2">{summary.amountMismatches}</Badge>
              </TabsTrigger>
              <TabsTrigger value="statuses">
                Statuses <Badge variant="secondary" className="ml-2">{summary.statusMismatches}</Badge>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="missingInB">
              <DiscrepancyTable
                columns={MISSING_COLS}
                rows={result.missingInB}
                page={result.page}
                totalPages={result.totalPages}
                onPage={changePage}
                emptyText="No transactions missing in System B."
              />
            </TabsContent>
            <TabsContent value="missingInA">
              <DiscrepancyTable
                columns={MISSING_COLS}
                rows={result.missingInA}
                page={result.page}
                totalPages={result.totalPages}
                onPage={changePage}
                emptyText="No transactions missing in System A."
              />
            </TabsContent>
            <TabsContent value="amounts">
              <DiscrepancyTable
                columns={AMOUNT_COLS}
                rows={result.amountMismatches}
                page={result.page}
                totalPages={result.totalPages}
                onPage={changePage}
                emptyText="No amount mismatches found."
              />
            </TabsContent>
            <TabsContent value="statuses">
              <DiscrepancyTable
                columns={STATUS_COLS}
                rows={result.statusMismatches}
                page={result.page}
                totalPages={result.totalPages}
                onPage={changePage}
                emptyText="No status mismatches found."
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
