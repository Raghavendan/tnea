import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabase = createClient(
  'https://vdzvfohqctvqoeoshnzh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkenZmb2hxY3R2cW9lb3NobnpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODYwNzg3MywiZXhwIjoyMDk0MTgzODczfQ.C_32X3tadRgXb3xz0xlpszTdk20bgdnmY-vTQWlSGsw'
);

const branchMap = {
  "AD": "Artificial Intelligence and Data Science",
  "AE": "Aeronautical Engineering",
  "AG": "Agricultural Engineering",
  "AL": "Artificial Intelligence and Machine Learning",
  "AM": "Automobile Engineering",
  "AO": "Aerospace Engineering",
  "AS": "Aero Space Engineering",
  "AT": "Architecture",
  "AU": "Automobile Engineering",
  "BM": "Biomedical Engineering",
  "BP": "Bio Pharmaceutical Technology",
  "BS": "Biological Sciences and Bioengineering",
  "BT": "Biotechnology",
  "BY": "Bio Technology",
  "CB": "Computer Science and Business Systems",
  "CC": "Chemical and Electrochemical Engineering",
  "CD": "Computer Science and Design",
  "CE": "Civil Engineering",
  "CF": "Civil and Structural Engineering",
  "CG": "Ceramic Technology",
  "CH": "Chemical Engineering",
  "CI": "Computer Science and Engineering (IoT)",
  "CJ": "Computer Science and Engineering (Cyber Security)",
  "CL": "Computer Science and Engineering (Data Science)",
  "CM": "Computer Science and Engineering (AI & ML)",
  "CN": "Computer Science and Engineering (Networks)",
  "CO": "Computer and Communication Engineering",
  "CS": "Computer Science and Engineering",
  "CW": "Computer Science and Technology",
  "EA": "Electrical Engineering",
  "EC": "Electronics and Communication Engineering",
  "EE": "Electrical and Electronics Engineering",
  "EF": "Electronics and Instrumentation Engineering",
  "EI": "Electronics and Instrumentation Engineering",
  "EL": "Electronics and Telecommunication Engineering",
  "EM": "Electronics and Communication (VLSI Design)",
  "EV": "Environmental Engineering",
  "EY": "Energy Engineering",
  "FT": "Food Technology",
  "FY": "Fashion Technology",
  "GI": "Geoinformatics",
  "IB": "Industrial Biotechnology",
  "IE": "Instrumentation and Control Engineering",
  "IM": "Information Technology",
  "IT": "Information Technology",
  "IX": "Industrial Engineering",
  "ME": "Mechanical Engineering",
  "MF": "Manufacturing Engineering",
  "MN": "Mining Engineering",
  "MS": "Material Science and Engineering",
  "MT": "Metallurgical Engineering",
  "MY": "Mechatronics Engineering",
  "MZ": "Medical Electronics",
  "PA": "Plastic Technology",
  "PH": "Pharmaceutical Technology",
  "PM": "Petrochemical Technology",
  "PP": "Petroleum Engineering",
  "PR": "Production Engineering",
  "PS": "Polymer Technology",
  "PT": "Paper and Pulp Technology",
  "RA": "Robotics and Automation",
  "RM": "Robotics and Mechatronics",
  "RP": "Rubber and Plastic Technology",
  "SB": "Structural Engineering",
  "SC": "Safety and Fire Engineering",
  "TX": "Textile Technology"
};

const TN_DISTRICTS = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", 
  "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", 
  "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", 
  "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", 
  "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", 
  "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"
];

async function main() {
  const colleges = new Set();
  const branches = new Set();
  const tables = ['Round_1_2024', 'Round_2_2024', 'Round_3_2024'];
  
  for (const t of tables) {
    const { data, error } = await supabase.from(t).select('*');
    if (error) {
      console.error(`Error reading ${t}:`, error.message);
      continue;
    }
    data.forEach(row => {
      const c = row['COLLEGE\nNAME'] || row['COLLEGE NAME'] || row['college_name'];
      if (c) colleges.add(c.trim());
      
      const b = row['BRANCH\nCODE'] || row['BRANCH CODE'] || row['branch_code'];
      if (b) branches.add(b.trim());
    });
  }
  
  const collegeList = Array.from(colleges).sort();
  const branchList = Array.from(branches).sort().map(code => ({
    code,
    name: branchMap[code] || `${code} Engineering`
  }));
  
  const staticData = {
    districts: TN_DISTRICTS.sort(),
    colleges: collegeList,
    branches: branchList
  };
  
  const outDir = path.join('src', 'utils');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  
  fs.writeFileSync(
    path.join(outDir, 'tnea_static_data.json'),
    JSON.stringify(staticData, null, 2)
  );
  
  console.log(`Successfully generated src/utils/tnea_static_data.json with:`);
  console.log(`- ${staticData.districts.length} districts`);
  console.log(`- ${staticData.colleges.length} colleges`);
  console.log(`- ${staticData.branches.length} branches`);
}

main();
