import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { LatLng } from "@/context/RunsContext";

type Props = {
  trajectory: LatLng[];
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
};

export function TrajectoryThumbnail({ trajectory: _trajectory, region: _region }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🗺️</Text>
      <Text style={styles.label}>지도는 앱에서 확인하세요</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F9FF",
    gap: 6,
  },
  icon: { fontSize: 30 },
  label: { fontSize: 11, color: "#94A3B8" },
});
