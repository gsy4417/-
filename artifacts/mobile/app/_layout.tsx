import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RunsProvider } from "@/context/RunsContext";
import "@/tasks/locationTask";
import { RUNNING_NOTIFICATION_ID } from "@/utils/runningNotification";

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const isRunning =
      notification.request.identifier === RUNNING_NOTIFICATION_ID;
    return {
      shouldShowAlert: !isRunning,
      shouldPlaySound: false,
      shouldSetBadge: false,
    };
  },
});

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function RootLayout() {
  useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <RunsProvider>
            <GestureHandlerRootView>
              <KeyboardProvider>
                <Stack screenOptions={{ headerBackTitle: "Back" }}>
                  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                  <Stack.Screen
                    name="running"
                    options={{
                      headerShown: false,
                      presentation: "fullScreenModal",
                      animation: "slide_from_bottom",
                    }}
                  />
                  <Stack.Screen
                    name="course-detail"
                    options={{
                      headerShown: false,
                      presentation: "fullScreenModal",
                      animation: "slide_from_bottom",
                    }}
                  />
                  <Stack.Screen
                    name="run-detail"
                    options={{
                      headerShown: false,
                      presentation: "fullScreenModal",
                      animation: "slide_from_bottom",
                    }}
                  />
                </Stack>
              </KeyboardProvider>
            </GestureHandlerRootView>
          </RunsProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
