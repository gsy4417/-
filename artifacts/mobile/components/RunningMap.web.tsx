import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import Colors from "@/constants/colors";

type LatLng = { latitude: number; longitude: number };

type RunningMapProps = {
  position: LatLng;
  path: LatLng[];
  zoom?: number;
  coursePath?: LatLng[];
};

export function RunningMap({ position, path, zoom, coursePath }: RunningMapProps) {
  return (
    <View style={styles.container}>
      <Ionicons name="navigate-circle-outline" size={48} color={Colors.light.tint} />
      <Text style={styles.text}>GPS 추적은 앱에서 이용하세요</Text>
      {path.length > 0 && (
        <Text style={styles.sub}>{path.length}개 위치 기록됨</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.light.backgroundSecondary,
  },
  text: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
  sub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.light.textTertiary,
  },
});
