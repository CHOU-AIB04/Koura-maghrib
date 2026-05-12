import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Seeded LCG random — same seed = same questions for all users
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return Math.abs(s) / 0x7fffffff;
  };
}

function getDateSeed(date: Date): number {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  return y * 10000 + m * 100 + d;
}

// Question pool IDs — pulled from all three countries (indices into the full question arrays)
// We embed a minimal question structure here. In production, the full data would be imported
// or stored in a questions table. For this Edge Function we store question IDs + metadata.
const QUESTION_COUNT = 10;

// Generates 10 question indices across all countries using the date seed
function generateDailyQuestionIds(seed: number): number[] {
  const rand = seededRandom(seed);
  const totalQuestions = 550; // ~200 MA + 200 DZ + 150 TN
  const selected: number[] = [];
  const used = new Set<number>();

  while (selected.length < QUESTION_COUNT) {
    const idx = Math.floor(rand() * totalQuestions);
    if (!used.has(idx)) {
      used.add(idx);
      selected.push(idx);
    }
  }

  return selected;
}

serve(async (_req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Target date: today in GMT+1 (Morocco/Algeria/Tunisia timezone)
    const now = new Date();
    const gmt1Offset = 60 * 60 * 1000; // +1h
    const targetDate = new Date(now.getTime() + gmt1Offset);
    const dateStr = targetDate.toISOString().split('T')[0];

    // Check if already generated
    const { data: existing } = await supabase
      .from('daily_challenges')
      .select('id')
      .eq('challenge_date', dateStr)
      .single();

    if (existing) {
      return new Response(
        JSON.stringify({ message: `Daily challenge for ${dateStr} already exists` }),
        { headers: { 'Content-Type': 'application/json' } }
      );
    }

    const seed = getDateSeed(targetDate);
    const questionIds = generateDailyQuestionIds(seed);

    // Store as JSONB — client will resolve IDs to actual questions via the seed
    const questions = questionIds.map((id, idx) => ({ id, order: idx }));

    const { error } = await supabase.from('daily_challenges').insert({
      challenge_date: dateStr,
      questions,
      participant_count: 0,
    });

    if (error) throw error;

    return new Response(
      JSON.stringify({ message: `Daily challenge created for ${dateStr}`, seed, question_ids: questionIds }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
