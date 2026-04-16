import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";

const C = Colors.light;

type AppHeaderProps = {
  rightElement?: React.ReactNode;
};

export function AppHeader({ rightElement }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPad + 10 }]}>
      <View style={styles.left}>
        {/* Sky-blue circle logo with italic "e" and black dot accent */}
        <View style={styles.logoCircle}>
          <Text style={styles.logoE}>e</Text>
          <View style={styles.logoDot} />
        </View>

        {/* Wordmark + tagline */}
        <View style={styles.wordmarkGroup}>
          <Text style={styles.wordmark}>이음</Text>
          <Text style={styles.tagline}>Tracing your life</Text>
        </View>
      </View>

      {rightElement && <View style={styles.right}>{rightElement}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingBottom: 14,
    backgroundColor: "#fff",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logoCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: C.tint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
  },
  logoE: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: "#fff",
    fontStyle: "italic",
    marginTop: 2,
  },
  logoDot: {
    position: "absolute",
    top: 3,
    right: 3,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#000",
    borderWidth: 2,
    borderColor: "#fff",
  },
  wordmarkGroup: {
    gap: 1,
  },
  wordmark: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: C.text,
    letterSpacing: -1,
    lineHeight: 28,
  },
  tagline: {
    fontFamily: "Inter_500Medium",
    fontSize: 8,
    color: C.textTertiary,
    letterSpacing: 2.5,
    textTransform: "uppercase",
  },
  right: {
    flexShrink: 0,
  },
});
