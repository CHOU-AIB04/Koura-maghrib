-- Koura Al Maghreb - Row Level Security Policies
-- Migration: 002_rls_policies.sql

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- users: anyone can read (leaderboard), only owner can write
CREATE POLICY "users_public_read" ON users
  FOR SELECT USING (true);

CREATE POLICY "users_own_insert" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "users_own_update" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "users_own_delete" ON users
  FOR DELETE USING (auth.uid() = id);

-- game_sessions: only owner can read/insert their own sessions
CREATE POLICY "sessions_own_read" ON game_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "sessions_own_insert" ON game_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- challenges: creator and opponent can read; pending challenges visible to all (for joining)
CREATE POLICY "challenges_read" ON challenges
  FOR SELECT USING (
    auth.uid() = creator_id
    OR auth.uid() = opponent_id
    OR status = 'pending'
  );

CREATE POLICY "challenges_creator_insert" ON challenges
  FOR INSERT WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "challenges_update" ON challenges
  FOR UPDATE USING (
    auth.uid() = creator_id OR auth.uid() = opponent_id
  );

-- daily_challenges: public read (same for all users), no direct write
CREATE POLICY "daily_challenges_public_read" ON daily_challenges
  FOR SELECT USING (true);

-- user_badges: anyone can read badges (profile display), only owner can insert
CREATE POLICY "badges_public_read" ON user_badges
  FOR SELECT USING (true);

CREATE POLICY "badges_own_insert" ON user_badges
  FOR INSERT WITH CHECK (auth.uid() = user_id);
