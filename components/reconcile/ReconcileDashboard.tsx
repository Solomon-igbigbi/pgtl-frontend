'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { FileDropZone } from './FileDropZone';
import { ReconciliationResults } from './ReconciliationResults';
import { reconcileFiles } from '@/lib/api';
import { Button } from '@/components/ui/button';

export function ReconcileDashboard() {
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ a: string[][]; b: string[][] } | null>(null);
  const workerRef = useRef<Worker | null>(null);

  const handleFile = (which: 'a' | 'b', file: File) => {
    if (which === 'a') setFileA(file);
    else setFileB(file);

    if (typeof window !== 'undefined' && window.Worker) {
      if (!workerRef.current) {
        workerRef.current = new Worker('/workers/csv-preview.js');
      }
      workerRef.current.onmessage = (e) => {
        setPreview((prev) => ({
          a: which === 'a' ? e.data : prev?.a ?? [],
          b: which === 'b' ? e.data : prev?.b ?? [],
        }));
      };
      workerRef.current.postMessage({ file, which });
    }
  };

  const handleSubmit = async () => {
    if (!fileA || !fileB) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await reconcileFiles(fileA, fileB, 1, 50);
      setResult(data);
    } catch (e: any) {
      setError(e?.response?.data?.message ?? e.message ?? 'Reconciliation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto">
      <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
        <Link href="/" className="hover:text-gray-800">Home</Link>
        <span>/</span>
        <span className="text-gray-800 font-medium">Reconciliation</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-1">Transaction Ledger Reconciliation</h1>
      <p className="text-gray-500 mb-8 text-sm">
        Upload CSV files from System A and System B to detect discrepancies.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <FileDropZone label="System A CSV" file={fileA} onFile={(f) => handleFile('a', f)} disabled={loading} />
        <FileDropZone label="System B CSV" file={fileB} onFile={(f) => handleFile('b', f)} disabled={loading} />
      </div>

      {preview && (
        <div className="mb-6 grid grid-cols-2 gap-4 text-xs">
          {(['a', 'b'] as const).map((which) => (
            <div key={which} className="bg-white rounded-lg border p-3 overflow-auto max-h-40">
              <p className="font-semibold text-gray-600 mb-2">System {which.toUpperCase()} preview (first 5 rows)</p>
              <table className="w-full font-mono">
                <tbody>
                  {(preview[which] ?? []).slice(0, 5).map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j} className="pr-3 text-gray-600 truncate max-w-[100px]">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <Button
        onClick={handleSubmit}
        disabled={!fileA || !fileB || loading}
        className="mb-8"
        size="lg"
      >
        {loading ? 'Reconciling…' : 'Run Reconciliation'}
      </Button>

      {result && <ReconciliationResults result={result} fileA={fileA!} fileB={fileB!} />}
    </div>
  );
}
