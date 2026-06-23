import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://vdzvfohqctvqoeoshnzh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkenZmb2hxY3R2cW9lb3NobnpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODYwNzg3MywiZXhwIjoyMDk0MTgzODczfQ.C_32X3tadRgXb3xz0xlpszTdk20bgdnmY-vTQWlSGsw'
);

async function check() {
  const { data, error } = await supabase.from('Round_1_2024').select('*').limit(2000);
  if (error) {
    console.error(error);
    return;
  }
  const branches = new Set();
  data.forEach(row => {
    const b = row['BRANCH\nCODE'] || row['BRANCH CODE'] || row['branch_code'];
    if (b) branches.add(b);
  });
  console.log(`Found ${branches.size} unique branches in first 2000 rows.`);
  console.log(Array.from(branches).sort());
}

check();
