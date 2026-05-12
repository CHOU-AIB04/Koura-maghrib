# كورة المغرب — Koura Al Maghreb

A football quiz game for Moroccan, Algerian, and Tunisian fans. Built with Expo SDK 51, TypeScript, Supabase, and Zustand.

---

## Prerequisites

- Node.js ≥ 18
- [Expo CLI](https://docs.expo.dev/get-started/installation/): `npm install -g expo-cli`
- [EAS CLI](https://docs.expo.dev/eas/) (production builds): `npm install -g eas-cli`
- A [Supabase](https://supabase.com) project
- A [RevenueCat](https://revenuecat.com) account (optional, for IAP)
- A [Google AdMob](https://admob.google.com) account (optional, for ads)

---

## 1. Clone & Install

```bash
git clone <repo>
cd koura-al-maghreb
npm install
```

---

## 2. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_REVENUECAT_API_KEY_IOS=appl_...
EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID=goog_...
```

---

## 3. Supabase Setup

### Run Migrations

In the Supabase SQL editor, run migrations in order:

```bash
# Option A: Supabase CLI
supabase db push

# Option B: Paste manually in SQL Editor
# supabase/migrations/001_initial_schema.sql
# supabase/migrations/002_rls_policies.sql
```

### Enable Authentication

In the Supabase dashboard → Authentication → Providers:
- Enable **Anonymous sign-ins**
- Enable **Email** (for registered accounts)
- (Optional) Enable **Google** OAuth

### Deploy Edge Functions

```bash
supabase functions deploy submit-score
supabase functions deploy generate-daily
supabase functions deploy create-challenge
```

### Schedule Daily Challenge Generation

In Supabase dashboard → Database → pg_cron (or use the Edge Function Scheduler):

```sql
SELECT cron.schedule(
  'generate-daily-challenge',
  '0 23 * * *',  -- 23:00 UTC = 00:00 GMT+1
  $$
  SELECT net.http_post(
    url := 'https://xxxxxxxxxxxx.supabase.co/functions/v1/generate-daily',
    headers := jsonb_build_object('Authorization', 'Bearer <SERVICE_ROLE_KEY>')
  );
  $$
);
```

---

## 4. Fonts

Replace placeholder font files with real TTF files from Google Fonts:

- **Cairo** (Bold 700, Regular 400, SemiBold 600): https://fonts.google.com/specimen/Cairo
- **Bebas Neue** (Regular 400): https://fonts.google.com/specimen/Bebas+Neue

Place files in `assets/fonts/`:
```
assets/fonts/
  Cairo-Bold.ttf
  Cairo-Regular.ttf
  Cairo-SemiBold.ttf
  BebasNeue-Regular.ttf
```

---

## 5. App Icons & Splash

Replace placeholder images in `assets/` with real designs:
- `icon.png` — 1024×1024, no transparency
- `adaptive-icon.png` — 1024×1024 (Android adaptive icon foreground)
- `splash.png` — 1284×2778 (or any 9:19.5 ratio)
- `favicon.png` — 48×48

---

## 6. AdMob

Update `lib/admob.ts` with your real Ad Unit IDs.

For Android, replace `google-services.json` with the real file downloaded from your Firebase/AdMob project.

For iOS, update `app.json` → `expo.plugins` → `expo-ads-admob` with your real iOS App ID.

---

## 7. RevenueCat

1. Create a RevenueCat project and add your app
2. Create two entitlements: `remove_ads` and `club_packs`
3. Create products in App Store Connect / Google Play Console:
   - `koura_remove_ads` — $1.99
   - `koura_club_pack_morocco` — $0.99
   - `koura_club_pack_algeria` — $0.99
   - `koura_club_pack_tunisia` — $0.99
4. Attach products to offerings in RevenueCat
5. Set API keys in `.env`

---

## 8. Development

```bash
npx expo start
```

Scan the QR code with Expo Go (iOS/Android).

> Note: RevenueCat and AdMob will gracefully fail in Expo Go — use a development build for full testing.

### Development Build (recommended for full feature testing)

```bash
eas build --profile development --platform android
# or
eas build --profile development --platform ios
```

---

## 9. Production Build

### Android (AAB for Play Store)

```bash
eas build --profile production --platform android
```

### iOS (IPA for App Store)

```bash
eas build --profile production --platform ios
```

### Submit

```bash
eas submit --platform android
eas submit --platform ios
```

---

## Project Structure

```
koura-al-maghreb/
├── app/
│   ├── _layout.tsx              # Root layout, RTL, auth listener
│   ├── (auth)/
│   │   ├── splash.tsx           # Auto-redirect splash
│   │   └── onboarding.tsx       # Country + username setup
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab bar
│   │   ├── index.tsx            # Home screen
│   │   ├── play.tsx             # Mode selector
│   │   ├── leaderboard.tsx      # Weekly rankings
│   │   └── profile.tsx          # User profile
│   ├── game/
│   │   ├── [mode].tsx           # Main game screen
│   │   ├── results.tsx          # End-of-game results
│   │   ├── versus.tsx           # Create/join challenge
│   │   └── versus-play.tsx      # Live versus game
│   └── club-select.tsx          # Club picker
├── components/
│   ├── game/                    # QuestionCard, AnswerButton, TimerCircle, etc.
│   └── ui/                      # Button, Card, Badge, Avatar, ProgressBar
├── constants/                   # Colors, typography
├── data/
│   ├── clubs.ts                 # 20 clubs (MA/DZ/TN)
│   └── questions/               # 550+ questions
├── hooks/                       # useGameTimer, useStreak, useAdMob, useSupabaseRealtime
├── lib/                         # supabase, scoring, gameEngine, admob, revenuecat
├── store/                       # gameStore, userStore, leaderboardStore (Zustand)
├── supabase/
│   ├── migrations/              # SQL schema + RLS policies
│   └── functions/               # Edge Functions
└── types/                       # TypeScript interfaces
```

---

## Game Modes

| Mode | Description |
|------|-------------|
| solo | 10 random questions from all countries |
| club | 10 questions about a specific club |
| daily | Same 10 questions for everyone each day |
| nations | 10 questions filtered by country |
| versus | 10 questions, share code to challenge a friend |

## Scoring Formula

```
score = base(100) × difficulty_multiplier × speed_bonus × combo_multiplier
xp_earned = total_score × 0.1
```

| Factor | Value |
|--------|-------|
| Easy difficulty | ×1.0 |
| Medium difficulty | ×1.5 |
| Hard difficulty | ×2.0 |
| Speed bonus (>10s left) | ×1.5 |
| Speed bonus (5-10s left) | ×1.25 |
| Combo ×1 (1 streak) | ×1.5 |
| Combo ×2 (2-4 streak) | ×2.0 |
| Combo ×3 (5+ streak) | ×3.0 |

## XP Levels

| Level | Name | XP Required |
|-------|------|-------------|
| 1 | مبتدئ | 0 |
| 2 | مشجع | 500 |
| 3 | خبير | 1,200 |
| 4 | محترف | 2,500 |
| 5 | أسطورة | 5,000 |
| 6 | نجم المغرب | 10,000 |
