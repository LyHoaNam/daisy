import React, {useCallback} from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';
import {usePlantStore} from '../stores/plantStore';
import {useGameStore} from '../stores/gameStore';

type Props = NativeStackScreenProps<RootStackParamList, 'PlantDetail'>;

export function PlantDetailScreen({route, navigation}: Props) {
  const {plantId} = route.params;
  const plant = usePlantStore(s => s.plants.find(p => p.id === plantId));
  const deletePlant = usePlantStore(s => s.deletePlant);
  const removePlantPosition = useGameStore(s => s.removePlantPosition);

  const handleDelete = useCallback(() => {
    Alert.alert('Delete plant', `Remove "${plant?.name}"?`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removePlantPosition(plantId);
          deletePlant(plantId);
          navigation.goBack();
        },
      },
    ]);
  }, [plant, plantId, deletePlant, removePlantPosition, navigation]);

  if (!plant) {
    return (
      <View style={styles.center}>
        <Text>Plant not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {plant.imageUri ? (
        <Image source={{uri: plant.imageUri}} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.plantEmoji}>🌱</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.name}>{plant.name}</Text>
        {plant.species ? (
          <Text style={styles.species}>{plant.species}</Text>
        ) : null}

        {plant.wateringFrequencyDays ? (
          <Row
            label="Watering"
            value={`Every ${plant.wateringFrequencyDays} day(s)`}
          />
        ) : null}
        {plant.notes ? <Row label="Notes" value={plant.notes} /> : null}

        <Text style={styles.meta}>
          Added {new Date(plant.createdAt).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => navigation.navigate('AddEditPlant', {plantId})}>
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function Row({label, value}: {label: string; value: string}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {padding: 16, gap: 16, backgroundColor: '#f5f5f0'},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  image: {width: '100%', height: 220, borderRadius: 14},
  imagePlaceholder: {
    width: '100%',
    height: 150,
    borderRadius: 14,
    backgroundColor: '#e8f5e9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plantEmoji: {fontSize: 60},
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    gap: 10,
    elevation: 2,
  },
  name: {fontSize: 24, fontWeight: '700', color: '#1b5e20'},
  species: {fontSize: 15, color: '#555', fontStyle: 'italic'},
  row: {flexDirection: 'row', justifyContent: 'space-between'},
  rowLabel: {fontSize: 14, color: '#888', flex: 1},
  rowValue: {fontSize: 14, color: '#333', flex: 2, textAlign: 'right'},
  meta: {fontSize: 12, color: '#bbb', marginTop: 4},
  actions: {flexDirection: 'row', gap: 12},
  editBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#2e7d32',
    alignItems: 'center',
  },
  editBtnText: {color: '#fff', fontWeight: '700', fontSize: 15},
  deleteBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#ffebee',
    alignItems: 'center',
  },
  deleteBtnText: {color: '#c62828', fontWeight: '700', fontSize: 15},
});
