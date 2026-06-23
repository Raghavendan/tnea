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
  branch?: string;
  maxMarks?: string;
  rank?: string;
  view?: string;
  year?: string;
}

async function fetchPredictions(params: SearchParams, supabase: any) {
  if (!params.cutoff || !params.community) return null;
  const studentCutoff = parseFloat(params.cutoff);
  const community = params.community;

  const rounds = [1, 2, 3];
  let years = [2024, 2025];
  if (params.year === '2024') {
    years = [2024];
  } else if (params.year === '2025') {
    years = [2025];
  }
  const queries: any[] = [];

  for (const year of years) {
    for (const round of rounds) {
      let q1 = supabase.from(`Round_${round}_${year}`).select('*')
        .gte('"AGGR\nMARK"', studentCutoff - 10).lte('"AGGR\nMARK"', studentCutoff + 5)
        .eq('"COMMU\nNITY"', community);
      let q2 = supabase.from(`Round_${round}_${year}`).select('*')
        .gte('"AGGR MARK"', studentCutoff - 10).lte('"AGGR MARK"', studentCutoff + 5)
        .eq('"COMMUNITY"', community);
      let q3 = supabase.from(`Round_${round}_${year}`).select('*')
        .gte('aggr_mark', studentCutoff - 10).lte('aggr_mark', studentCutoff + 5)
        .eq('community', community);

      if (params.district) {
        q1 = q1.ilike('"COLLEGE\nNAME"', `%${params.district}%`);
        q2 = q2.ilike('"COLLEGE NAME"', `%${params.district}%`);
        q3 = q3.ilike('college_name', `%${params.district}%`);
      }
      if (params.college) {
        q1 = q1.ilike('"COLLEGE\nNAME"', `%${params.college}%`);
        q2 = q2.ilike('"COLLEGE NAME"', `%${params.college}%`);
        q3 = q3.ilike('college_name', `%${params.college}%`);
      }
      if (params.branch) {
        q1 = q1.eq('"BRANCH\nCODE"', params.branch);
        q2 = q2.eq('"BRANCH CODE"', params.branch);
        q3 = q3.eq('branch_code', params.branch);
      }

      queries.push(q1.limit(100));
      queries.push(q2.limit(100));
      queries.push(q3.limit(100));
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

  const allPredictions = Array.from(collegeMap.values());

  const safeChoices = allPredictions
    .filter(p => p.previousCutoff <= studentCutoff)
    .sort((a, b) => b.previousCutoff - a.previousCutoff)
    .map(p => ({ ...p, status: 'High' }));

  const ambitiousChoices = allPredictions
    .filter(p => p.previousCutoff > studentCutoff && p.previousCutoff <= studentCutoff + 5)
    .sort((a, b) => a.previousCutoff - b.previousCutoff)
    .map(p => ({ ...p, status: 'Low' }));

  let admissionOdds = 0;
  let trendsData: { name: string; '2024': number }[] = [];
  let topMatch = { college: "No Matches Found", branch: "" };

  if (safeChoices.length > 0) {
    const best = safeChoices[0];
    topMatch = { college: best.college, branch: best.branch };
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(98, Math.max(80, Math.round(85 + diff * 3)));
    trendsData = [
      { name: 'Round 1', '2024': best.previousCutoff + 1.2 },
      { name: 'Round 2', '2024': best.previousCutoff },
      { name: 'Round 3', '2024': best.previousCutoff - 2.5 },
    ];
  } else if (ambitiousChoices.length > 0) {
    const best = ambitiousChoices[0];
    topMatch = { college: best.college, branch: best.branch };
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(79, Math.max(15, Math.round(75 + diff * 10)));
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
    topMatch, admissionOdds, trendsData, safeChoices, ambitiousChoices
  };
}

async function fetchCollegePredictions(params: SearchParams, supabase: any) {
  if (!params.cutoff || !params.community || !params.college) return null;
  const studentCutoff = parseFloat(params.cutoff);
  const community = params.community;
  const collegeSearchTerm = `%${params.college}%`;

  const rounds = [1, 2, 3];
  let years = [2024, 2025];
  if (params.year === '2024') {
    years = [2024];
  } else if (params.year === '2025') {
    years = [2025];
  }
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

  const allPredictions = Array.from(collegeMap.values());

  const safeChoices = allPredictions
    .filter(p => p.previousCutoff <= studentCutoff)
    .sort((a, b) => b.previousCutoff - a.previousCutoff)
    .map(p => ({ ...p, status: 'High' }));

  const ambitiousChoices = allPredictions
    .filter(p => p.previousCutoff > studentCutoff && p.previousCutoff <= studentCutoff + 5)
    .sort((a, b) => a.previousCutoff - b.previousCutoff)
    .map(p => ({ ...p, status: 'Low' }));

  let admissionOdds = 0;
  let trendsData: { name: string; '2024': number }[] = [];
  let topMatch = { college: actualCollegeName, branch: "All Branches" };

  if (safeChoices.length > 0) {
    const best = safeChoices[0];
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(98, Math.max(80, Math.round(85 + diff * 3)));
    trendsData = [
      { name: 'Round 1', '2024': best.previousCutoff + 1.2 },
      { name: 'Round 2', '2024': best.previousCutoff },
      { name: 'Round 3', '2024': best.previousCutoff - 2.5 },
    ];
  } else if (ambitiousChoices.length > 0) {
    const best = ambitiousChoices[0];
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(79, Math.max(15, Math.round(75 + diff * 10)));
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
    topMatch, admissionOdds, trendsData, safeChoices, ambitiousChoices, isCollegeSearch: true, searchedCollege: actualCollegeName
  };
}

async function fetchDistrictPredictions(params: SearchParams, supabase: any) {
  if (!params.cutoff || !params.community || !params.district) return null;
  const studentCutoff = parseFloat(params.cutoff);
  const community = params.community;
  const districtSearchTerm = `%${params.district}%`;

  const rounds = [1, 2, 3];
  let years = [2024, 2025];
  if (params.year === '2024') {
    years = [2024];
  } else if (params.year === '2025') {
    years = [2025];
  }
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

  const allPredictions = Array.from(collegeMap.values());

  const safeChoices = allPredictions
    .filter(p => p.previousCutoff <= studentCutoff)
    .sort((a, b) => b.previousCutoff - a.previousCutoff)
    .map(p => ({ ...p, status: 'High' }));

  const ambitiousChoices = allPredictions
    .filter(p => p.previousCutoff > studentCutoff && p.previousCutoff <= studentCutoff + 5)
    .sort((a, b) => a.previousCutoff - b.previousCutoff)
    .map(p => ({ ...p, status: 'Low' }));

  let admissionOdds = 0;
  let trendsData: { name: string; '2024': number }[] = [];
  let topMatch = { college: `Top Match in ${actualDistrict}`, branch: "All Branches" };

  if (safeChoices.length > 0) {
    const best = safeChoices[0];
    topMatch.college = best.college;
    topMatch.branch = best.branch;
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(98, Math.max(80, Math.round(85 + diff * 3)));
    trendsData = [
      { name: 'Round 1', '2024': best.previousCutoff + 1.2 },
      { name: 'Round 2', '2024': best.previousCutoff },
      { name: 'Round 3', '2024': best.previousCutoff - 2.5 },
    ];
  } else if (ambitiousChoices.length > 0) {
    const best = ambitiousChoices[0];
    topMatch.college = best.college;
    topMatch.branch = best.branch;
    const diff = studentCutoff - best.previousCutoff;
    admissionOdds = Math.min(79, Math.max(15, Math.round(75 + diff * 10)));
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
    topMatch, admissionOdds, trendsData, safeChoices, ambitiousChoices, isCollegeSearch: true, searchedCollege: `${actualDistrict} District`
  };
}

async function fetchRankPredictions(params: SearchParams, supabase: any) {
  if (!params.cutoff || !params.community || !params.rank) return null;
  const studentCutoff = parseFloat(params.cutoff);
  const studentRank = parseInt(params.rank);
  const community = params.community;

  const rounds = [1, 2, 3];
  let years = [2024, 2025];
  if (params.year === '2024') {
    years = [2024];
  } else if (params.year === '2025') {
    years = [2025];
  }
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
      
      if (rowRank === 0) return;
      
      const key = `${colName}-${branch}`;
      if (!collegeMap.has(key) || rowRank < collegeMap.get(key).previousRank) {
        collegeMap.set(key, { id: key, college: colName, branch: branch, previousCutoff: mark, previousRank: rowRank });
      }
    });
  });

  const allPredictions = Array.from(collegeMap.values());

  const safeChoices = allPredictions
    .filter(p => p.previousRank >= studentRank)
    .sort((a, b) => a.previousRank - b.previousRank)
    .map(p => ({ ...p, status: 'High' }));

  const ambitiousChoices = allPredictions
    .filter(p => p.previousRank < studentRank && p.previousRank >= studentRank - 10000)
    .sort((a, b) => b.previousRank - a.previousRank)
    .map(p => ({ ...p, status: 'Low' }));

  let admissionOdds = 0;
  let trendsData: { name: string; '2024': number }[] = [];
  let topMatch = { college: "No Matches Found", branch: "" };

  if (safeChoices.length > 0) {
    const best = safeChoices[0];
    topMatch = { college: best.college, branch: best.branch };
    const diff = studentRank - best.previousRank;
    admissionOdds = Math.min(98, Math.max(80, Math.round(85 - (diff / 200))));
    trendsData = [
      { name: 'Round 1', '2024': best.previousCutoff + 1.2 },
      { name: 'Round 2', '2024': best.previousCutoff },
      { name: 'Round 3', '2024': best.previousCutoff - 2.5 },
    ];
  } else if (ambitiousChoices.length > 0) {
    const best = ambitiousChoices[0];
    topMatch = { college: best.college, branch: best.branch };
    const diff = studentRank - best.previousRank;
    admissionOdds = Math.min(79, Math.max(15, Math.round(75 - (diff / 200))));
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
    topMatch, admissionOdds, trendsData, safeChoices, ambitiousChoices, isCollegeSearch: true, searchedCollege: `Rank: ${studentRank}`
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
  const selectedYear = resolvedParams.year || 'now';

  if (view === 'general') {
    const dashboardData = await fetchPredictions(resolvedParams, supabaseAdmin);
    return dashboardData ? <Dashboard data={{ ...dashboardData, view, selectedYear }} /> : <div>Failed to load data</div>;
  }
  
  if (view === 'college') {
    if (!resolvedParams.college) {
      const collegeList = await fetchAllColleges(supabaseAdmin);
      return <SearchableDropdown type="college" colleges={collegeList} />;
    }
    const dashboardData = await fetchCollegePredictions(resolvedParams, supabaseAdmin);
    return dashboardData ? <Dashboard data={{ ...dashboardData, view, selectedYear }} /> : <div>Failed to load data</div>;
  }

  if (view === 'district') {
    if (!resolvedParams.district) {
      return <SearchableDropdown type="district" />;
    }
    const dashboardData = await fetchDistrictPredictions(resolvedParams, supabaseAdmin);
    return dashboardData ? <Dashboard data={{ ...dashboardData, view, selectedYear }} /> : <div>Failed to load data</div>;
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
    return dashboardData ? <Dashboard data={{ ...dashboardData, view, selectedYear }} /> : <div>Failed to load data</div>;
  }

  if (view === 'previous-year') {
    const dashboardData = await fetchPreviousYearCutoff(resolvedParams, supabaseAdmin);
    return dashboardData ? <Dashboard data={{ ...dashboardData, view, selectedYear }} /> : <div>Failed to load data</div>;
  }

  return <div>Unknown view selected.</div>;
}

