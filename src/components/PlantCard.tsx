import React from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import type {Plant} from '../types';

interface Props {
  plant: Plant;
  onPress: () => void;
  compact?: boolean;
}

export function PlantCard({plant, onPress, compact}: Props) {
  return (
    <TouchableOpacity style={[styles.card, compact && styles.cardCompact]} onPress={onPress} activeOpacity={0.8}>
      {plant.imageUri ? (
        <Image source={{uri: plant.imageUri}} style={compact ? styles.thumbCompact : styles.thumb} />
      ) : (
        <View style={[compact ? styles.thumbCompact : styles.thumb, styles.thumbPlaceholder]}>
          <Text style={styles.emoji}>🌱</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{plant.name}</Text>
        {plant.species ? (
          <Text style={styles.species} numberOfLines={1}>{plant.species}</Text>
        ) : null}
        {plant.wateringFrequencyDays ? (
          <Text style={styles.watering}>💧 Every {plant.wateringFrequencyDays}d</Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
  },
  cardCompact: {elevation: 1},
  thumb: {width: 80, height: 80},
  thumbCompact: {width: 56, height: 56},
  thumbPlaceholder: {backgroundColor: '#e8f5e9', alignItems: 'center', justifyContent: 'center'},
  emoji: {fontSize: 28},
  info: {flex: 1, padding: 12, justifyContent: 'center', gap: 3},
  name: {fontSize: 16, fontWeight: '700', color: '#1b5e20'},
  species: {fontSize: 13, color: '#777', fontStyle: 'italic'},
  watering: {fontSize: 12, color: '#4caf50'},
});
