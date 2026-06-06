import PredictorForm from '@/components/PredictorForm';

export default function Page() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 p-3 sm:p-6 md:p-8 text-slate-900 selection:bg-emerald-500/30 font-sans">
      <div className="max-w-7xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Engineering Admission Forecasting
            </h1>
            <p className="text-slate-600 mt-2 text-sm sm:text-base font-medium">TNEA Predictor Pro</p>
          </div>
        </header>

        <PredictorForm />
      </div>
    </main>
  );
}
