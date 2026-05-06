'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';

export default function LogWeightPage() {
  const [weight, setWeight] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;

    setStatus('loading');
    try {
      const res = await fetch('/api/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weight: parseFloat(weight) }),
      });

      if (res.ok) {
        setStatus('success');
        setTimeout(() => router.push('/'), 2000);
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4 text-neutral-100">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold mb-8 text-center text-white">Log Today's Weight</h1>
        
        {status === 'success' ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-12 animate-in fade-in zoom-in duration-500">
            <CheckCircle2 className="w-20 h-20 text-emerald-500" />
            <p className="text-xl font-medium text-emerald-400">Weight logged successfully!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="00.0"
                className="w-full bg-neutral-900 border-2 border-neutral-800 rounded-3xl py-8 px-8 text-6xl text-center font-bold text-white placeholder:text-neutral-700 focus:outline-none focus:border-indigo-500 transition-colors"
                required
              />
              <span className="absolute right-8 top-1/2 -translate-y-1/2 text-2xl text-neutral-500 font-medium">
                kg
              </span>
            </div>
            
            <button
              type="submit"
              disabled={status === 'loading' || !weight}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white font-bold text-xl py-5 rounded-2xl transition-all active:scale-95 flex items-center justify-center"
            >
              {status === 'loading' ? <Loader2 className="w-8 h-8 animate-spin" /> : 'Save Weight'}
            </button>
            
            {status === 'error' && (
              <p className="text-red-500 text-center font-medium">Failed to save weight. Please try again.</p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
