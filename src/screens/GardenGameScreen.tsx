import React, {useCallback, useRef} from 'react';
import {
  Alert,
  Dimensions,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {launchImageLibrary} from 'react-native-image-picker';
import {usePlantStore} from '../stores/plantStore';
import {useGameStore} from '../stores/gameStore';
import {DraggablePlant} from '../components/DraggablePlant';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

export function GardenGameScreen() {
  const plants = usePlantStore(s => s.plants);
  const backgroundImageUri = useGameStore(s => s.backgroundImageUri);
  const positions = useGameStore(s => s.positions);
  const setBackgroundImage = useGameStore(s => s.setBackgroundImage);
  const setPosition = useGameStore(s => s.setPosition);
  const clearBoard = useGameStore(s => s.clearBoard);

  const boardRef = useRef<View>(null);

  const pickBackground = useCallback(async () => {
    const result = await launchImageLibrary({mediaType: 'photo', quality: 0.9});
    if (result.assets?.[0]?.uri) {
      setBackgroundImage(result.assets[0].uri);
    }
  }, [setBackgroundImage]);

  const handleClear = useCallback(() => {
    Alert.alert('Clear board', 'Remove background and all plant positions?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Clear', style: 'destructive', onPress: clearBoard},
    ]);
  }, [clearBoard]);

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.header}>
          <Text style={styles.title}>🌿 Garden Planner</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerBtn} onPress={pickBackground}>
              <Text style={styles.headerBtnText}>📷 Photo</Text>
            </TouchableOpacity>
            {backgroundImageUri ? (
              <TouchableOpacity style={styles.headerBtn} onPress={handleClear}>
                <Text style={[styles.headerBtnText, {color: '#c62828'}]}>Clear</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <View style={styles.board} ref={boardRef}>
          {backgroundImageUri ? (
            <Image
              source={{uri: backgroundImageUri}}
              style={styles.background}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.boardPlaceholder}>
              <Text style={styles.boardPlaceholderText}>
                Tap 📷 Photo to set your garden background,{'\n'}then drag plants onto it.
              </Text>
            </View>
          )}

          {plants.map(plant => (
            <DraggablePlant
              key={plant.id}
              plant={plant}
              initialPosition={positions[plant.id] ?? null}
              onPositionChange={pos => setPosition(plant.id, pos)}
            />
          ))}
        </View>

        {plants.length === 0 ? (
          <View style={styles.hintBar}>
            <Text style={styles.hintText}>Add plants from the main list first.</Text>
          </View>
        ) : null}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1, backgroundColor: '#1b1b1b'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#222',
  },
  title: {color: '#fff', fontSize: 18, fontWeight: '700'},
  headerActions: {flexDirection: 'row', gap: 8},
  headerBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#333',
  },
  headerBtnText: {color: '#fff', fontSize: 13, fontWeight: '600'},
  board: {
    flex: 1,
    width: SCREEN_WIDTH,
    overflow: 'hidden',
    position: 'relative',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  boardPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  boardPlaceholderText: {
    color: '#888',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 24,
  },
  hintBar: {
    padding: 12,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
  },
  hintText: {color: '#999', fontSize: 13},
});
