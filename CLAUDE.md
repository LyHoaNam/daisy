# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Daisy** — a React Native (TypeScript) Android app for managing garden/balcony plants.

Key features:
- Plant CRUD with local-only persistence (no backend)
- JSON import of plant data
- Garden game: pick a photo of your space, drag-and-drop plant cards onto it

## Commands

```bash
# Development
yarn start                          # Start Metro bundler
yarn android                        # Run on Android emulator/device

# Testing & linting
yarn lint                           # ESLint
yarn test                           # Jest (all tests)
yarn test --testPathPattern=stores  # Run a single test file/folder

# Release build
yarn react-native run-android --variant=release
cd android && ./gradlew assembleRelease   # Produce APK
```

## Tech Stack

| Concern | Library |
|---|---|
| Language | TypeScript |
| Navigation | React Navigation v6 |
| State | Zustand |
| Persistence | `react-native-mmkv` (MMKV storage) |
| Drag-and-drop | `react-native-gesture-handler` + `react-native-reanimated` |
| Image picker | `react-native-image-picker` |
| JSON import | `react-native-document-picker` |

## Architecture

```
src/
  types/           # Shared TypeScript types (Plant, GameLayout, PlantPosition)
  stores/          # Zustand stores backed by MMKV
    plantStore.ts  # CRUD for plants, JSON import logic
    gameStore.ts   # Garden game state (background image + plant positions)
  navigation/
    RootNavigator.tsx   # Stack navigator wiring all screens
  screens/
    PlantListScreen.tsx
    PlantDetailScreen.tsx
    AddEditPlantScreen.tsx
    GardenGameScreen.tsx
  components/
    PlantCard.tsx         # Reusable card (list + game)
    DraggablePlant.tsx    # Gesture-handler wrapper for game board
    ImagePickerButton.tsx
  utils/
    jsonImport.ts   # Parse & validate imported JSON, merge into plantStore
    storage.ts      # MMKV instance singleton
```

### Key design decisions

- **MMKV + Zustand persistence**: the MMKV instance from `storage.ts` is passed to Zustand's custom storage adapter so plant and game state survive app restarts with synchronous reads.
- **Garden game state is separate from plant catalog**: `gameStore` holds the board image URI and a map of `plantId → PlantPosition` (`{x, y}`). Deleting a plant from the catalog should also prune its position from the game store.
- **JSON import merges by id**: `jsonImport.ts` upserts plants keyed on `id`; existing plants are updated, new ones are appended, nothing is deleted automatically.
- **Gesture handling**: wrap the root navigator with `<GestureHandlerRootView>` and ensure `react-native-reanimated` Babel plugin is present in `babel.config.js`.
