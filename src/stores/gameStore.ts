import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import {storage} from '../utils/storage';
import type {PlantPosition} from '../types';

const mmkvStorage = {
  getItem: (key: string) => storage.getString(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
};

interface GameState {
  backgroundImageUri: string | null;
  positions: Record<string, PlantPosition>;
  setBackgroundImage: (uri: string) => void;
  setPosition: (plantId: string, position: PlantPosition) => void;
  removePlantPosition: (plantId: string) => void;
  clearBoard: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    set => ({
      backgroundImageUri: null,
      positions: {},

      setBackgroundImage: uri => set({backgroundImageUri: uri}),

      setPosition: (plantId, position) =>
        set(s => ({positions: {...s.positions, [plantId]: position}})),

      removePlantPosition: plantId =>
        set(s => {
          const next = {...s.positions};
          delete next[plantId];
          return {positions: next};
        }),

      clearBoard: () => set({backgroundImageUri: null, positions: {}}),
    }),
    {
      name: 'game',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
