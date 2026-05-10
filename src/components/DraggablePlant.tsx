import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import type {Plant, PlantPosition} from '../types';

interface Props {
  plant: Plant;
  initialPosition: PlantPosition | null;
  onPositionChange: (pos: PlantPosition) => void;
}

const CARD_SIZE = 72;
// Plants start stacked in the bottom-left if no position is saved.
const DEFAULT_X = 16;
const DEFAULT_Y = 16;

export function DraggablePlant({plant, initialPosition, onPositionChange}: Props) {
  const x = useSharedValue(initialPosition?.x ?? DEFAULT_X);
  const y = useSharedValue(initialPosition?.y ?? DEFAULT_Y);
  const startX = useSharedValue(x.value);
  const startY = useSharedValue(y.value);

  useEffect(() => {
    if (initialPosition) {
      x.value = initialPosition.x;
      y.value = initialPosition.y;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startX.value = x.value;
      startY.value = y.value;
    })
    .onUpdate(e => {
      x.value = startX.value + e.translationX;
      y.value = startY.value + e.translationY;
    })
    .onEnd(() => {
      x.value = withSpring(x.value, {damping: 20});
      y.value = withSpring(y.value, {damping: 20});
      runOnJS(onPositionChange)({x: x.value, y: y.value});
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{translateX: x.value}, {translateY: y.value}],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.chip, animatedStyle]}>
        <View style={styles.inner}>
          <Text style={styles.emoji}>🌱</Text>
          <Text style={styles.label} numberOfLines={1}>
            {plant.name}
          </Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  chip: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CARD_SIZE,
    zIndex: 10,
  },
  inner: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 12,
    padding: 8,
    alignItems: 'center',
    gap: 4,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
  },
  emoji: {fontSize: 26},
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1b5e20',
    textAlign: 'center',
    width: CARD_SIZE - 16,
  },
});
