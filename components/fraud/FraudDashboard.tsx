"use client";

import { useState } from "react";
import Link from "next/link";
import { JsonUpload } from "./JsonUpload";
import { FraudResultsTable } from "./FraudResultsTable";
import { uploadFraudFile, getFlaggedTransactions } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface UploadSummary {
  totalTransactions: number;
  totalFlagged: number;
  byType: Record<string, number>;
}

interface FraudResult {
  items: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const FRAUD_COLORS: Record<string, string> = {
  FREQUENCY: "bg-red-50 text-red-700",
  DAILY_LIMIT: "bg-orange-50 text-orange-700",
  LOCATION_VELOCITY: "bg-purple-50 text-purple-700",
};

const FRAUD_LABELS: Record<string, string> = {
  FREQUENCY: "Velocity (>5 in 1 min)",
  DAILY_LIMIT: "Daily Limit (>$10k)",
  LOCATION_VELOCITY: "Location Jump (<2 min)",
};

export function FraudDashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSummary, setUploadSummary] = useState<UploadSummary | null>(
    null,
  );

  const [userId, setUserId] = useState("");
  const [queryLoading, setQueryLoading] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [fraudResult, setFraudResult] = useState<FraudResult | null>(null);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    setUploadSummary(null);
    try {
      const data = await uploadFraudFile(file);
      setUploadSummary(data);
    } catch (e: any) {
      setUploadError(
        e?.response?.data?.message ?? e.message ?? "Upload failed",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleQuery = async (page = 1) => {
    setQueryLoading(true);
    setQueryError(null);
    try {
      const data = await getFlaggedTransactions({
        userId: userId || undefined,
        page,
        limit: 50,
      });
      setFraudResult(data);
    } catch (e: any) {
      setQueryError(e?.response?.data?.message ?? e.message ?? "Query failed");
    } finally {
      setQueryLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto">
      <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
        <Link href="/" className="hover:text-gray-800">
          Home
        </Link>
        <span>/</span>
        <span className="text-gray-800 font-medium">Fraud Detection</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-1">Fraud Detection</h1>
      <p className="text-gray-500 mb-8 text-sm">
        Upload a JSON transaction stream to detect suspicious activity patterns.
      </p>

      {/* Upload Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-base">Upload Transaction File</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <JsonUpload file={file} onFile={setFile} disabled={uploading} />

          {uploadError && (
            <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
              {uploadError}
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={!file || uploading}
            size="lg"
          >
            {uploading ? "Processing…" : "Detect Fraud"}
          </Button>
        </CardContent>
      </Card>

      {/* Detection Summary */}
      {uploadSummary && (
        <div className="mb-8 space-y-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Detection Summary
          </h2>

          {/* Top-level stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <div className="text-3xl font-bold text-gray-900">
                {uploadSummary.totalTransactions.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-1 font-medium">Total Transactions</div>
            </div>

            <div className="rounded-xl border bg-red-50 p-5 shadow-sm">
              <div className="text-3xl font-bold text-red-700">
                {uploadSummary.totalFlagged.toLocaleString()}
              </div>
              <div className="text-xs text-red-600 mt-1 font-medium">Total Flagged</div>
            </div>

            <div className="rounded-xl border bg-green-50 p-5 shadow-sm">
              <div className="text-3xl font-bold text-green-700">
                {(uploadSummary.totalTransactions - uploadSummary.totalFlagged).toLocaleString()}
              </div>
              <div className="text-xs text-green-600 mt-1 font-medium">Clean Transactions</div>
            </div>

            <div className="rounded-xl border bg-yellow-50 p-5 shadow-sm">
              <div className="text-3xl font-bold text-yellow-700">
                {uploadSummary.totalTransactions > 0
                  ? ((uploadSummary.totalFlagged / uploadSummary.totalTransactions) * 100).toFixed(1)
                  : "0.0"}%
              </div>
              <div className="text-xs text-yellow-600 mt-1 font-medium">Flagged Rate</div>
            </div>
          </div>

          {/* By fraud type */}
          {Object.keys(uploadSummary.byType).length > 0 && (
            <>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide pt-2">
                By Fraud Type
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {Object.entries(uploadSummary.byType).map(([type, count]) => (
                  <div
                    key={type}
                    className={`rounded-xl border p-5 shadow-sm ${FRAUD_COLORS[type] ?? "bg-gray-50 text-gray-700"}`}
                  >
                    <div className="text-3xl font-bold">
                      {count.toLocaleString()}
                    </div>
                    <div className="text-xs mt-1 font-medium">
                      {FRAUD_LABELS[type] ?? type}
                    </div>
                    <div className="text-xs mt-2 opacity-70">
                      {uploadSummary.totalFlagged > 0
                        ? ((count / uploadSummary.totalFlagged) * 100).toFixed(1)
                        : "0.0"}% of flagged
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Query Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Query Flagged Transactions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Input
              placeholder="Filter by User ID (optional)"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleQuery(1)}
              className="max-w-xs"
            />
            <Button onClick={() => handleQuery(1)} disabled={queryLoading}>
              {queryLoading ? "Searching…" : "Search"}
            </Button>
          </div>

          {queryError && (
            <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
              {queryError}
            </div>
          )}

          {fraudResult && (
            <FraudResultsTable
              items={fraudResult.items}
              page={fraudResult.page}
              totalPages={fraudResult.totalPages}
              total={fraudResult.total}
              onPage={handleQuery}
              loading={queryLoading}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
