import React, { Suspense } from 'react';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 selection:bg-emerald-500/30 font-sans">
      <Suspense fallback={<div className="w-64 h-screen bg-white" />}>
        <Sidebar />
      </Suspense>
      
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-8 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <header className="flex items-center justify-between gap-4 mt-2 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                Engineering Admission Forecasting
              </h1>
              <p className="text-slate-600 mt-1 sm:mt-2 text-xs sm:text-sm md:text-base font-medium">TNEA Predictor Pro Dashboard</p>
            </div>
          </header>
          
          <Suspense fallback={<div>Loading Dashboard...</div>}>
            {children}
          </Suspense>
        </div>
      </main>
    </div>
  );
}
