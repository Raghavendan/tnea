"use client";

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { LayoutDashboard, School, Award, History, MapPin, Home } from 'lucide-react';
import Image from 'next/image';

const navItems = [
  { name: 'General Prediction', view: 'general', icon: LayoutDashboard },
  { name: 'College wise', view: 'college', icon: School },
  { name: 'Rank wise', view: 'rank', icon: Award },
  { name: 'District wise', view: 'district', icon: MapPin },
  { name: 'Previous Year Cutoff', view: 'previous-year', icon: History },
];

export default function Sidebar() {
  const searchParams = useSearchParams();
  const currentView = searchParams.get('view') || 'general';

  // Helper to maintain existing search params while updating the 'view'
  const createQueryString = (view: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('view', view);
    return params.toString();
  };

  return (
    <>
      <aside className="w-64 flex-shrink-0 bg-white/70 backdrop-blur-xl border-r border-slate-200/60 h-screen sticky top-0 flex flex-col hidden md:flex">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 to-emerald-600 p-[2px] shadow-sm">
            <div className="w-full h-full rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center p-1">
              <Image src="/TNEA_LOGO.webp" alt="TNEA" width={32} height={32} className="w-full h-full object-contain" />
            </div>
          </div>
          <span className="font-bold text-slate-800 text-lg tracking-tight">TNEA Predictor</span>
        </Link>

        <nav className="space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-slate-600 hover:bg-blue-50/80 hover:text-blue-700 transition-all duration-200"
          >
            <Home className="w-5 h-5 text-slate-400" />
            Back to Home
          </Link>
          <div className="h-px bg-slate-200/60 my-2" />

          {navItems.map((item) => {
            const isActive = currentView === item.view;
            const Icon = item.icon;
            return (
              <Link
                key={item.view}
                href={`/dashboard?${createQueryString(item.view)}`}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-600 hover:bg-blue-50/80 hover:text-blue-700'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6">
        <div className="p-4 rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 border border-slate-200/60">
          <p className="text-xs text-slate-500 font-medium">Student Profile</p>
          <p className="text-sm font-semibold text-slate-800 mt-1 truncate">
            {searchParams.get('name') || 'Guest'}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-slate-500">Cutoff</span>
            <span className="text-xs font-bold text-emerald-600">{searchParams.get('cutoff') || '--'}</span>
          </div>
        </div>
      </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-2xl border-t border-slate-200/80 z-50 px-1 py-2 flex justify-between items-center shadow-[0_-10px_40px_rgba(0,0,0,0.05)] pb-safe overflow-x-auto hide-scrollbar">
        <Link
          href="/"
          className="flex flex-col items-center justify-center p-2 min-w-[72px] rounded-2xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all duration-300"
        >
          <Home className="w-5 h-5 mb-1 stroke-2" />
          <span className="text-[10px] leading-tight text-center font-medium">Home</span>
        </Link>
        {navItems.map((item) => {
          const isActive = currentView === item.view;
          const Icon = item.icon;
          return (
            <Link
              key={item.view}
              href={`/dashboard?${createQueryString(item.view)}`}
              className={`flex flex-col items-center justify-center p-2 min-w-[72px] rounded-2xl transition-all duration-300 ${
                isActive 
                  ? 'text-blue-600 bg-blue-50/80 scale-105' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-5 h-5 mb-1 ${isActive ? 'text-blue-600 stroke-[2.5px]' : 'stroke-2'}`} />
              <span className={`text-[10px] leading-tight text-center ${isActive ? 'font-bold' : 'font-medium'}`}>{item.name.replace(' Prediction', '').replace(' Cutoff', '')}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
