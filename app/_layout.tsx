// app/_layout.js (or your root component)
import React from "react";
import { Stack } from "expo-router";
import { AuthProvider } from "../src/context/AuthContext";
import {DefaultTheme, Provider as PaperProvider} from 'react-native-paper';

// Import Firebase config early to ensure initialization happens before any components
import "../src/firebase/firebaseConfig";

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#0055A4',   // placeholder Koochie blue
    accent: '#FFB300',    // placeholder Koochie gold
  },
};
export default function App() {
  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="admin" options={{ headerShown: false }} />
      </Stack>
    </AuthProvider>
    </PaperProvider>
  );
}

