import React, {useCallback, useState} from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {launchImageLibrary} from 'react-native-image-picker';
import type {RootStackParamList} from '../types';
import {usePlantStore} from '../stores/plantStore';

type Props = NativeStackScreenProps<RootStackParamList, 'AddEditPlant'>;

export function AddEditPlantScreen({route, navigation}: Props) {
  const {plantId} = route.params ?? {};
  const existing = usePlantStore(s => s.plants.find(p => p.id === plantId));
  const addPlant = usePlantStore(s => s.addPlant);
  const updatePlant = usePlantStore(s => s.updatePlant);

  const [name, setName] = useState(existing?.name ?? '');
  const [species, setSpecies] = useState(existing?.species ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [watering, setWatering] = useState(
    existing?.wateringFrequencyDays?.toString() ?? '',
  );
  const [imageUri, setImageUri] = useState(existing?.imageUri ?? '');

  const pickImage = useCallback(async () => {
    const result = await launchImageLibrary({mediaType: 'photo', quality: 0.8});
    if (result.assets?.[0]?.uri) {
      setImageUri(result.assets[0].uri);
    }
  }, []);

  const handleSave = useCallback(() => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter a plant name.');
      return;
    }
    const wateringDays = watering ? parseInt(watering, 10) : undefined;
    const data = {
      name: name.trim(),
      species: species.trim() || undefined,
      notes: notes.trim() || undefined,
      wateringFrequencyDays: wateringDays,
      imageUri: imageUri || undefined,
    };

    if (plantId) {
      updatePlant(plantId, data);
      navigation.goBack();
    } else {
      addPlant(data);
      navigation.goBack();
    }
  }, [name, species, notes, watering, imageUri, plantId, addPlant, updatePlant, navigation]);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity style={styles.imageBox} onPress={pickImage}>
          {imageUri ? (
            <Image source={{uri: imageUri}} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderText}>📷 Add Photo</Text>
            </View>
          )}
        </TouchableOpacity>

        <Field label="Plant name *" value={name} onChangeText={setName} placeholder="e.g. Monstera" />
        <Field label="Species" value={species} onChangeText={setSpecies} placeholder="e.g. Monstera deliciosa" />
        <Field
          label="Watering (days)"
          value={watering}
          onChangeText={setWatering}
          placeholder="e.g. 7"
          keyboardType="numeric"
        />
        <Field
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Any care notes…"
          multiline
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>
            {plantId ? 'Save Changes' : 'Add Plant'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  multiline,
  ...props
}: {
  label: string;
  multiline?: boolean;
} & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        placeholderTextColor="#bbb"
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1, backgroundColor: '#f5f5f0'},
  container: {padding: 16, gap: 16},
  imageBox: {width: '100%'},
  image: {width: '100%', height: 200, borderRadius: 14},
  imagePlaceholder: {
    width: '100%',
    height: 140,
    borderRadius: 14,
    backgroundColor: '#e8f5e9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {fontSize: 18, color: '#66bb6a'},
  fieldGroup: {gap: 4},
  label: {fontSize: 13, color: '#555', fontWeight: '600'},
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#222',
    elevation: 1,
  },
  inputMultiline: {height: 90, textAlignVertical: 'top', paddingTop: 12},
  saveBtn: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#2e7d32',
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {color: '#fff', fontWeight: '700', fontSize: 16},
});
