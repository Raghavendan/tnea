"use client";

import React, { useState } from 'react';
import { Calculator, User, BookOpen, Award } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import LottieLoader from './LottieLoader';
import tneaData from '@/utils/tnea_static_data.json';

const glassInput = "w-full bg-white/50 border border-slate-200/60 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all";

export default function PredictorForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [maths, setMaths] = useState<number | ''>('');
  const [physics, setPhysics] = useState<number | ''>('');
  const [chemistry, setChemistry] = useState<number | ''>('');
  const [rank, setRank] = useState<number | ''>('');
  const [community, setCommunity] = useState('BC');
  const [isNavigating, setIsNavigating] = useState(false);
  const [district, setDistrict] = useState('');
  const [college, setCollege] = useState('');
  const [branch, setBranch] = useState('');

  const calculateCutoff = () => {
    const m = Number(maths) || 0;
    const p = Number(physics) || 0;
    const c = Number(chemistry) || 0;
    return m + (p / 2) + (c / 2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || maths === '' || physics === '' || chemistry === '') return;

    setIsNavigating(true);

    const cutoff = calculateCutoff();
    const params = new URLSearchParams({
      name,
      maths: maths.toString(),
      physics: physics.toString(),
      chemistry: chemistry.toString(),
      community,
      cutoff: cutoff.toFixed(2),
      view: 'general'
    });

    if (rank !== '') {
      params.append('rank', rank.toString());
    }
    if (district) {
      params.append('district', district);
    }
    if (college) {
      params.append('college', college);
    }
    if (branch) {
      params.append('branch', branch);
    }

    router.push(`/dashboard?${params.toString()}`);
  };

  return (
    <div className="bg-white/70 backdrop-blur-xl border border-slate-200/60 rounded-3xl p-5 sm:p-8 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1),_0_0_40px_-10px_rgba(59,130,246,0.1)] relative overflow-hidden max-w-2xl mx-auto w-full min-h-[500px]">
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
      
      {isNavigating ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm">
          <LottieLoader text="Calculating your best matches..." />
        </div>
      ) : null}

      <div className="text-center mb-6 relative z-10">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-700 to-emerald-600 p-[2px] shadow-lg shadow-blue-500/25 mb-4">
          <div className="w-full h-full rounded-2xl bg-white/80 backdrop-blur-sm flex items-center justify-center p-2">
            <Image src="/TNEA_LOGO.webp" alt="TNEA Logo" width={64} height={64} className="w-full h-full object-contain" />
          </div>
        </div>

        <h1 className="sr-only">TNEA Predictor - Engineering Admission Forecasting</h1>

        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Enter Your Details</h2>
        <p className="text-slate-600 mt-2">Calculate cutoff and predict your admission chances</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-400" /> Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={glassInput}
              placeholder="e.g. Alex V."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-400" /> Mathematics (100)
            </label>
            <input
              type="number"
              required
              min="0" max="100"
              value={maths}
              onChange={(e) => setMaths(e.target.value === '' ? '' : Number(e.target.value))}
              className={glassInput}
              placeholder="0-100"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-300" /> Physics (100)
            </label>
            <input
              type="number"
              required
              min="0" max="100"
              value={physics}
              onChange={(e) => setPhysics(e.target.value === '' ? '' : Number(e.target.value))}
              className={glassInput}
              placeholder="0-100"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-300" /> Chemistry (100)
            </label>
            <input
              type="number"
              required
              min="0" max="100"
              value={chemistry}
              onChange={(e) => setChemistry(e.target.value === '' ? '' : Number(e.target.value))}
              className={glassInput}
              placeholder="0-100"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Community Category</label>
            <select
              value={community}
              onChange={(e) => setCommunity(e.target.value)}
              className={`${glassInput} appearance-none`}
            >
              <option value="OC" className="bg-white text-slate-900">OC</option>
              <option value="BC" className="bg-white text-slate-900">BC</option>
              <option value="BCM" className="bg-white text-slate-900">BCM</option>
              <option value="MBC" className="bg-white text-slate-900">MBC</option>
              <option value="SC" className="bg-white text-slate-900">SC</option>
              <option value="SCA" className="bg-white text-slate-900">SCA</option>
              <option value="ST" className="bg-white text-slate-900">ST</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">District (Optional)</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className={`${glassInput} appearance-none`}
            >
              <option value="" className="bg-white text-slate-900">All Districts</option>
              {tneaData.districts.map((d: string) => (
                <option key={d} value={d} className="bg-white text-slate-900">{d}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Preferred Branch (Optional)</label>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className={`${glassInput} appearance-none`}
            >
              <option value="" className="bg-white text-slate-900">All Branches</option>
              {tneaData.branches.map((b: { code: string, name: string }) => (
                <option key={b.code} value={b.code} className="bg-white text-slate-900">
                  {b.code} - {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-slate-700">Preferred College (Optional)</label>
            <input
              type="text"
              list="colleges-datalist"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className={glassInput}
              placeholder="Search or select a college..."
            />
            <datalist id="colleges-datalist">
              {tneaData.colleges.map((c: string) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> Expected TNEA Rank (Optional)
            </label>
            <input
              type="number"
              min="1"
              value={rank}
              onChange={(e) => setRank(e.target.value === '' ? '' : Number(e.target.value))}
              className={glassInput}
              placeholder="e.g. 5000"
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-blue-100/50 border border-blue-500/20 flex items-center justify-between mt-6">
          <span className="text-sm font-medium text-blue-800">Calculated Cutoff Score</span>
          <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-emerald-600">
            {calculateCutoff().toFixed(2)}
          </span>
        </div>

        <button
          type="submit"
          className="w-full py-3 sm:py-4 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-bold text-base sm:text-lg shadow-lg shadow-blue-500/30 hover:shadow-emerald-500/50 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <Calculator className="w-5 h-5" />
          Enter Portal
        </button>
      </form>
    </div>
  );
}

