import { Stack } from "expo-router";
import { Image, View } from "react-native";

export default function AdminLayout() {
  // Common header options
  const commonHeaderOptions = {
    headerStyle: {
      backgroundColor: "#FFFFFF",
    },
    headerTintColor: "#333",
  };

  return (
    <Stack>
      <Stack.Screen
        name="dashboard"
        options={{
          headerTitle: "Admin Dashboard",
          headerLargeTitle: true,
          contentStyle: { paddingTop: 20 },
          ...commonHeaderOptions,
        }}
      />
      <Stack.Screen
        name="projects"
        options={{
          headerTitle: "Manage Projects",
          ...commonHeaderOptions,
        }}
      />
      <Stack.Screen
        name="equipment"
        options={{
          headerTitle: "Manage Equipment",
          ...commonHeaderOptions,
        }}
      />
      <Stack.Screen
        name="issues"
        options={{
          headerTitle: "Client Issues",
          ...commonHeaderOptions,
        }}
      />
      <Stack.Screen
        name="users"
        options={{
          headerTitle: "Manage Users",
          ...commonHeaderOptions,
        }}
      />
    </Stack>
  );
}
