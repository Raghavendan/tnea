import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://vdzvfohqctvqoeoshnzh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkenZmb2hxY3R2cW9lb3NobnpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODYwNzg3MywiZXhwIjoyMDk0MTgzODczfQ.C_32X3tadRgXb3xz0xlpszTdk20bgdnmY-vTQWlSGsw'
);

async function check() {
  const colleges = new Set();
  const tables = ['Round_1_2024', 'Round_2_2024', 'Round_3_2024'];
  
  console.time('fetch_colleges');
  for (const t of tables) {
    // Attempt selecting only the college name column
    const { data, error } = await supabase.from(t).select('"COLLEGE\\nNAME", "COLLEGE NAME", college_name');
    if (error) {
      // If it fails, fallback to select * or try specific column
      const { data: data2, error: error2 } = await supabase.from(t).select('*');
      if (error2) {
        console.error(`Error reading ${t}:`, error2.message);
        continue;
      }
      data2.forEach(row => {
        const c = row['COLLEGE\nNAME'] || row['COLLEGE NAME'] || row['college_name'];
        if (c) colleges.add(c.trim());
      });
    } else {
      data.forEach(row => {
        const c = row['COLLEGE\nNAME'] || row['COLLEGE NAME'] || row['college_name'];
        if (c) colleges.add(c.trim());
      });
    }
  }
  console.timeEnd('fetch_colleges');
  console.log(`Found total ${colleges.size} unique colleges.`);
}

check();
