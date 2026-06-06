import Dashboard from '@/components/Dashboard';
import SearchableDropdown from '@/components/SearchableDropdown';
import { createAdminClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';

interface SearchParams {
  name?: string;
  maths?: string;
  physics?: string;
  chemistry?: string;
  community?: string;
  cutoff?: string;
  college?: string;
  district?: string;
  rank?: string;
  view?: string;
}

async function fetchPredictions(params: SearchParams, supabase: any) {
  if (!params.cutoff || !params.community) return null;
  const studentCutoff = parseFloat(params.cutoff);
  const community = params.community;

  const rounds = [1, 2, 3];
  const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
  const queries: any[] = [];

  for (const year of years) {
    for (const round of rounds) {
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('"AGGR\nMARK"', studentCutoff - 10).lte('"AGGR\nMARK"', studentCutoff + 5)
          .eq('"COMMU\nNITY"', community).limit(100)
      );
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('"AGGR MARK"', studentCutoff - 10).lte('"AGGR MARK"', studentCutoff + 5)
          .eq('"COMMUNITY"', community).limit(100)
      );
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('aggr_mark', studentCutoff - 10).lte('aggr_mark', studentCutoff + 5)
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
      if (!collegeMap.has(key) || mark < collegeMap.get(key).previousCutoff) {
        collegeMap.set(key, { id: key, college: colName, branch: branch, previousCutoff: mark });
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

  if (predictions.length < 10) {
    const usedIds = new Set(predictions.map(p => p.id));
    const remaining = allPredictions.filter(p => !usedIds.has(p.id));
    predictions = [...predictions, ...remaining.slice(0, 10 - predictions.length)];
  }

  let admissionOdds = 0;
  let trendsData: { name: string; '2024': number }[] = [];
  let topMatch = { college: "No Matches Found", branch: "" };

  if (predictions.length > 0) {
    const best = predictions[0];
    topMatch = { college: best.college, branch: best.branch };
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(98, Math.max(15, Math.round(75 + diff * 12)));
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
    topMatch, admissionOdds, trendsData, predictions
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
      queries.push(supabase.from(`Round_${round}_${year}`).select('*').ilike('"COLLEGE\nNAME"', collegeSearchTerm).eq('"COMMU\nNITY"', community));
      queries.push(supabase.from(`Round_${round}_${year}`).select('*').ilike('"COLLEGE NAME"', collegeSearchTerm).eq('"COMMUNITY"', community));
      queries.push(supabase.from(`Round_${round}_${year}`).select('*').ilike('college_name', collegeSearchTerm).eq('community', community));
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
        collegeMap.set(key, { id: key, college: colName, branch: branch, previousCutoff: mark });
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
    topMatch, admissionOdds, trendsData, predictions, isCollegeSearch: true, searchedCollege: actualCollegeName
  };
}

async function fetchDistrictPredictions(params: SearchParams, supabase: any) {
  if (!params.cutoff || !params.community || !params.district) return null;
  const studentCutoff = parseFloat(params.cutoff);
  const community = params.community;
  const districtSearchTerm = `%${params.district}%`;

  const rounds = [1, 2, 3];
  const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
  const queries: any[] = [];

  for (const year of years) {
    for (const round of rounds) {
      queries.push(supabase.from(`Round_${round}_${year}`).select('*').ilike('"COLLEGE\nNAME"', districtSearchTerm).eq('"COMMU\nNITY"', community));
      queries.push(supabase.from(`Round_${round}_${year}`).select('*').ilike('"COLLEGE NAME"', districtSearchTerm).eq('"COMMUNITY"', community));
      queries.push(supabase.from(`Round_${round}_${year}`).select('*').ilike('college_name', districtSearchTerm).eq('community', community));
    }
  }

  const results = await Promise.all(queries);
  const collegeMap = new Map<string, any>();
  let actualDistrict = params.district;

  results.forEach((res) => {
    if (res.error || !res.data || res.data.length === 0) return;
    res.data.forEach((row: any) => {
      const colName = row.college_name || row['COLLEGE\nNAME'] || row['COLLEGE NAME'] || 'Unknown College';
      const branch = row.branch_code || row['BRANCH\nCODE'] || row['BRANCH CODE'] || 'Unknown Branch';
      let mark = row.aggr_mark || row['AGGR\nMARK'] || row['AGGR MARK'];
      if (typeof mark === 'string') mark = parseFloat(mark);
      if (!mark) mark = 0;
      
      const key = `${colName}-${branch}`;
      if (!collegeMap.has(key) || mark < collegeMap.get(key).previousCutoff) {
        collegeMap.set(key, { id: key, college: colName, branch: branch, previousCutoff: mark });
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
  let topMatch = { college: `Top Match in ${actualDistrict}`, branch: "All Branches" };

  if (predictions.length > 0) {
    const best = predictions[0];
    topMatch.college = best.college;
    topMatch.branch = best.branch;
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(98, Math.max(15, Math.round(75 + diff * 12)));
    trendsData = [
      { name: 'Round 1', '2024': best.previousCutoff + 1.2 },
      { name: 'Round 2', '2024': best.previousCutoff },
      { name: 'Round 3', '2024': best.previousCutoff - 2.5 },
    ];
  } else {
    topMatch.college = "No Colleges Found in District";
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
    topMatch, admissionOdds, trendsData, predictions, isCollegeSearch: true, searchedCollege: `${actualDistrict} District`
  };
}

async function fetchRankPredictions(params: SearchParams, supabase: any) {
  if (!params.cutoff || !params.community || !params.rank) return null;
  const studentCutoff = parseFloat(params.cutoff);
  const studentRank = parseInt(params.rank);
  const community = params.community;

  // For rank, we filter by cutoff +/- 20 to ensure we find related rows in text format without complex casting
  const rounds = [1, 2, 3];
  const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
  const queries: any[] = [];

  for (const year of years) {
    for (const round of rounds) {
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('"AGGR\nMARK"', studentCutoff - 20).lte('"AGGR\nMARK"', studentCutoff + 20)
          .eq('"COMMU\nNITY"', community)
      );
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('"AGGR MARK"', studentCutoff - 20).lte('"AGGR MARK"', studentCutoff + 20)
          .eq('"COMMUNITY"', community)
      );
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('aggr_mark', studentCutoff - 20).lte('aggr_mark', studentCutoff + 20)
          .eq('community', community)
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
      
      let rankStr = row.rank || row['RANK'];
      let rowRank = parseInt(rankStr);
      if (isNaN(rowRank)) rowRank = 0;
      
      if (rowRank === 0) return; // Skip if rank is not available
      
      const key = `${colName}-${branch}`;
      // Keep best (lowest) rank
      if (!collegeMap.has(key) || rowRank < collegeMap.get(key).previousRank) {
        collegeMap.set(key, { id: key, college: colName, branch: branch, previousCutoff: mark, previousRank: rowRank });
      }
    });
  });

  const predictions = Array.from(collegeMap.values()).map(p => {
    // Rank difference: studentRank - prevRank. If studentRank is much higher (e.g. 50000 vs 10000), odds are low.
    const diff = studentRank - p.previousRank;
    let status = 'Mid';
    if (diff <= -500) status = 'High'; // Student rank is better (lower)
    else if (diff >= 500) status = 'Low';
    return { ...p, status };
  }).sort((a, b) => a.previousRank - b.previousRank);

  let admissionOdds = 0;
  let trendsData: { name: string; '2024': number }[] = [];
  let topMatch = { college: "No Matches Found", branch: "" };

  if (predictions.length > 0) {
    const best = predictions[0];
    topMatch = { college: best.college, branch: best.branch };
    const diff = studentRank - best.previousRank;
    // Calculate odds using rank diff
    admissionOdds = Math.min(98, Math.max(15, Math.round(75 - (diff / 200))));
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
    topMatch, admissionOdds, trendsData, predictions, isCollegeSearch: true, searchedCollege: `Rank: ${studentRank}`
  };
}

async function fetchPreviousYearCutoff(params: SearchParams, supabase: any) {
  // We use the general cutoff fetch to show previous year overall trends around the student's cutoff
  const data = await fetchPredictions(params, supabase);
  if (data) {
    return {
      ...data,
      isCollegeSearch: true,
      searchedCollege: "Previous Year Cutoff Analysis"
    };
  }
  return data;
}

async function fetchAllColleges(supabase: any) {
  const colleges = new Set<string>();
  const rounds = [1, 2, 3];
  
  // Fetch from 2024 to get a comprehensive list of distinct colleges
  for (const round of rounds) {
    const { data } = await supabase.from(`Round_${round}_2024`).select('*');
    if (data) {
      data.forEach((row: any) => {
        const colName = row.college_name || row['COLLEGE\nNAME'] || row['COLLEGE NAME'];
        if (colName) colleges.add(colName);
      });
    }
  }
  return Array.from(colleges).sort();
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolvedParams = await searchParams;
  
  if (!resolvedParams.name || !resolvedParams.cutoff) {
    redirect('/');
  }

  const supabaseAdmin = createAdminClient();
  const view = resolvedParams.view || 'general';

  if (view === 'general') {
    const dashboardData = await fetchPredictions(resolvedParams, supabaseAdmin);
    return dashboardData ? <Dashboard data={dashboardData} /> : <div>Failed to load data</div>;
  }
  
  if (view === 'college') {
    if (!resolvedParams.college) {
      const collegeList = await fetchAllColleges(supabaseAdmin);
      return <SearchableDropdown type="college" colleges={collegeList} />;
    }
    const dashboardData = await fetchCollegePredictions(resolvedParams, supabaseAdmin);
    return dashboardData ? <Dashboard data={dashboardData} /> : <div>Failed to load data</div>;
  }

  if (view === 'district') {
    if (!resolvedParams.district) {
      return <SearchableDropdown type="district" />;
    }
    const dashboardData = await fetchDistrictPredictions(resolvedParams, supabaseAdmin);
    return dashboardData ? <Dashboard data={dashboardData} /> : <div>Failed to load data</div>;
  }

  if (view === 'rank') {
    if (!resolvedParams.rank) {
      return (
        <div className="bg-white/70 backdrop-blur-xl border border-slate-200/60 rounded-3xl p-8 text-center shadow-lg">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Rank-wise Prediction</h2>
          <p className="text-slate-600">Please go back to the home page and provide your Expected Rank to use this feature.</p>
        </div>
      );
    }
    const dashboardData = await fetchRankPredictions(resolvedParams, supabaseAdmin);
    return dashboardData ? <Dashboard data={dashboardData} /> : <div>Failed to load data</div>;
  }

  if (view === 'previous-year') {
    const dashboardData = await fetchPreviousYearCutoff(resolvedParams, supabaseAdmin);
    return dashboardData ? <Dashboard data={dashboardData} /> : <div>Failed to load data</div>;
  }

  return <div>Unknown view selected.</div>;
}

