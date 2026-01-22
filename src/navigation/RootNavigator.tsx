import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';
import PlayerScreen from '../screens/PlayerScreen';
import MiniPlayer from '../components/MiniPlayer';
import { navigationRef } from './NavigationService';

export type RootStackParamList = {
  MainTabs: undefined;
  Player: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const [currentRouteName, setCurrentRouteName] = useState<string | null>(null);

  return (
    <NavigationContainer
      ref={navigationRef}
      onStateChange={(state) => {
        if (!state) return;
        const route = state.routes[state.index];
        let currentRoute = route;
        while (currentRoute.state) {
          currentRoute = currentRoute.state.routes[currentRoute.state.index as number] as any;
        }
        setCurrentRouteName(currentRoute.name);
      }}
    >
      <View style={styles.container}>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_bottom',
          }}
        >
          <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
          <Stack.Screen name="Player" component={PlayerScreen} options={{ presentation: 'modal' }} />
        </Stack.Navigator>
        {currentRouteName !== 'Player' && <MiniPlayer />}
      </View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 0,
  },
});
