import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { router } from "expo-router";
import { Activity, Clock, Map, Menu, Navigation, Search, Zap } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MiniMap } from "@/components/MiniMap";
import Colors from "@/constants/colors";
import { useRuns } from "@/context/RunsContext";

const C = Colors.light;
const DEFAULT_POS = { latitude: 37.5245, longitude: 126.922 };

export default function HomeScreen() {
  const { totalRuns, totalDistance, avgPace, runs } = useRuns();
  const [position, setPosition] = useState(DEFAULT_POS);
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  useEffect(() => {
    (async () => {
      if (Platform.OS === "web") {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition((p) =>
            setPosition({ latitude: p.coords.latitude, longitude: p.coords.longitude })
          );
        }
        return;
      }
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setPosition({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
    })();
  }, []);

  const handleFreeRun = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.navigate({ pathname: "/(tabs)/record", params: { autoStart: Date.now().toString() } });
  };

  const handleSearch = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.navigate("/(tabs)/search");
  };

  const topPad = isWeb ? 24 : insets.top + 8;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: topPad, paddingBottom: 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logoTitle}>이음</Text>
            <Text style={styles.logoSubtitle}>TRACING YOUR LIFE</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.menuBtn, pressed && { opacity: 0.6 }]}
            hitSlop={10}
          >
            <Menu size={24} color="#111424" strokeWidth={2} />
          </Pressable>
        </View>

        {/* ── Stats row ── */}
        <View style={styles.statsRow}>
          <StatCard
            label="러닝"
            value={totalRuns.toString()}
            unit="회"
            icon={<Activity size={20} color={C.tint} strokeWidth={2} />}
          />
          <StatCard
            label="총 거리"
            value={totalDistance > 0 ? totalDistance.toFixed(1) : "0.0"}
            unit="km"
            icon={<Map size={20} color={C.tint} strokeWidth={2} />}
          />
          <StatCard
            label="평균 페이스"
            value={avgPace.replace('"', "'")}
            unit=""
            icon={<Clock size={20} color={C.tint} strokeWidth={2} />}
          />
        </View>

        {/* ── Mini-map ── */}
        <View style={styles.mapCard}>
          <MiniMap latitude={position.latitude} longitude={position.longitude} />
          <View style={styles.mapBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.mapBadgeText}>현위치</Text>
          </View>
        </View>

        {/* ── Primary CTA: Free run ── */}
        <Pressable
          onPress={handleFreeRun}
          style={({ pressed }) => [
            styles.ctaButton,
            styles.ctaBlack,
            pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
          ]}
        >
          <Navigation size={20} color="#fff" strokeWidth={2} />
          <Text style={styles.ctaText}>자유러닝 시작하기</Text>
        </Pressable>

        {/* ── Secondary CTA: Search ── */}
        <Pressable
          onPress={handleSearch}
          style={({ pressed }) => [
            styles.ctaButton,
            styles.ctaBlue,
            pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
          ]}
        >
          <Search size={20} color="#fff" strokeWidth={2} />
          <Text style={styles.ctaText}>아트 코스 탐색하기</Text>
        </Pressable>

        {/* ── Recent runs ── */}
        {runs.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.recentTitle}>최근 러닝</Text>
            {runs.slice(0, 3).map((r) => (
              <View key={r.id} style={styles.runCard}>
                <View style={styles.runIconBox}>
                  <Zap size={20} color={C.tint} strokeWidth={2} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.runTitle} numberOfLines={1}>{r.title}</Text>
                  <Text style={styles.runSub}>{r.location} · {r.date}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.runDist}>{r.distance} km</Text>
                  <Text style={styles.runPace}>{r.pace}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── StatCard ────────────────────────────────────────────────────────────────

type StatCardProps = { label: string; value: string; unit: string; icon: React.ReactNode };

function StatCard({ label, value, unit, icon }: StatCardProps) {
  return (
    <View style={styles.statCard}>
      {icon}
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
        {unit ? <Text style={styles.statUnit}> {unit}</Text> : null}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 24 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    marginTop: 8,
  },
  logoTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: "#0F172A",
    letterSpacing: -1.5,
    lineHeight: 42,
  },
  logoSubtitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    color: "#94A3B8",
    letterSpacing: 4,
    marginTop: 2,
  },
  menuBtn: {
    width: 48,
    height: 48,
    backgroundColor: "#fff",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 4,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 19,
    color: "#111424",
    letterSpacing: -0.5,
    marginTop: 2,
  },
  statUnit: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: "#111424",
  },
  statLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    color: "#94A3B8",
  },

  mapCard: {
    height: 190,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#E0F2FE",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 5,
  },
  mapBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.94)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 5,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.tint },
  mapBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: "#111424" },

  ctaButton: {
    paddingVertical: 18,
    borderRadius: 24,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 7,
  },
  ctaBlack: { backgroundColor: "#111424" },
  ctaBlue: { backgroundColor: C.tint },
  ctaText: { fontFamily: "Inter_700Bold", fontSize: 17, color: "#fff" },

  recentSection: { marginTop: 4 },
  recentTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "#111424",
    marginBottom: 10,
  },
  runCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  runIconBox: {
    width: 44,
    height: 44,
    backgroundColor: "#EFF6FF",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  runTitle: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#111424" },
  runSub: { fontFamily: "Inter_500Medium", fontSize: 11, color: "#94A3B8", marginTop: 2 },
  runDist: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#111424" },
  runPace: { fontFamily: "Inter_500Medium", fontSize: 10, color: "#94A3B8", marginTop: 2 },
});
