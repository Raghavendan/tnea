import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://vdzvfohqctvqoeoshnzh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkenZmb2hxY3R2cW9lb3NobnpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODYwNzg3MywiZXhwIjoyMDk0MTgzODczfQ.C_32X3tadRgXb3xz0xlpszTdk20bgdnmY-vTQWlSGsw'
);

async function check() {
  const { data, error } = await supabase.from('Round_1_2024').select('"COLLEGE\\nNAME"');
  if (error) {
    console.log(error);
    return;
  }
  const colleges = new Set();
  data.forEach(row => {
    if (row['COLLEGE\nNAME']) colleges.add(row['COLLEGE\nNAME']);
  });
  console.log(`Found ${colleges.size} unique colleges.`);
  console.log(Array.from(colleges).slice(0, 10));
}

check();
