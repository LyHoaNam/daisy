import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';
import {PlantListScreen} from '../screens/PlantListScreen';
import {PlantDetailScreen} from '../screens/PlantDetailScreen';
import {AddEditPlantScreen} from '../screens/AddEditPlantScreen';
import {GardenGameScreen} from '../screens/GardenGameScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="PlantList"
        screenOptions={{headerBackTitle: 'Back'}}>
        <Stack.Screen
          name="PlantList"
          component={PlantListScreen}
          options={{title: '🌿 Daisy'}}
        />
        <Stack.Screen
          name="PlantDetail"
          component={PlantDetailScreen}
          options={{title: 'Plant Details'}}
        />
        <Stack.Screen
          name="AddEditPlant"
          component={AddEditPlantScreen}
          options={({route}) => ({
            title: route.params?.plantId ? 'Edit Plant' : 'Add Plant',
          })}
        />
        <Stack.Screen
          name="GardenGame"
          component={GardenGameScreen}
          options={{title: 'Garden Planner', headerShown: false}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
