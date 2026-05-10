# Transcript: Workout Tracker App Planning

## Task
Plan the architecture for a React Native Android workout-tracking app and produce a CLAUDE.md suitable for guiding AI-assisted development.

## Process

### Step 1: Understand Requirements
Analyzed the user request to identify the core feature set:
- Workout routine management (create, edit, delete routines composed of named exercises with default sets/reps/weight)
- Session logging (log actual performed sets in real time during a workout)
- Progress history (per-exercise line chart showing improvement over time)
- Fully offline, no server

### Step 2: Choose the Tech Stack

**Key decisions:**

1. **SQLite over MMKV/AsyncStorage**: The data is relational (routines -> exercises -> sessions -> sets). A proper SQLite schema with foreign keys enables efficient history queries (e.g., "all sets for exercise X across all sessions") without loading the entire dataset into memory. `react-native-sqlite-storage` is mature and well-supported on Android.

2. **Zustand over Context/useReducer**: Zustand gives a simple, boilerplate-free store with selector support. No Provider wrapping needed. Works well with async repository calls.

3. **react-native-gifted-charts over Victory Native**: Gifted Charts has better Android performance (uses SVG natively via `react-native-svg`), simpler LineChart API, and active maintenance.

4. **React Navigation v6 with Bottom Tabs + Stack**: Two primary tabs (Routines, History) keep the IA simple. Each tab owns its own stack to allow deep navigation without losing tab context.

5. **No Expo**: Using React Native CLI for full control over the Android manifest (remove INTERNET permission, set largeHeap, configure minSdkVersion) and to avoid Expo-specific SQLite quirks.

### Step 3: Design the Data Model
Designed four tables forming a clean relational schema:
- `routines` (template)
- `exercises` (belong to routine)
- `sessions` (a timestamped run of a routine)
- `workout_sets` (individual set logged in a session, linked to both session and exercise)

The `workout_sets` table is the source of truth for progress charts — each row has `weight_kg`, `reps`, `exercise_id`, and `completed_at`, enabling per-exercise time-series aggregation.

### Step 4: Design Navigation & Screens
Mapped out two tab stacks:
- **Routines tab**: RoutineList -> RoutineDetail -> EditRoutine; from RoutineDetail -> ActiveSession -> SessionSummary
- **History tab**: HistoryScreen (past sessions list) -> ExerciseProgressScreen (chart)

### Step 5: Define Key Implementation Patterns
- DB initialization guard in `App.tsx` before navigator renders
- Session rows written immediately on "Complete Set" tap (crash-safe)
- Repository layer keeps all SQL out of components; hooks bridge repos to UI
- Chart screen aggregates volume/max-weight/avg-reps client-side from queried rows

### Step 6: Produce CLAUDE.md
Wrote a comprehensive CLAUDE.md covering: project overview, tech stack table, directory structure, TypeScript interfaces, SQL schema, navigation tree, implementation notes, dev commands, testing strategy, Android config, and milestone roadmap.

## Key Decisions Summary

| Decision | Choice | Rationale |
|---|---|---|
| Local storage engine | SQLite | Relational data, efficient history queries |
| State management | Zustand | Low boilerplate, selector support |
| Charting | react-native-gifted-charts | Android SVG performance, simple API |
| Navigation | React Navigation v6 | Industry standard, tab + stack support |
| Session persistence | Write-on-complete-set | Resilience to mid-workout app kill |
| No internet permission | Removed from manifest | Explicit no-server requirement |

## Files Created
- `CLAUDE.md` — full architecture guide for the workout tracker app
- `transcript.md` — this file
- `metrics.json` — task metrics
