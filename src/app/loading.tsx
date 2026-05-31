import React from 'react';
import LottieLoader from '@/components/LottieLoader';

export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 p-3 sm:p-6 md:p-8 flex items-center justify-center">
      <LottieLoader text="Analyzing historical cutoff data..." />
    </div>
  );
}
