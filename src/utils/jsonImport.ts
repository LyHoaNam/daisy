import {isCancel, pick, types} from 'react-native-document-picker';
import {usePlantStore} from '../stores/plantStore';
import type {Plant} from '../types';

function isValidPlant(obj: unknown): obj is Plant {
  if (typeof obj !== 'object' || obj === null) {return false;}
  const p = obj as Record<string, unknown>;
  return typeof p.id === 'string' && typeof p.name === 'string';
}

export async function importPlantsFromJSON(): Promise<{imported: number; error?: string}> {
  try {
    const [file] = await pick({type: [types.json, types.plainText]});
    const response = await fetch(file.uri);
    const text = await response.text();
    const json = JSON.parse(text);

    const raw: unknown[] = Array.isArray(json) ? json : (json as {plants?: unknown[]}).plants ?? [];
    const valid = raw.filter(isValidPlant);

    if (valid.length === 0) {
      return {imported: 0, error: 'No valid plants found in file'};
    }

    usePlantStore.getState().importPlants(valid);
    return {imported: valid.length};
  } catch (err: unknown) {
    if (isCancel(err)) {
      return {imported: 0};
    }
    return {imported: 0, error: 'Failed to import file'};
  }
}
