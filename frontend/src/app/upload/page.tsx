'use client';

import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '@/lib/api';
import { Upload, CheckCircle2, AlertCircle, Loader2, FileText, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Status {
  type: 'info' | 'success' | 'error';
  message: string;
}

export default function UploadBook() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    price: '$0.00',
    rating: 'Three',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1543005187-a20c7081624d?auto=format&fit=crop&q=80&w=300'
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles: File[]) => {
      // Logic for reading PDF/TXT can be added here
      setStatus({ type: 'info', message: `Selected: ${acceptedFiles[0].name}. (Metadata parsing not implemented in this demo, please fill manually)` });
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await api.post('/books/upload/', formData);
      setStatus({ type: 'success', message: 'Book uploaded and indexed successfully!' });
      setTimeout(() => router.push(`/books/${res.data.id}`), 2000);
    } catch (err) {
      setStatus({ type: 'error', message: 'Failed to upload book. Check console for details.' });
    } finally {
      setLoading(false);
    }
  };

  const [scraping, setScraping] = useState(false);

  const handleScrape = async () => {
    setScraping(true);
    setStatus(null);
    try {
      await api.post('/books/process/', { pages: 2 });
      setStatus({ type: 'success', message: 'Automated scraping started! New books will appear on the dashboard soon.' });
    } catch (err) {
      setStatus({ type: 'error', message: 'Failed to start automation. Ensure local LLM and scraper drivers are ready.' });
    } finally {
      setScraping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-2">Process <span className="gradient-text">Book Documents</span></h1>
        <p className="text-gray-400">Add custom books or trigger automated intelligence gathering.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div className="glass rounded-3xl p-8 space-y-6 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-pink-600/20 text-pink-400 rounded-full flex items-center justify-center">
            <Sparkles size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold mb-2">Automated Collection</h3>
            <p className="text-gray-400 text-sm">Use our Selenium engine to scrape, analyze, and index books automatically from the web.</p>
          </div>
          <button 
            onClick={handleScrape}
            disabled={scraping}
            className="w-full py-4 rounded-2xl bg-pink-600 hover:bg-pink-700 transition-all font-bold flex items-center justify-center gap-2"
          >
            {scraping ? <Loader2 className="animate-spin" size={20} /> : "Start Auto-Scraper"}
          </button>
        </div>

        <div {...getRootProps()} className={`glass rounded-3xl p-8 flex flex-col items-center justify-center border-2 border-dashed transition-colors cursor-pointer ${isDragActive ? 'border-indigo-500 bg-indigo-500/10' : 'border-gray-700'}`}>
          <input {...getInputProps()} />
          <div className="w-16 h-16 bg-indigo-600/20 text-indigo-400 rounded-full flex items-center justify-center mb-4">
            <Upload size={32} />
          </div>
          <p className="font-bold text-center">Drag & drop book files</p>
          <p className="text-sm text-gray-400 mt-2">Supports PDF, TXT or Markdown</p>
        </div>
      </div>

      <div className="glass rounded-3xl p-8">
        <h3 className="text-xl font-bold mb-6">Manual Entry / Custom Upload</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-bold text-gray-400 mb-1 block">Title</label>
              <input 
                required
                type="text" 
                className="w-full rounded-xl p-3" 
                value={formData.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, title: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-400 mb-1 block">Author</label>
              <input 
                required
                type="text" 
                className="w-full rounded-xl p-3" 
                value={formData.author}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, author: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-bold text-gray-400 mb-1 block">Description</label>
              <textarea 
                required
                rows={4}
                className="w-full rounded-xl p-3" 
                value={formData.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({...formData, description: e.target.value})}
              />
            </div>
          </div>
          
          <div className="col-span-full">
            {status && (
              <div className={`p-4 rounded-xl flex items-center gap-3 mb-4 ${status.type === 'success' ? 'bg-green-500/10 text-green-400' : status.type === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
                {status.type === 'success' ? <CheckCircle2 size={20}/> : status.type === 'error' ? <AlertCircle size={20}/> : <FileText size={20}/>}
                <p className="text-sm font-medium">{status.message}</p>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full py-4 rounded-2xl flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : "Process & Index Document"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
