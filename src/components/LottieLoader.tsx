"use client";

import React from 'react';
import Lottie from 'lottie-react';
import loaderAnimation from './loader.json';

export default function LottieLoader({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] w-full">
      <div className="w-48 h-48 sm:w-64 sm:h-64">
        <Lottie animationData={loaderAnimation} loop={true} />
      </div>
      <p className="mt-4 text-slate-600 font-medium animate-pulse">{text}</p>
    </div>
  );
}
