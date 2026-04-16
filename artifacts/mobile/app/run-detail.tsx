import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, Share2 } from "lucide-react-native";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  TrajectoryDetailMap,
  TrajectoryDetailMapHandle,
} from "@/components/TrajectoryDetailMap";
import Colors from "@/constants/colors";
import { LatLng, useRuns } from "@/context/RunsContext";

const C = Colors.light;

function getTrajectoryRegion(coords?: LatLng[]) {
  if (!coords || coords.length < 2) {
    return { latitude: 37.5415, longitude: 127.0776, latitudeDelta: 0.015, longitudeDelta: 0.015 };
  }
  const lats = coords.map((c) => c.latitude);
  const lngs = coords.map((c) => c.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.004),
    longitudeDelta: Math.max((maxLng - minLng) * 1.5, 0.004),
  };
}

export default function RunDetailScreen() {
  const insets = useSafeAreaInsets();
  const { runId } = useLocalSearchParams<{ runId: string }>();
  const { runs } = useRuns();
  const mapRef = useRef<TrajectoryDetailMapHandle>(null);
  const [sharing, setSharing] = useState(false);

  const run = runs.find((r) => r.id === runId);

  if (!run) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>기록을 찾을 수 없어요</Text>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>돌아가기</Text>
        </Pressable>
      </View>
    );
  }

  const hasTrajectory = !!(run.trajectory && run.trajectory.length > 1);
  const region = getTrajectoryRegion(run.trajectory);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);

    const statsText =
      `🏃 ${run.title}\n` +
      `📍 ${run.location}  |  📅 ${run.date}\n\n` +
      `거리: ${run.distance} km\n` +
      `시간: ${run.duration}\n` +
      `페이스: ${run.pace}\n\n` +
      `#이음 #러닝아트 #RunningArt`;

    try {
      if (hasTrajectory && mapRef.current) {
        const snapshot = await mapRef.current.takeSnapshot();
        if (snapshot) {
          if (Platform.OS === "ios") {
            await Share.share({ url: snapshot, message: statsText });
            setSharing(false);
            return;
          }
          // Android: share the file URI as message fallback
          await Share.share({ message: `${statsText}\n\n📸 지도 저장됨: ${snapshot}` });
          setSharing(false);
          return;
        }
      }
    } catch (e) {
      console.warn("Snapshot share failed, falling back to text:", e);
    }

    try {
      await Share.share({ message: statsText });
    } catch (e) {
      console.warn("Share failed:", e);
    } finally {
      setSharing(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Full-screen interactive map */}
      <TrajectoryDetailMap
        ref={mapRef}
        trajectory={run.trajectory}
        region={region}
      />

      {/* Header overlay */}
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.7 }]}
          hitSlop={10}
        >
          <ChevronLeft size={24} color="#111424" strokeWidth={2} />
        </Pressable>

        <View style={styles.headerTitle}>
          <Text style={styles.headerTitleText} numberOfLines={1}>{run.title}</Text>
        </View>

        <Pressable
          onPress={handleShare}
          style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.7 }]}
          hitSlop={10}
          disabled={sharing}
        >
          {sharing ? (
            <ActivityIndicator size="small" color={C.tint} />
          ) : (
            <Share2 size={22} color={C.tint} strokeWidth={2} />
          )}
        </Pressable>
      </View>

      {/* Stats bottom sheet */}
      <View style={[styles.sheet, { paddingBottom: bottomPad + 20 }]}>
        <View style={styles.handle} />

        <View style={styles.titleRow}>
          <View>
            <Text style={styles.runTitle}>{run.title}</Text>
            <Text style={styles.runMeta}>{run.location} · {run.date}</Text>
          </View>
          {hasTrajectory && (
            <View style={styles.artBadge}>
              <Text style={styles.artBadgeText}>🎨 자취 있음</Text>
            </View>
          )}
        </View>

        <View style={styles.statsGrid}>
          <StatBox label="거리" value={`${run.distance} km`} />
          <StatBox label="시간" value={run.duration} />
          <StatBox label="페이스" value={run.pace} />
          <StatBox label="칼로리" value={`${Math.round(parseFloat(run.distance) * 60)} kcal`} />
        </View>

        <Pressable
          onPress={handleShare}
          style={({ pressed }) => [
            styles.shareBtn,
            pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
          ]}
          disabled={sharing}
        >
          {sharing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Share2 size={20} color="#fff" strokeWidth={2} />
              <Text style={styles.shareBtnText}>지도와 함께 공유하기</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E0F2FE" },

  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    backgroundColor: "#F8FAFC",
  },
  notFoundText: { fontFamily: "Inter_700Bold", fontSize: 18, color: "#111424" },
  backBtn: {
    backgroundColor: Colors.light.tint,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 18,
  },
  backBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#fff" },

  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerTitle: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 11,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  headerTitleText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "#111424",
    textAlign: "center",
  },

  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 14,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E2E8F0",
    alignSelf: "center",
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  runTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#111424",
    letterSpacing: -0.8,
    marginBottom: 4,
    maxWidth: 220,
  },
  runMeta: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#94A3B8",
  },
  artBadge: {
    backgroundColor: "#F0F9FF",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  artBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: C.tint,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 18,
  },
  statBox: {
    width: "47%",
    backgroundColor: "#F8FAFC",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  statLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    color: "#94A3B8",
    marginBottom: 6,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "#111424",
    letterSpacing: -0.5,
  },
  shareBtn: {
    backgroundColor: "#111424",
    paddingVertical: 18,
    borderRadius: 26,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 6,
  },
  shareBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "#fff",
  },
});
