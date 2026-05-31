import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vdzvfohqctvqoeoshnzh.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_-yjHrYudVQZjKoPuy6Lh6g_sJ1LTOO7';
const supabase = createClient(supabaseUrl, supabaseKey);

async function testPrediction() {
  const studentCutoff = 195; // e.g. Maths 95, Phys 100, Chem 100
  const community = 'BC';

  console.log(`Testing prediction for Cutoff: ${studentCutoff}, Community: ${community}`);

  const rounds = [1, 2, 3];
  const years = [2024]; // We know they only have 2024
  const queries = [];

  for (const year of years) {
    for (const round of rounds) {
      // 1. Query exact case "Round_X_YYYY" with newlines
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('"AGGR\nMARK"', studentCutoff - 10)
          .lte('"AGGR\nMARK"', studentCutoff + 5)
          .eq('"COMMU\nNITY"', community).limit(10)
          .then(res => ({ ...res, label: `Round_${round}_${year} newlines with quotes` }))
      );
      // 2. Query exact case "Round_X_YYYY" with Excel column names
      queries.push(
        supabase.from(`Round_${round}_${year}`).select('*')
          .gte('"AGGR MARK"', studentCutoff - 10)
          .lte('"AGGR MARK"', studentCutoff + 5)
          .eq('"COMMUNITY"', community).limit(10)
          .then(res => ({ ...res, label: `Round_${round}_${year} spaces with quotes` }))
      );
    }
  }

  const results = await Promise.all(queries);
  
  let totalRowsFound = 0;
  
  results.forEach(res => {
    if (res.error) {
      console.log(`[${res.label}] Error:`, res.error.message);
    } else if (res.data && res.data.length > 0) {
      totalRowsFound += res.data.length;
      console.log(`\n✅ [${res.label}] returned ${res.data.length} rows!`);
      const first = res.data[0];
      const colName = first.college_name || first['COLLEGE\nNAME'] || first['COLLEGE NAME'];
      const mark = first.aggr_mark || first['AGGR\nMARK'] || first['AGGR MARK'];
      console.log(`   Sample -> College: ${colName}, Mark: ${mark}`);
    }
  });

  if (totalRowsFound === 0) {
    console.log("\n❌ NO MATCHES FOUND. The query filters might be wrong, or data is missing.");
  } else {
    console.log(`\n🎉 SUCCESS! Found ${totalRowsFound} predictions matching the criteria.`);
  }
}

testPrediction();
