'use client';

import React from 'react';
import { useAuth } from '@/lib/auth';
import Dashboard from '@/app/(dashboard)/page';
import DashboardLayout from '@/app/(dashboard)/layout';
import LoginPage from '@/app/login/page';
import { Loader2 } from 'lucide-react';

/**
 * Root Page Component
 * Handles the high-level conditional routing based on authentication state.
 */
export default function RootPage() {
  const { user, loading } = useAuth();

  // 1. Show a loading spinner while checking the session
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Initializing FastIndexer...</p>
        </div>
      </div>
    );
  }

  // 2. If no user is found, render the Login Page
  if (!user) {
    return <LoginPage />;
  }

  // 3. If authenticated, render the Dashboard wrapped in its Layout
  return (
    <DashboardLayout>
      <Dashboard />
    </DashboardLayout>
  );
}
