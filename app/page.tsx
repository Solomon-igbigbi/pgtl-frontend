import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 mb-3">
            PGTL Financial Tools
          </h1>
          <p className="text-gray-500 text-lg">
            High-performance transaction reconciliation and fraud detection.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Link href="/reconcile" className="group block">
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm hover:shadow-md hover:border-blue-300 transition-all">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 text-2xl">
                📊
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Transaction Reconciliation
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed">
                Upload two CSV files from different source systems and detect
                missing transactions, amount mismatches, and status discrepancies.
              </p>
              <span className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 group-hover:gap-2 transition-all">
                Get started →
              </span>
            </div>
          </Link>

          <Link href="/fraud" className="group block">
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm hover:shadow-md hover:border-red-300 transition-all">
              <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mb-4 text-2xl">
                🔍
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Fraud Detection
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed">
                Upload a JSON transaction stream to detect suspicious patterns —
                velocity abuse, daily limit breaches, and location anomalies.
              </p>
              <span className="mt-4 inline-flex items-center text-sm font-medium text-red-600 group-hover:gap-2 transition-all">
                Get started →
              </span>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
