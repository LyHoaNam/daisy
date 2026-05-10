# WorkoutTracker — React Native Android App

## Project Overview

A React Native Android application for tracking workout routines and progress. All data is stored locally on-device using SQLite. No backend server is required.

**Core Features:**
- Create and manage workout routines (exercises, sets, reps, weight)
- Log individual workout sessions
- View per-exercise progress history as a chart

---

## Tech Stack

| Layer | Library / Tool |
|---|---|
| Framework | React Native CLI (TypeScript) |
| Navigation | React Navigation v6 (Stack + Bottom Tabs) |
| Local DB | `react-native-sqlite-storage` |
| State | Zustand |
| Charts | `react-native-gifted-charts` |
| Styling | StyleSheet API |
| Language | TypeScript |
| Linting | ESLint + Prettier |
| Testing | Jest + React Native Testing Library |

---

## Directory Structure

```
WorkoutTracker/
├── android/                  # Android native project
├── src/
│   ├── db/
│   │   ├── schema.ts         # Table definitions & migrations
│   │   ├── database.ts       # SQLite connection singleton
│   │   ├── routineRepository.ts
│   │   ├── exerciseRepository.ts
│   │   └── sessionRepository.ts
│   ├── models/
│   │   ├── Routine.ts
│   │   ├── Exercise.ts
│   │   ├── WorkoutSet.ts
│   │   └── Session.ts
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   ├── RoutinesStack.tsx
│   │   └── HistoryStack.tsx
│   ├── screens/
│   │   ├── routines/
│   │   │   ├── RoutineListScreen.tsx
│   │   │   ├── RoutineDetailScreen.tsx
│   │   │   └── EditRoutineScreen.tsx
│   │   ├── session/
│   │   │   ├── ActiveSessionScreen.tsx
│   │   │   └── SessionSummaryScreen.tsx
│   │   └── history/
│   │       ├── HistoryScreen.tsx
│   │       └── ExerciseProgressScreen.tsx
│   ├── components/
│   │   ├── SetRow.tsx
│   │   ├── ExerciseCard.tsx
│   │   ├── ProgressChart.tsx
│   │   └── EmptyState.tsx
│   ├── hooks/
│   │   ├── useRoutines.ts
│   │   ├── useSession.ts
│   │   └── useExerciseHistory.ts
│   ├── store/
│   │   └── workoutStore.ts
│   └── utils/
│       ├── dateUtils.ts
│       └── formatters.ts
├── __tests__/
├── App.tsx
├── app.json
├── tsconfig.json
├── .eslintrc.js
└── package.json
```

---

## Data Models

```typescript
// Routine: a named template of exercises
interface Routine {
  id: number;
  name: string;          // e.g. "Push Day"
  createdAt: string;     // ISO date
}

// Exercise: belongs to a Routine
interface Exercise {
  id: number;
  routineId: number;
  name: string;          // e.g. "Bench Press"
  defaultSets: number;
  defaultReps: number;
  defaultWeightKg: number;
}

// Session: a logged instance of performing a Routine
interface Session {
  id: number;
  routineId: number;
  startedAt: string;     // ISO datetime
  finishedAt: string;
  notes?: string;
}

// WorkoutSet: a single set logged during a Session
interface WorkoutSet {
  id: number;
  sessionId: number;
  exerciseId: number;
  setNumber: number;
  reps: number;
  weightKg: number;
  completedAt: string;
}
```

---

## SQLite Schema

```sql
CREATE TABLE IF NOT EXISTS routines (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS exercises (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  routine_id      INTEGER NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  default_sets    INTEGER NOT NULL DEFAULT 3,
  default_reps    INTEGER NOT NULL DEFAULT 10,
  default_weight  REAL NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  routine_id  INTEGER NOT NULL REFERENCES routines(id),
  started_at  TEXT NOT NULL,
  finished_at TEXT,
  notes       TEXT
);

CREATE TABLE IF NOT EXISTS workout_sets (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id   INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  exercise_id  INTEGER NOT NULL REFERENCES exercises(id),
  set_number   INTEGER NOT NULL,
  reps         INTEGER NOT NULL,
  weight_kg    REAL NOT NULL,
  completed_at TEXT NOT NULL
);
```

---

## Navigation Structure

```
RootNavigator (Bottom Tabs)
├── Tab: Routines
│   └── RoutinesStack
│       ├── RoutineListScreen        (list all routines)
│       ├── RoutineDetailScreen      (view/start routine)
│       ├── EditRoutineScreen        (create/edit routine + exercises)
│       └── ActiveSessionScreen      (log current session)
│           └── SessionSummaryScreen
└── Tab: History
    └── HistoryStack
        ├── HistoryScreen            (list past sessions)
        └── ExerciseProgressScreen   (chart for one exercise)
```

---

## Key Implementation Notes

### Database Initialization
Initialize the SQLite connection in `App.tsx` using a `useEffect` that runs `schema.ts` migrations before rendering the navigator. Show a loading indicator until complete.

### Active Session Flow
1. User picks a routine on `RoutineDetailScreen` and taps "Start Session"
2. `ActiveSessionScreen` opens, pre-populating exercises with their defaults (sets/reps/weight)
3. User edits values and taps "Complete Set" — each tap immediately inserts a `workout_sets` row (resilient to app kill)
4. "Finish Session" updates `sessions.finished_at` and navigates to `SessionSummaryScreen`

### Progress Chart
- `ExerciseProgressScreen` queries all `workout_sets` for a given `exercise_id`, grouped by session date
- Metrics computed: max weight per session, total volume (weight x reps), average reps
- Rendered with `react-native-gifted-charts` `LineChart`; toggle between metrics via segmented control

### State Management
Use Zustand (`workoutStore.ts`) with slices for:
- `routines`: cached list, refreshed on screen focus
- `activeSession`: current in-progress `sessionId` and `sets[]` logged so far

Repository functions are async and pure; the store calls them and exposes loading/error flags.

---

## Development Commands

```bash
# Install dependencies
npm install

# Clean Android build if native changes were made
cd android && ./gradlew clean && cd ..

# Run on Android emulator/device
npx react-native run-android

# Run tests
npm test

# Lint
npm run lint

# Type check
npx tsc --noEmit
```

---

## Testing Strategy

- **Unit tests**: Repository functions tested with `jest.mock` over the SQLite module; validate query logic and data mapping
- **Component tests**: React Native Testing Library for screens; mock hooks to control returned data
- **E2E (optional)**: Detox against an Android emulator for the full session-logging flow

---

## Android-Specific Considerations

- `minSdkVersion`: 24 (Android 7.0)
- `targetSdkVersion`: 34
- No `INTERNET` permission needed — remove it from `AndroidManifest.xml`
- SQLite database lives in the app's private data directory — no storage permissions required
- Enable `android:largeHeap="true"` in `AndroidManifest.xml` if charting large history datasets causes OOM

---

## Milestones

| # | Milestone | Deliverable |
|---|---|---|
| 1 | Project scaffold | Repo, TS config, ESLint, navigation skeleton |
| 2 | DB layer | Schema, all repository files, unit tests |
| 3 | Routines CRUD | RoutineList, RoutineDetail, EditRoutine screens |
| 4 | Session logging | ActiveSession + SessionSummary screens |
| 5 | History & Charts | HistoryScreen + ExerciseProgress with chart |
| 6 | Polish & Release | Error handling, empty states, Android APK build |
