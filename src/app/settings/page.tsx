'use client';

import { useState, useEffect } from 'react';
import { Save, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const [formData, setFormData] = useState({
    phone: '',
    callmebot_apikey: '',
    intensity: 'moderate',
    nudge_time: '07:00',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'saving' | 'success' | 'error'>('loading');

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.data) {
          setFormData({
            phone: data.data.phone || '',
            callmebot_apikey: data.data.callmebot_apikey || '',
            intensity: data.data.intensity || 'moderate',
            nudge_time: data.data.nudge_time || '07:00',
          });
        }
        setStatus('idle');
      })
      .catch(() => setStatus('error'));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('saving');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setStatus('success');
        setTimeout(() => setStatus('idle'), 3000);
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  if (status === 'loading') {
    return <div className="min-h-screen bg-neutral-950 flex items-center justify-center"><Loader2 className="w-8 h-8 text-indigo-500 animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-neutral-950 p-4 text-neutral-100">
      <div className="max-w-xl mx-auto pt-8">
        <Link href="/" className="inline-flex items-center text-neutral-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" /> Back to Dashboard
        </Link>
        
        <h1 className="text-3xl font-bold mb-8 text-white">Settings</h1>

        <form onSubmit={handleSubmit} className="space-y-6 bg-neutral-900 p-6 sm:p-8 rounded-3xl border border-neutral-800">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-2">WhatsApp Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="+1234567890"
              />
              <p className="text-xs text-neutral-500 mt-2">Include country code, no spaces or + (e.g. 34123456789)</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-2">CallMeBot API Key</label>
              <input
                type="text"
                value={formData.callmebot_apikey}
                onChange={(e) => setFormData({ ...formData, callmebot_apikey: e.target.value })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="123456"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-2">Workout Intensity</label>
              <select
                value={formData.intensity}
                onChange={(e) => setFormData({ ...formData, intensity: e.target.value })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors appearance-none"
              >
                <option value="light">Light</option>
                <option value="moderate">Moderate</option>
                <option value="intense">Intense</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-2">Daily Nudge Time (UTC)</label>
              <input
                type="time"
                value={formData.nudge_time}
                onChange={(e) => setFormData({ ...formData, nudge_time: e.target.value })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                style={{ colorScheme: 'dark' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={status === 'saving'}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl transition-all active:scale-95 flex items-center justify-center mt-8"
          >
            {status === 'saving' ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : status === 'success' ? (
              'Saved Successfully!'
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" /> Save Settings
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
