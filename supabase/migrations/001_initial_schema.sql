-- Koura Al Maghreb - Initial Schema
-- Migration: 001_initial_schema.sql

CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  country TEXT NOT NULL CHECK (country IN ('MA','DZ','TN')),
  favorite_club TEXT,
  xp INTEGER DEFAULT 0 NOT NULL,
  level INTEGER DEFAULT 1 NOT NULL,
  streak INTEGER DEFAULT 0 NOT NULL,
  last_played_date DATE,
  total_games INTEGER DEFAULT 0 NOT NULL,
  total_wins INTEGER DEFAULT 0 NOT NULL,
  best_score INTEGER DEFAULT 0 NOT NULL,
  is_premium BOOLEAN DEFAULT FALSE NOT NULL,
  club_pack_morocco BOOLEAN DEFAULT FALSE NOT NULL,
  club_pack_algeria BOOLEAN DEFAULT FALSE NOT NULL,
  club_pack_tunisia BOOLEAN DEFAULT FALSE NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE game_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('solo','club','daily','nations','versus')),
  country TEXT CHECK (country IN ('MA','DZ','TN')),
  club TEXT,
  score INTEGER NOT NULL DEFAULT 0,
  correct_answers INTEGER DEFAULT 0 NOT NULL,
  wrong_answers INTEGER DEFAULT 0 NOT NULL,
  best_combo INTEGER DEFAULT 0 NOT NULL,
  avg_response_time FLOAT,
  xp_earned INTEGER DEFAULT 0 NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE VIEW leaderboard_global AS
  SELECT
    u.id,
    u.username,
    u.country,
    u.favorite_club,
    u.avatar_url,
    SUM(gs.score) AS total_score,
    COUNT(gs.id) AS games_played,
    MAX(gs.score) AS best_single_score,
    RANK() OVER (ORDER BY SUM(gs.score) DESC) AS rank
  FROM users u
  JOIN game_sessions gs ON gs.user_id = u.id
  WHERE gs.completed_at >= date_trunc('week', NOW())
  GROUP BY u.id, u.username, u.country, u.favorite_club, u.avatar_url;

CREATE VIEW leaderboard_by_country AS
  SELECT
    *,
    RANK() OVER (PARTITION BY country ORDER BY total_score DESC) AS country_rank
  FROM leaderboard_global;

CREATE TABLE challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  creator_id UUID REFERENCES users(id),
  opponent_id UUID REFERENCES users(id),
  questions JSONB NOT NULL,
  creator_score INTEGER,
  opponent_score INTEGER,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','active','completed','expired')),
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '24 hours' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE daily_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_date DATE UNIQUE NOT NULL DEFAULT CURRENT_DATE,
  questions JSONB NOT NULL,
  participant_count INTEGER DEFAULT 0 NOT NULL
);

CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  badge_slug TEXT NOT NULL,
  earned_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, badge_slug)
);

-- Indexes
CREATE INDEX idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX idx_game_sessions_completed_at ON game_sessions(completed_at);
CREATE INDEX idx_challenges_code ON challenges(code);
CREATE INDEX idx_challenges_status ON challenges(status);
CREATE INDEX idx_challenges_creator ON challenges(creator_id);
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);

-- Trigger: auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Trigger: expire old challenges
CREATE OR REPLACE FUNCTION expire_old_challenges()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE challenges
  SET status = 'expired'
  WHERE status = 'pending'
    AND expires_at < NOW();
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION calculate_user_level(xp INTEGER)
RETURNS INTEGER AS $$
BEGIN
  IF xp >= 10000 THEN RETURN 6;
  ELSIF xp >= 5000 THEN RETURN 5;
  ELSIF xp >= 2500 THEN RETURN 4;
  ELSIF xp >= 1200 THEN RETURN 3;
  ELSIF xp >= 500 THEN RETURN 2;
  ELSE RETURN 1;
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;
