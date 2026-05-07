import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const maxDuration = 60; // Allow more time for Claude API

const BRO_SPLIT = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs'];

export async function GET(request: Request) {
  try {
    // Basic authorization for cron (using standard Bearer token)
    const authHeader = request.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new Response('Unauthorized', { status: 401 });
    }

    // Fetch settings
    const { data: settings, error: settingsError } = await supabase
      .from('settings')
      .select('*')
      .limit(1)
      .single();

    if (settingsError || !settings) {
      return NextResponse.json({ error: 'Settings not found' }, { status: 400 });
    }

    // Check if the current hour matches the user's configured nudge_time
    const currentUtcHour = new Date().getUTCHours();
    const nudgeHour = settings.nudge_time ? parseInt(settings.nudge_time.split(':')[0], 10) : 7;
    
    if (currentUtcHour !== nudgeHour) {
      return NextResponse.json({ success: true, message: `Skipped: current hour (${currentUtcHour}) does not match nudge_time (${nudgeHour})` });
    }

    // Fetch streak (calculate from logs)
    const { data: logs } = await supabase
      .from('logs')
      .select('date')
      .order('date', { ascending: false });

    let streak = 0;
    if (logs && logs.length > 0) {
      // Simple streak calculation
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let currentCheckDate = new Date(today);

      for (let i = 0; i < logs.length; i++) {
        const logDate = new Date(logs[i].date);
        logDate.setHours(0, 0, 0, 0);

        const diffTime = Math.abs(currentCheckDate.getTime() - logDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
          // Logged today, streak continues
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

    const currentSplitDay = settings.current_split_day || 1;
    const muscleGroup = BRO_SPLIT[(currentSplitDay - 1) % BRO_SPLIT.length];
    const intensity = settings.intensity || 'moderate';

    // Call Claude
    const prompt = `Generate a dumbbell-only ${intensity} intensity workout for ${muscleGroup} day. 
Keep it concise, just the exercises with sets and reps. Format it cleanly. No intro/outro chat.`;

    const msg = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20240620',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }],
    });

    const workoutText = (msg.content[0] as any).text || '';

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://wokout.vercel.app';
    const message = `Good morning 💪 Day ${streak} streak\nToday: ${muscleGroup} day (${intensity})\n\n${workoutText}\n\nLog your weight 👉 ${appUrl}/log`;

    // Send to Ntfy
    if (process.env.NTFY_TOPIC) {
      await fetch(`https://ntfy.sh/${process.env.NTFY_TOPIC}`, {
        method: 'POST',
        body: message,
      });
    }

    // Send to CallMeBot (if configured)
    if (settings.phone && settings.callmebot_apikey) {
      const callMeBotUrl = `https://api.callmebot.com/whatsapp.php?phone=${settings.phone}&text=${encodeURIComponent(message)}&apikey=${settings.callmebot_apikey}`;
      await fetch(callMeBotUrl, { method: 'GET' });
    }

    // Increment current_split_day
    const nextSplitDay = currentSplitDay + 1;
    await supabase
      .from('settings')
      .update({ current_split_day: nextSplitDay })
      .eq('id', settings.id);

    return NextResponse.json({ success: true, message: 'Nudge sent successfully' });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
