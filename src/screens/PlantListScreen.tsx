import React, {useCallback, useState} from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';
import {usePlantStore} from '../stores/plantStore';
import {PlantCard} from '../components/PlantCard';
import {importPlantsFromJSON} from '../utils/jsonImport';

type Props = NativeStackScreenProps<RootStackParamList, 'PlantList'>;

export function PlantListScreen({navigation}: Props) {
  const plants = usePlantStore(s => s.plants);
  const [importing, setImporting] = useState(false);

  const handleImport = useCallback(async () => {
    setImporting(true);
    const result = await importPlantsFromJSON();
    setImporting(false);
    if (result.error) {
      Alert.alert('Import error', result.error);
    } else if (result.imported > 0) {
      Alert.alert('Imported', `${result.imported} plant(s) added or updated.`);
    }
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={plants}
        keyExtractor={p => p.id}
        contentContainerStyle={plants.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No plants yet.</Text>
            <Text style={styles.emptyHint}>Tap + to add your first plant.</Text>
          </View>
        }
        renderItem={({item}) => (
          <PlantCard
            plant={item}
            onPress={() => navigation.navigate('PlantDetail', {plantId: item.id})}
          />
        )}
      />

      <View style={styles.toolbar}>
        <TouchableOpacity
          style={styles.toolbarBtn}
          onPress={handleImport}
          disabled={importing}>
          <Text style={styles.toolbarBtnText}>
            {importing ? 'Importing…' : '⬆ Import JSON'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.toolbarBtn}
          onPress={() => navigation.navigate('GardenGame')}>
          <Text style={styles.toolbarBtnText}>🎮 Garden</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toolbarBtn, styles.addBtn]}
          onPress={() => navigation.navigate('AddEditPlant', {})}>
          <Text style={styles.addBtnText}>＋ Add Plant</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f5f5f0'},
  list: {padding: 12, gap: 8},
  empty: {flex: 1},
  emptyBox: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40},
  emptyText: {fontSize: 18, color: '#555', marginBottom: 8},
  emptyHint: {fontSize: 14, color: '#999'},
  toolbar: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0d8',
    backgroundColor: '#fff',
  },
  toolbarBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#e8f5e9',
    alignItems: 'center',
  },
  toolbarBtnText: {fontSize: 13, color: '#2e7d32', fontWeight: '600'},
  addBtn: {backgroundColor: '#2e7d32'},
  addBtnText: {fontSize: 13, color: '#fff', fontWeight: '700'},
});
