import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import Colors from "@/constants/colors";

const C = Colors.light;

export function RunMap() {
  return (
    <View style={styles.placeholder}>
      <Ionicons name="map-outline" size={40} color={C.textTertiary} />
      <Text style={styles.text}>지도는 앱에서 확인하세요</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  text: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.light.textTertiary,
  },
});
