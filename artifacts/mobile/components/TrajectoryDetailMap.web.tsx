import React, { forwardRef } from "react";
import { StyleSheet, Text, View } from "react-native";

import { LatLng } from "@/context/RunsContext";

export interface TrajectoryDetailMapHandle {
  takeSnapshot: () => Promise<string | null>;
}

type Props = {
  trajectory?: LatLng[];
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
};

export const TrajectoryDetailMap = forwardRef<TrajectoryDetailMapHandle, Props>(
  ({ trajectory: _trajectory, region: _region }, _ref) => {
    return (
      <View style={styles.container}>
        <Text style={styles.icon}>🗺️</Text>
        <Text style={styles.label}>지도는 앱에서 확인하세요</Text>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E0F2FE",
    gap: 10,
  },
  icon: { fontSize: 48 },
  label: { fontSize: 14, color: "#94A3B8" },
});
