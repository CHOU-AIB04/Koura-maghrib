import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const BADGES = [
  { slug: 'first_game', check: (stats: UserStats) => stats.total_games >= 1 },
  { slug: 'ten_games', check: (stats: UserStats) => stats.total_games >= 10 },
  { slug: 'fifty_games', check: (stats: UserStats) => stats.total_games >= 50 },
  { slug: 'perfect_score', check: (_: UserStats, session: SessionData) => session.correct_answers === 10 },
  { slug: 'speed_demon', check: (_: UserStats, session: SessionData) => (session.avg_response_time ?? 99) < 5 },
  { slug: 'combo_master', check: (_: UserStats, session: SessionData) => session.best_combo >= 5 },
  { slug: 'streak_3', check: (stats: UserStats) => stats.streak >= 3 },
  { slug: 'streak_7', check: (stats: UserStats) => stats.streak >= 7 },
  { slug: 'streak_30', check: (stats: UserStats) => stats.streak >= 30 },
  { slug: 'xp_500', check: (stats: UserStats) => stats.xp >= 500 },
  { slug: 'xp_2500', check: (stats: UserStats) => stats.xp >= 2500 },
  { slug: 'xp_10000', check: (stats: UserStats) => stats.xp >= 10000 },
];

interface UserStats {
  xp: number;
  level: number;
  streak: number;
  total_games: number;
  best_score: number;
  last_played_date: string | null;
}

interface SessionData {
  mode: string;
  country: string | null;
  club: string | null;
  score: number;
  correct_answers: number;
  wrong_answers: number;
  best_combo: number;
  avg_response_time: number | null;
  xp_earned: number;
  questions_count: number;
  elapsed_ms: number;
}

function calculateLevel(xp: number): number {
  if (xp >= 10000) return 6;
  if (xp >= 5000) return 5;
  if (xp >= 2500) return 4;
  if (xp >= 1200) return 3;
  if (xp >= 500) return 2;
  return 1;
}

function validateScore(session: SessionData): boolean {
  const maxScorePerQuestion = 225; // base 100 + speed 50 + combo x3 = ~225
  const maxPossible = session.questions_count * maxScorePerQuestion;
  if (session.score > maxPossible) return false;

  const minElapsedMs = session.questions_count * 1000; // at least 1s per question
  if (session.elapsed_ms < minElapsedMs) return false;

  const maxXp = Math.ceil(maxPossible * 0.1);
  if (session.xp_earned > maxXp) return false;

  return true;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const session: SessionData = await req.json();

    if (!validateScore(session)) {
      return new Response(JSON.stringify({ error: 'Invalid score' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: userRow, error: userError } = await supabaseAdmin
      .from('users')
      .select('xp, level, streak, total_games, best_score, last_played_date')
      .eq('id', user.id)
      .single();

    if (userError || !userRow) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const stats = userRow as UserStats;

    // Insert game session
    const { error: sessionError } = await supabaseAdmin.from('game_sessions').insert({
      user_id: user.id,
      mode: session.mode,
      country: session.country,
      club: session.club,
      score: session.score,
      correct_answers: session.correct_answers,
      wrong_answers: session.wrong_answers,
      best_combo: session.best_combo,
      avg_response_time: session.avg_response_time,
      xp_earned: session.xp_earned,
    });

    if (sessionError) throw sessionError;

    // Update streak
    const today = new Date().toISOString().split('T')[0];
    const lastPlayed = stats.last_played_date;
    let newStreak = stats.streak;

    if (lastPlayed === null) {
      newStreak = 1;
    } else {
      const diff = Math.floor(
        (new Date(today).getTime() - new Date(lastPlayed).getTime()) / 86400000
      );
      if (diff === 0) {
        // Same day — no change
      } else if (diff === 1) {
        newStreak = stats.streak + 1;
      } else {
        newStreak = 1;
      }
    }

    const newXp = stats.xp + session.xp_earned;
    const newLevel = calculateLevel(newXp);
    const newBestScore = Math.max(stats.best_score, session.score);

    await supabaseAdmin.from('users').update({
      xp: newXp,
      level: newLevel,
      streak: newStreak,
      last_played_date: today,
      total_games: stats.total_games + 1,
      best_score: newBestScore,
    }).eq('id', user.id);

    // Award badges
    const updatedStats: UserStats = {
      ...stats,
      xp: newXp,
      level: newLevel,
      streak: newStreak,
      total_games: stats.total_games + 1,
      best_score: newBestScore,
    };

    const { data: existingBadges } = await supabaseAdmin
      .from('user_badges')
      .select('badge_slug')
      .eq('user_id', user.id);

    const earned = new Set((existingBadges ?? []).map((b: { badge_slug: string }) => b.badge_slug));
    const newBadges: string[] = [];

    for (const badge of BADGES) {
      if (!earned.has(badge.slug) && badge.check(updatedStats, session)) {
        newBadges.push(badge.slug);
      }
    }

    if (newBadges.length > 0) {
      await supabaseAdmin.from('user_badges').insert(
        newBadges.map((slug) => ({ user_id: user.id, badge_slug: slug }))
      );
    }

    return new Response(
      JSON.stringify({
        xp_earned: session.xp_earned,
        new_xp: newXp,
        new_level: newLevel,
        new_streak: newStreak,
        badges_earned: newBadges,
        level_up: newLevel > stats.level,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
