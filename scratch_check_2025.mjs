import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vdzvfohqctvqoeoshnzh.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

async function check() {
  const tablesToTry = [
    'Round_1_2024', 'Round_2_2024', 'Round_3_2024',
    'Round_1_2025', 'Round_2_2025', 'Round_3_2025'
  ];
  
  for (const t of tablesToTry) {
    const { data, error } = await supabase.from(t).select('*').limit(1);
    if (error) {
      console.log(`[${t}] Error:`, error.message);
    } else if (data && data.length > 0) {
      console.log(`\n✅ SUCCESS! Table ${t} has data! Columns:`);
      console.log(Object.keys(data[0]));
      console.log(`First row sample for ${t}:`);
      console.log(data[0]);
    } else {
      console.log(`[${t}] returns NO DATA.`);
    }
  }
}

check();
