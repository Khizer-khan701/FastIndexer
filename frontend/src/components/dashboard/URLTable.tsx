import React from 'react';
import { URLRecord } from '@/types';
import { cn, formatDate } from '@/lib/utils';
import { CheckCircle2, Clock, XCircle, ExternalLink, MoreVertical } from 'lucide-react';

const statusConfig = {
  pending: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100', label: 'Pending' },
  submitted: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100', label: 'Submitted' },
  indexed: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100', label: 'Indexed' },
  failed: { icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-100', label: 'Failed' },
};

export function URLTable({ data, loading }: { data: URLRecord[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-6 border-b border-slate-100 animate-pulse flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-64 bg-slate-100 rounded"></div>
              <div className="h-3 w-32 bg-slate-50 rounded"></div>
            </div>
            <div className="h-8 w-24 bg-slate-100 rounded-full"></div>
          </div>
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Clock className="text-slate-300" size={32} />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">No URLs found</h3>
        <p className="text-slate-500 mt-2">Submit your first batch of URLs to see them here.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">URL Information</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date Submitted</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((record) => {
              const config = statusConfig[record.status];
              const StatusIcon = config.icon;
              
              return (
                <tr key={record.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-slate-900 truncate max-w-md" title={record.url}>
                        {record.url}
                      </span>
                      {record.error_message && (
                        <span className="text-xs text-rose-500 mt-1">{record.error_message}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                      config.color, config.bg, config.border
                    )}>
                      <StatusIcon size={12} />
                      {config.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {formatDate(record.created_at)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <a 
                        href={record.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 text-slate-400 hover:text-brand-500 hover:bg-brand-50 rounded-lg transition-all"
                      >
                        <ExternalLink size={16} />
                      </a>
                      <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
