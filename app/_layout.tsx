import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Colors } from '../constants/Colors';
import { initDatabase } from '../database/migrations';

export default function RootLayout() {
  useEffect(() => {
    initDatabase()
      .then(() => console.log('Database initialized'))
      .catch(err => console.error('Database initialization failed', err));
  }, []);

  return (
    <>
      <StatusBar style="auto" backgroundColor={Colors.background} />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerTintColor: Colors.text,
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen 
          name="modal" 
          options={{ 
            presentation: 'modal',
            headerTitle: '',
            headerTransparent: true,
            headerLeft: () => null,
          }} 
        />
      </Stack>
    </>
  );
}