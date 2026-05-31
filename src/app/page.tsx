import Dashboard from '@/components/Dashboard';
import PredictorForm from '@/components/PredictorForm';
import Image from 'next/image';
import { createAdminClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

interface SearchParams {
  name?: string;
  maths?: string;
  physics?: string;
  chemistry?: string;
  community?: string;
  cutoff?: string;
  college?: string;
}

async function fetchPredictions(params: SearchParams, supabase: any) {
  if (!params.cutoff || !params.community) return null;
  
  const studentCutoff = parseFloat(params.cutoff);
  const community = params.community;

  // We check multiple years and rounds to analyze all potential tables dynamically
  const rounds = [1, 2, 3];
  const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
  const queries: any[] = [];

  for (const year of years) {
    for (const round of rounds) {
      // 1. Query exact case "Round_X_YYYY" with newlines (actual DB structure)
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('"AGGR\nMARK"', studentCutoff - 10)
          .lte('"AGGR\nMARK"', studentCutoff + 5)
          .eq('"COMMU\nNITY"', community).limit(100)
      );
      // 2. Query exact case "Round_X_YYYY" with exact Excel column names
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('"AGGR MARK"', studentCutoff - 10)
          .lte('"AGGR MARK"', studentCutoff + 5)
          .eq('"COMMUNITY"', community).limit(100)
      );
      // 3. Query exact case "Round_X_YYYY" with snake_case columns
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('aggr_mark', studentCutoff - 10)
          .lte('aggr_mark', studentCutoff + 5)
          .eq('community', community).limit(100)
      );
    }
  }

  const results = await Promise.all(queries);
  const collegeMap = new Map<string, any>();

  results.forEach((res) => {
    if (res.error || !res.data || res.data.length === 0) return;
    
    res.data.forEach((row: any) => {
      const colName = row.college_name || row['COLLEGE\nNAME'] || row['COLLEGE NAME'] || 'Unknown College';
      const branch = row.branch_code || row['BRANCH\nCODE'] || row['BRANCH CODE'] || 'Unknown Branch';
      
      let mark = row.aggr_mark || row['AGGR\nMARK'] || row['AGGR MARK'];
      if (typeof mark === 'string') mark = parseFloat(mark);
      if (!mark) mark = 0;
      
      const key = `${colName}-${branch}`;
      // Keep the most favorable (lowest) cutoff found across all rounds and years for this specific college/branch
      if (!collegeMap.has(key) || mark < collegeMap.get(key).previousCutoff) {
        collegeMap.set(key, {
          id: key,
          college: colName,
          branch: branch,
          previousCutoff: mark
        });
      }
    });
  });

  const allPredictions = Array.from(collegeMap.values()).map(p => {
    const diff = studentCutoff - p.previousCutoff;
    let status = 'Mid';
    if (diff >= 1) status = 'High';
    else if (diff <= -1) status = 'Low';
    return { ...p, status };
  }).sort((a, b) => b.previousCutoff - a.previousCutoff);

  const highSafe = allPredictions.filter(p => p.status === 'High').slice(0, 4);
  const moderate = allPredictions.filter(p => p.status === 'Mid').slice(0, 3);
  const lowReach = allPredictions.filter(p => p.status === 'Low').slice(0, 3);

  let predictions = [...highSafe, ...moderate, ...lowReach];

  // If strict 4-3-3 doesn't sum to 10 due to missing data, optionally pad with remaining colleges
  if (predictions.length < 10) {
    const usedIds = new Set(predictions.map(p => p.id));
    const remaining = allPredictions.filter(p => !usedIds.has(p.id));
    predictions = [...predictions, ...remaining.slice(0, 10 - predictions.length)];
  }

  // Dynamically calculate Odds, Trends, and Top Match based on the #1 prediction
  let admissionOdds = 0;
  let trendsData: { name: string; '2024': number }[] = [];
  let topMatch = { college: "No Matches Found", branch: "" };

  if (predictions.length > 0) {
    const best = predictions[0];
    topMatch = { college: best.college, branch: best.branch };
    
    // Calculate odds percentage based on difference between student cutoff and best college cutoff
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(98, Math.max(15, Math.round(75 + diff * 12)));

    // Generate dynamic trend lines anchored around the best college's cutoff
    trendsData = [
      { name: 'Round 1', '2024': best.previousCutoff + 1.2 },
      { name: 'Round 2', '2024': best.previousCutoff },
      { name: 'Round 3', '2024': best.previousCutoff - 2.5 },
    ];
  }

  return {
    studentProfile: {
      name: params.name || "Student",
      applicationNumber: `TNEA-2025-${Math.floor(Math.random() * 90000) + 10000}`,
      maths: Number(params.maths) || 0,
      physics: Number(params.physics) || 0,
      chemistry: Number(params.chemistry) || 0,
      cutoff: studentCutoff,
    },
    topMatch,
    admissionOdds,
    trendsData,
    predictions
  };
}

