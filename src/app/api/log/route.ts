import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { format } from 'date-fns';

export async function POST(request: Request) {
  try {
    const { weight } = await request.json();
    
    if (!weight) {
      return NextResponse.json({ error: 'Weight is required' }, { status: 400 });
    }

    const today = format(new Date(), 'yyyy-MM-dd');

    // Upsert the weight for today
    const { data, error } = await supabase
      .from('logs')
      .upsert({ date: today, weight }, { onConflict: 'date' })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
