import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://vdzvfohqctvqoeoshnzh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkenZmb2hxY3R2cW9lb3NobnpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODYwNzg3MywiZXhwIjoyMDk0MTgzODczfQ.C_32X3tadRgXb3xz0xlpszTdk20bgdnmY-vTQWlSGsw'
);

async function check() {
  const tablesToTry = ['Round_1_2024', 'Round_2_2024', 'Round_3_2024'];
  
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
