import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Settings, Plus, Flame, Dumbbell, TrendingDown } from 'lucide-react';
import WeightChart from '@/components/WeightChart';
import { format, differenceInDays } from 'date-fns';

export const revalidate = 0; // Disable cache for dashboard

export default async function Dashboard() {
  // Fetch logs
  const { data: logs } = await supabase
    .from('logs')
    .select('*')
    .order('date', { ascending: true });

  // Fetch settings
  const { data: settings } = await supabase
    .from('settings')
    .select('*')
    .limit(1)
    .single();

  // Calculate Streak
  let streak = 0;
  if (logs && logs.length > 0) {
    const sortedLogs = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let currentCheckDate = new Date(today);

    for (let i = 0; i < sortedLogs.length; i++) {
      const logDate = new Date(sortedLogs[i].date);
      logDate.setHours(0, 0, 0, 0);
      const diffDays = differenceInDays(currentCheckDate, logDate);

      if (diffDays === 0) {
        if (i === 0) streak++;
      } else if (diffDays === 1) {
        streak++;
        currentCheckDate = logDate;
      } else if (i === 0 && diffDays === 1) {
        streak++;
        currentCheckDate = logDate;
      } else {
        break;
      }
    }
  }

  // Calculate weight difference
  let weightDiff = 0;
  if (logs && logs.length >= 2) {
    const latest = logs[logs.length - 1].weight;
    const previous = logs[logs.length - 2].weight;
    weightDiff = latest - previous;
  }

  // Today's Workout
  const BRO_SPLIT = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs'];
  const currentSplitDay = settings?.current_split_day || 1;
  const muscleGroup = BRO_SPLIT[(currentSplitDay - 1) % BRO_SPLIT.length];

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-8 pt-4">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
            <p className="text-neutral-400 mt-1">{format(new Date(), 'EEEE, MMMM d')}</p>
          </div>
          <Link 
            href="/settings"
            className="p-3 bg-neutral-900 hover:bg-neutral-800 rounded-full text-neutral-400 hover:text-white transition-colors"
          >
            <Settings className="w-6 h-6" />
          </Link>
        </div>

        {/* Top Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-6 rounded-3xl relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-indigo-400 font-medium">Current Streak</h3>
              <Flame className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-5xl font-bold text-white">{streak}</span>
              <span className="text-indigo-400/80 font-medium">days</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 p-6 rounded-3xl">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-emerald-400 font-medium">Today's Workout</h3>
              <Dumbbell className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-3xl font-bold text-white">{muscleGroup}</span>
              <span className="text-emerald-400/80 font-medium text-sm mt-1">{settings?.intensity || 'moderate'} intensity</span>
            </div>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-neutral-400 font-medium">Latest Weight</h3>
              <TrendingDown className="w-5 h-5 text-neutral-400" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-4xl font-bold text-white">
                {logs && logs.length > 0 ? logs[logs.length - 1].weight : '--'}
              </span>
              <span className="text-neutral-500 font-medium">kg</span>
            </div>
            {weightDiff !== 0 && (
              <p className={`text-sm mt-2 font-medium ${weightDiff > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {weightDiff > 0 ? '+' : ''}{weightDiff.toFixed(1)} kg from last log
              </p>
            )}
          </div>
        </div>

        {/* Chart Section */}
        <div className="bg-neutral-900 border border-neutral-800 p-6 sm:p-8 rounded-3xl">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-white">Progress</h2>
            <Link
              href="/log"
              className="inline-flex items-center text-sm font-semibold bg-white text-black px-4 py-2 rounded-full hover:bg-neutral-200 transition-colors"
            >
              <Plus className="w-4 h-4 mr-1" /> Log Weight
            </Link>
          </div>
          <div className="h-[300px] w-full">
            <WeightChart data={logs || []} />
          </div>
        </div>

      </div>
    </div>
  );
}
