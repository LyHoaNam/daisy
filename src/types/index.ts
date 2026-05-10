export interface Plant {
  id: string;
  name: string;
  species?: string;
  notes?: string;
  wateringFrequencyDays?: number;
  imageUri?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlantPosition {
  x: number;
  y: number;
}

export interface GameLayout {
  backgroundImageUri: string | null;
  positions: Record<string, PlantPosition>; // plantId → position
}

export type RootStackParamList = {
  PlantList: undefined;
  PlantDetail: {plantId: string};
  AddEditPlant: {plantId?: string};
  GardenGame: undefined;
};
