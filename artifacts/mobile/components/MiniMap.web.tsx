import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";

import Colors from "@/constants/colors";

const C = Colors.light;

type Props = {
  latitude: number;
  longitude: number;
};

export function MiniMap({ latitude: _latitude, longitude: _longitude }: Props) {
  return (
    <View style={styles.container}>
      <Ionicons name="navigate" size={40} color={C.tint} style={styles.icon} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f9ff",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    opacity: 0.35,
    transform: [{ rotate: "45deg" }],
  },
});
