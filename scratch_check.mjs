import { createClient } from '@supabase/supabase-js';

const supabase = createClient('https://vdzvfohqctvqoeoshnzh.supabase.co', 'sb_publishable_-yjHrYudVQZjKoPuy6Lh6g_sJ1LTOO7');

async function check() {
  const tablesToTry = ['Round_2_2024', 'Round_3_2024', 'Round_1_2025'];
  
  for (const t of tablesToTry) {
    const { data, error } = await supabase.from(t).select('*').limit(1);
    if (error) {
      console.log(`Table ${t} error:`, error.message);
    } else if (data && data.length > 0) {
      console.log(`\n✅ SUCCESS! Table ${t} exists. Columns are:`);
      console.log(Object.keys(data[0]));
      console.log("First row data:");
      console.log(data[0]);
    } else {
      console.log(`Table ${t} is empty.`);
    }
  }
}

check();
