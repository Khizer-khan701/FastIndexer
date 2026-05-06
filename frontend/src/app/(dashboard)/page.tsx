'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DashboardStats, URLRecord } from '@/types';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { URLTable } from '@/components/dashboard/URLTable';
import { 
  Globe, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { data: stats, isFetching: statsFetching, refetch: refetchStats } = useQuery<DashboardStats>({
    queryKey: ['stats'],
    queryFn: async () => {
      const res = await api.get('/analytics/stats/');
      return res.data;
    },
    refetchInterval: 30000,
  });

  const { data: submissions, isFetching: submissionsFetching, refetch: refetchSubmissions } = useQuery<any[]>({
    queryKey: ['submissions'],
    queryFn: async () => {
      const res = await api.get('/indexer/submissions/');
      return res.data;
    },
  });

  const handleRefresh = async () => {
    const refreshPromise = Promise.all([refetchStats(), refetchSubmissions()]);
    toast.promise(refreshPromise, {
      loading: 'Updating dashboard...',
      success: 'Dashboard updated!',
      error: 'Failed to refresh data.',
    });
  };

  const isRefreshing = statsFetching || submissionsFetching;

  // Handle both paginated ({ results: [] }) and non-paginated ([]) responses
  const submissionsData = Array.isArray(submissions) 
    ? submissions 
    : (submissions as any)?.results || [];

  const allUrls = submissionsData.flatMap((s: any) => s.urls || []) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-slate-500 mt-1">Monitor your URL indexing status and performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50"
          >
            <RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
            Refresh
          </button>
          <Link 
            href="/submit"
            className="flex items-center gap-2 px-6 py-2 bg-brand-500 text-white rounded-xl text-sm font-semibold hover:bg-brand-600 shadow-lg shadow-brand-500/20 transition-all"
          >
            <Plus size={16} />
            New Submission
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total URLs" 
          value={stats?.total || 0} 
          icon={Globe} 
          color="bg-brand-500"
          trend="+12% from last week"
        />
        <StatsCard 
          title="Pending" 
          value={stats?.pending || 0} 
          icon={Clock} 
          color="bg-amber-500"
        />
        <StatsCard 
          title="Indexed" 
          value={stats?.indexed || 0} 
          icon={CheckCircle2} 
          color="bg-emerald-500"
          trend="+5.2% success rate"
        />
        <StatsCard 
          title="Failed" 
          value={stats?.failed || 0} 
          icon={AlertCircle} 
          color="bg-rose-500"
        />
      </div>

      {/* Recent Activity Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Recent Submissions</h2>
          <button className="text-sm font-semibold text-brand-500 hover:text-brand-600">View All</button>
        </div>
        <URLTable data={allUrls.slice(0, 10)} loading={submissionsFetching} />
      </div>
    </div>
  );
}
