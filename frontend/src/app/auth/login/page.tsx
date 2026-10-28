'use client';

import React, { Suspense } from 'react';
import { AuthPage } from '@/components/ui/auth-page';

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#030712] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#0066cc] border-t-transparent animate-spin" />
        </div>
      }
    >
      <AuthPage />
    </Suspense>
  );
}
