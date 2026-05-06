'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Download, BarChart3, PieChart, Activity, FileSpreadsheet } from 'lucide-react';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { URLTable } from '@/components/dashboard/URLTable';
import toast from 'react-hot-toast';

export default function AnalyticsPage() {
  const { data: stats, isLoading: statsLoading } = useQuery<any>({
    queryKey: ['stats'],
    queryFn: async () => {
      const res = await api.get('/analytics/stats/');
      return res.data;
    },
  });

  const { data: submissions, isLoading: submissionsLoading } = useQuery<any[]>({
    queryKey: ['submissions'],
    queryFn: async () => {
      const res = await api.get('/indexer/submissions/');
      return res.data;
    },
  });

  // Handle both paginated ({ results: [] }) and non-paginated ([]) responses
  const submissionsData = Array.isArray(submissions) 
    ? submissions 
    : (submissions as any)?.results || [];

  const allUrls = submissionsData.flatMap((s: any) => s.urls || []) || [];

  const handleExport = async () => {
    try {
      const response = await api.get('/analytics/export/', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `indexer_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      toast.success("Report downloaded successfully!");
    } catch (error) {
      toast.error("Failed to export report.");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <BarChart3 className="text-brand-500" />
            Analytics & Reports
          </h1>
          <p className="text-slate-500 mt-1">Export your data and analyze indexing performance.</p>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 shadow-xl transition-all"
        >
          <Download size={18} />
          Export Full Report (CSV)
        </button>
      </div>

      {/* Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 flex items-center gap-6">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
            <PieChart size={32} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Success Rate</p>
            <h3 className="text-2xl font-bold text-slate-900">
              {stats?.total ? Math.round((stats.indexed / stats.total) * 100) : 0}%
            </h3>
          </div>
        </div>
        
        <div className="bg-white p-8 rounded-2xl border border-slate-200 flex items-center gap-6">
          <div className="p-4 bg-brand-50 text-brand-500 rounded-2xl">
            <Activity size={32} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Active URLs</p>
            <h3 className="text-2xl font-bold text-slate-900">{stats?.submitted || 0}</h3>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 flex items-center gap-6">
          <div className="p-4 bg-slate-50 text-slate-600 rounded-2xl">
            <FileSpreadsheet size={32} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Batches</p>
            <h3 className="text-2xl font-bold text-slate-900">{submissions?.length || 0}</h3>
          </div>
        </div>
      </div>

      {/* Detailed Log Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Historical Performance Logs</h2>
        <URLTable data={allUrls} loading={submissionsLoading} />
      </div>
    </div>
  );
}
