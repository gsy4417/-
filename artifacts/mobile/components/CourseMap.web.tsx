import React from "react";
import { StyleSheet, Text, View } from "react-native";

import Colors from "@/constants/colors";

const C = Colors.light;

type CourseMapProps = {
  path?: unknown[];
  compact?: boolean;
};

export function CourseMap({ compact }: CourseMapProps) {
  return (
    <View style={[styles.container, compact && styles.compact]}>
      <Text style={styles.icon}>🗺️</Text>
      <Text style={styles.label}>앱에서 경로 확인</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  compact: {
    borderRadius: 20,
  },
  icon: {
    fontSize: 32,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: C.textTertiary,
  },
});
