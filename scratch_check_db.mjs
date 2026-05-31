import { createClient } from '@supabase/supabase-js';

const supabase = createClient('https://vdzvfohqctvqoeoshnzh.supabase.co', 'sb_publishable_-yjHrYudVQZjKoPuy6Lh6g_sJ1LTOO7');

async function check() {
  const tablesToTry = ['Round_1_2024', 'Round_2_2024', 'Round_3_2024'];
  let anyData = false;
  
  for (const t of tablesToTry) {
    const { data, error } = await supabase.from(t).select('*').limit(1);
    if (error) {
      console.log(`[${t}] Error:`, error.message);
    } else if (data && data.length > 0) {
      anyData = true;
      console.log(`\n✅ SUCCESS! Table ${t} has data! Columns:`);
      console.log(Object.keys(data[0]));
      console.log(`First row sample for ${t}:`);
      console.log(data[0]);
    } else {
      console.log(`[${t}] returns NO DATA (Array is empty). If you uploaded data, RLS is likely still enabled.`);
    }
  }
}

check();
