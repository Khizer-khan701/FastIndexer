'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Send, Upload, FileText, X, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function SubmitPage() {
  const [urlInput, setUrlInput] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.name.endsWith('.csv')) {
        setFile(droppedFile);
        setUrlInput(''); // Clear text input if file is selected
      } else {
        toast.error("Please upload a CSV file");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUrlInput('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const urls = urlInput.split('\n').map(u => u.trim()).filter(u => u !== '');
    
    if (urls.length === 0 && !file) {
      toast.error("Please provide URLs or upload a CSV file");
      return;
    }

    setIsSubmitting(true);
    const loadingToast = toast.loading("Submitting URLs...");

    try {
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        await api.post('/indexer/submissions/bulk-submit/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/indexer/submissions/bulk-submit/', { urls });
      }

      toast.success("URLs submitted successfully!", { id: loadingToast });
      router.push('/');
    } catch (error: any) {
      const message = error.response?.data?.error || "Submission failed. Please check your URLs/CSV.";
      toast.error(message, { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Submit New URLs</h1>
        <p className="text-slate-500 mt-1">Accelerate indexing by submitting single or bulk URLs.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Method Selection Toggle (Visual only, both are shown) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Manual Input */}
          <div className={cn(
            "bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all",
            urlInput && "ring-2 ring-brand-500 border-transparent"
          )}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-brand-50 text-brand-500 rounded-lg">
                <FileText size={20} />
              </div>
              <h3 className="font-semibold text-slate-900">Manual Submission</h3>
            </div>
            <textarea
              className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-all resize-none"
              placeholder="Paste your URLs here (one per line)...&#10;https://example.com/page1&#10;https://example.com/page2"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (e.target.value) setFile(null);
              }}
              disabled={isSubmitting || !!file}
            />
          </div>

          {/* CSV Upload */}
          <div 
            className={cn(
              "bg-white p-6 rounded-2xl border-2 border-dashed transition-all relative flex flex-col justify-center text-center",
              dragActive ? "border-brand-500 bg-brand-50/50" : "border-slate-200 bg-white",
              file ? "border-emerald-500 bg-emerald-50/20" : "hover:border-brand-300 hover:bg-slate-50/50"
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="flex items-center gap-3 mb-4 text-left">
              <div className={cn("p-2 rounded-lg", file ? "bg-emerald-100 text-emerald-600" : "bg-brand-50 text-brand-500")}>
                <Upload size={20} />
              </div>
              <h3 className="font-semibold text-slate-900">CSV Upload</h3>
            </div>
            
            {file ? (
              <div className="py-8 flex flex-col items-center">
                <CheckCircle className="text-emerald-500 mb-2" size={40} />
                <p className="text-sm font-semibold text-slate-900">{file.name}</p>
                <button 
                  type="button"
                  onClick={() => setFile(null)}
                  className="mt-4 text-xs font-bold text-rose-500 hover:underline flex items-center gap-1"
                >
                  <X size={12} /> Remove File
                </button>
              </div>
            ) : (
              <div className="py-8">
                <p className="text-sm text-slate-600">Drag and drop your CSV file here</p>
                <p className="text-xs text-slate-400 mt-1">Must contain a "url" column</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-6 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-all"
                  disabled={!!urlInput}
                >
                  Browse Files
                </button>
              </div>
            )}
            <input 
              ref={fileInputRef}
              type="file" 
              accept=".csv" 
              className="hidden" 
              onChange={handleFileChange}
            />
          </div>
        </div>

        {/* Requirements Box */}
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle size={18} className="text-blue-500 mt-0.5" />
          <div className="text-sm text-blue-700">
            <p className="font-semibold">Submission Guidelines:</p>
            <ul className="list-disc ml-4 mt-1 space-y-1">
              <li>Ensure URLs are reachable and return a 200 OK status.</li>
              <li>Avoid pages with <code>noindex</code> tags or <code>robots.txt</code> blocks.</li>
              <li>CSV files must have a header column named <strong>url</strong>.</li>
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-3 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || (!urlInput && !file)}
            className={cn(
              "flex items-center gap-2 px-10 py-3 bg-brand-500 text-white rounded-xl font-bold shadow-lg shadow-brand-500/25 transition-all",
              (isSubmitting || (!urlInput && !file)) ? "opacity-50 cursor-not-allowed" : "hover:bg-brand-600 hover:-translate-y-0.5"
            )}
          >
            {isSubmitting ? (
              <RefreshCw size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
            Start Indexing
          </button>
        </div>
      </form>
    </div>
  );
}
