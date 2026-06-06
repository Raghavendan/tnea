"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, MapPin, GraduationCap } from 'lucide-react';

const TN_DISTRICTS = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", 
  "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", 
  "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", 
  "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", 
  "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", 
  "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"
];

export default function SearchableDropdown({ type, colleges = [] }: { type: 'college' | 'district', colleges?: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  
  // We can just use the provided districts. For colleges, since fetching all 500+ might be slow,
  // we'll just allow them to type and submit, or ideally we'd have a list. 
  // For simplicity, we'll let them type the college name and search.
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    const params = new URLSearchParams(searchParams.toString());
    params.set(type, searchTerm.trim());
    router.push(`/dashboard?${params.toString()}`);
  };

  const Icon = type === 'district' ? MapPin : GraduationCap;
  const placeholder = type === 'district' ? "Search for a district (e.g., Chennai)" : "Search for a college (e.g., Anna University)";
  const title = type === 'district' ? "Select Target District" : "Select Target College";

  return (
    <div className="bg-white/70 backdrop-blur-xl border border-slate-200/60 rounded-3xl p-5 sm:p-8 text-center shadow-lg max-w-2xl mx-auto mt-4 sm:mt-10">
      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
        <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
      </div>
      <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">{title}</h2>
      <p className="text-sm sm:text-base text-slate-600 mb-6 sm:mb-8">Enter the name below to view predictions specific to your choice.</p>
      
      <form onSubmit={handleSearch} className="relative max-w-lg mx-auto">
        <div className="relative">
          {type === 'district' ? (
            <select
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-4 pl-12 text-slate-900 shadow-sm focus:ring-2 focus:ring-blue-500 appearance-none"
              required
            >
              <option value="" disabled>Select a District</option>
              {TN_DISTRICTS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          ) : (
            <>
              <input
                type="text"
                list="colleges-list"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-4 pl-12 text-slate-900 shadow-sm focus:ring-2 focus:ring-blue-500"
                required
              />
              <datalist id="colleges-list">
                {colleges.map(c => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </>
          )}
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        </div>
        <button
          type="submit"
          className="mt-4 w-full py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors shadow-md"
        >
          View Predictions
        </button>
      </form>
    </div>
  );
}
