import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <>
      <StatusBar style="light" />

      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: {
            backgroundColor: "#24262B",
          },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="alarmes" />
        <Stack.Screen name="cronometro" />
        <Stack.Screen name="temporizador" />
        <Stack.Screen name="mundial" />
        <Stack.Screen name="ajustes" />
      </Stack>
    </>
  );
}
