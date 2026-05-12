export type Country = 'MA' | 'DZ' | 'TN';

export type GameMode = 'solo' | 'club' | 'daily' | 'nations' | 'versus';

export type Difficulty = 1 | 2 | 3;

export type Category =
  | 'تاريخ الأندية'
  | 'لاعبون أسطوريون'
  | 'المسابقات'
  | 'المنتخبات'
  | 'انتقالات'
  | 'كأس محمد السادس';

export interface Question {
  id: string;
  text_ar: string;
  text_fr?: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  category: Category;
  difficulty: Difficulty;
  country: Country;
  club?: string;
  imageUrl?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  country: Country;
  favorite_club: string | null;
  xp: number;
  level: number;
  streak: number;
  last_played_date: string | null;
  total_games: number;
  total_wins: number;
  best_score: number;
  is_premium: boolean;
  club_pack_morocco: boolean;
  club_pack_algeria: boolean;
  club_pack_tunisia: boolean;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface GameSession {
  id: string;
  user_id: string;
  mode: GameMode;
  country: Country | null;
  club: string | null;
  score: number;
  correct_answers: number;
  wrong_answers: number;
  best_combo: number;
  avg_response_time: number;
  xp_earned: number;
  completed_at: string;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  country: Country;
  favorite_club: string | null;
  avatar_url: string | null;
  total_score: number;
  games_played: number;
  best_single_score: number;
  rank: number;
  country_rank?: number;
}

export interface Challenge {
  id: string;
  code: string;
  creator_id: string;
  opponent_id: string | null;
  questions: Question[];
  creator_score: number | null;
  opponent_score: number | null;
  status: 'pending' | 'active' | 'completed' | 'expired';
  expires_at: string;
  created_at: string;
}

export interface DailyChallenge {
  id: string;
  challenge_date: string;
  questions: Question[];
  participant_count: number;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_slug: string;
  earned_at: string;
}

export interface Badge {
  slug: string;
  name_ar: string;
  description_ar: string;
  icon: string;
  color: string;
}

export interface GameState {
  questions: Question[];
  currentIndex: number;
  score: number;
  correctAnswers: number;
  wrongAnswers: number;
  combo: number;
  bestCombo: number;
  selectedAnswer: number | null;
  isAnswered: boolean;
  timeLeft: number;
  lifelines: Lifelines;
  startTime: number;
  responseTimes: number[];
  mode: GameMode;
  country: Country | null;
  club: string | null;
  xpEarned: number;
}

export interface Lifelines {
  fiftyFifty: number;
  skip: number;
  extraTime: number;
}

export interface ScoreResult {
  baseScore: number;
  speedBonus: number;
  comboMultiplier: number;
  total: number;
  xpEarned: number;
}

export interface SubmitScoreResponse {
  xp_earned: number;
  new_level: number;
  badges_earned: string[];
  new_streak: number;
  best_score: boolean;
}

export type LevelName =
  | 'مبتدئ'
  | 'مشجع'
  | 'خبير'
  | 'محترف'
  | 'أسطورة'
  | 'نجم المغرب';

export interface LevelInfo {
  name: LevelName;
  minXp: number;
  maxXp: number;
  color: string;
}

export interface Club {
  id: string;
  name: string;
  name_ar: string;
  country: Country;
  badge: string;
  colors: [string, string];
  founded: number;
}
