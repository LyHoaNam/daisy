import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import {storage} from '../utils/storage';
import type {Plant} from '../types';

const mmkvStorage = {
  getItem: (key: string) => storage.getString(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
};

interface PlantState {
  plants: Plant[];
  addPlant: (plant: Omit<Plant, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updatePlant: (id: string, updates: Partial<Plant>) => void;
  deletePlant: (id: string) => void;
  importPlants: (incoming: Plant[]) => void;
  getPlant: (id: string) => Plant | undefined;
}

export const usePlantStore = create<PlantState>()(
  persist(
    (set, get) => ({
      plants: [],

      addPlant: plant => {
        const id = Date.now().toString();
        const now = new Date().toISOString();
        set(s => ({
          plants: [...s.plants, {...plant, id, createdAt: now, updatedAt: now}],
        }));
        return id;
      },

      updatePlant: (id, updates) => {
        set(s => ({
          plants: s.plants.map(p =>
            p.id === id ? {...p, ...updates, updatedAt: new Date().toISOString()} : p,
          ),
        }));
      },

      deletePlant: id => {
        set(s => ({plants: s.plants.filter(p => p.id !== id)}));
      },

      // Upsert by id: updates existing, appends new ones, nothing deleted.
      importPlants: incoming => {
        set(s => {
          const map = new Map(s.plants.map(p => [p.id, p]));
          for (const plant of incoming) {
            map.set(plant.id, {
              ...map.get(plant.id),
              ...plant,
              updatedAt: new Date().toISOString(),
            });
          }
          return {plants: Array.from(map.values())};
        });
      },

      getPlant: id => get().plants.find(p => p.id === id),
    }),
    {
      name: 'plants',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