async function fetchCollegePredictions(params: SearchParams, supabase: any) {
  if (!params.cutoff || !params.community || !params.college) return null;
  
  const studentCutoff = parseFloat(params.cutoff);
  const community = params.community;
  const collegeSearchTerm = `%${params.college}%`;

  const rounds = [1, 2, 3];
  const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
  const queries: any[] = [];

  for (const year of years) {
    for (const round of rounds) {
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .ilike('"COLLEGE\nNAME"', collegeSearchTerm)
          .eq('"COMMU\nNITY"', community)
      );
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .ilike('"COLLEGE NAME"', collegeSearchTerm)
          .eq('"COMMUNITY"', community)
      );
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .ilike('college_name', collegeSearchTerm)
          .eq('community', community)
      );
    }
  }

  const results = await Promise.all(queries);
  const collegeMap = new Map<string, any>();
  let actualCollegeName = params.college;

  results.forEach((res) => {
    if (res.error || !res.data || res.data.length === 0) return;
    
    res.data.forEach((row: any) => {
      const colName = row.college_name || row['COLLEGE\nNAME'] || row['COLLEGE NAME'] || 'Unknown College';
      const branch = row.branch_code || row['BRANCH\nCODE'] || row['BRANCH CODE'] || 'Unknown Branch';
      
      let mark = row.aggr_mark || row['AGGR\nMARK'] || row['AGGR MARK'];
      if (typeof mark === 'string') mark = parseFloat(mark);
      if (!mark) mark = 0;
      
      actualCollegeName = colName;
      
      const key = `${colName}-${branch}`;
      if (!collegeMap.has(key) || mark < collegeMap.get(key).previousCutoff) {
        collegeMap.set(key, {
          id: key,
          college: colName,
          branch: branch,
          previousCutoff: mark
        });
      }
    });
  });

  const predictions = Array.from(collegeMap.values()).map(p => {
    const diff = studentCutoff - p.previousCutoff;
    let status = 'Mid';
    if (diff >= 1) status = 'High';
    else if (diff <= -1) status = 'Low';
    return { ...p, status };
  }).sort((a, b) => b.previousCutoff - a.previousCutoff);

  let admissionOdds = 0;
  let trendsData: { name: string; '2024': number }[] = [];
  let topMatch = { college: actualCollegeName, branch: "All Branches" };

  if (predictions.length > 0) {
    const best = predictions[0];
    
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(98, Math.max(15, Math.round(75 + diff * 12)));

    trendsData = [
      { name: 'Round 1', '2024': best.previousCutoff + 1.2 },
      { name: 'Round 2', '2024': best.previousCutoff },
      { name: 'Round 3', '2024': best.previousCutoff - 2.5 },
    ];
  } else {
    topMatch.college = "No Branches Found";
  }

  return {
    studentProfile: {
      name: params.name || "Student",
      applicationNumber: `TNEA-2025-${Math.floor(Math.random() * 90000) + 10000}`,
      maths: Number(params.maths) || 0,
      physics: Number(params.physics) || 0,
      chemistry: Number(params.chemistry) || 0,
      cutoff: studentCutoff,
    },
    topMatch,
    admissionOdds,
    trendsData,
    predictions,
    isCollegeSearch: true,
    searchedCollege: actualCollegeName
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const supabaseAdmin = createAdminClient();

  const resolvedParams = await searchParams;
  const hasData = resolvedParams.name && resolvedParams.cutoff;
  let dashboardData = null;

  if (hasData) {
    if (resolvedParams.college) {
      dashboardData = await fetchCollegePredictions(resolvedParams, supabaseAdmin);
    } else {
      dashboardData = await fetchPredictions(resolvedParams, supabaseAdmin);
    }
  }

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

        {!hasData ? (
          <PredictorForm />
        ) : (
          dashboardData && <Dashboard data={dashboardData} />
        )}
      </div>
    </main>
  );
}
