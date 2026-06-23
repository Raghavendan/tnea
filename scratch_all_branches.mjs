import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://vdzvfohqctvqoeoshnzh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkenZmb2hxY3R2cW9lb3NobnpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODYwNzg3MywiZXhwIjoyMDk0MTgzODczfQ.C_32X3tadRgXb3xz0xlpszTdk20bgdnmY-vTQWlSGsw'
);

async function check() {
  const branches = new Set();
  const tables = ['Round_1_2024', 'Round_2_2024', 'Round_3_2024'];
  
  for (const t of tables) {
    const { data, error } = await supabase.from(t).select('*');
    if (error) {
      console.error(`Error reading ${t}:`, error.message);
      continue;
    }
    data.forEach(row => {
      const b = row['BRANCH\nCODE'] || row['BRANCH CODE'] || row['branch_code'];
      if (b) branches.add(b.trim());
    });
  }
  
  console.log(`Found total ${branches.size} unique branches across all 2024 tables.`);
  console.log(JSON.stringify(Array.from(branches).sort()));
}

check();
