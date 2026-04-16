import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Trash2 } from "lucide-react-native";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { TrajectoryThumbnail } from "@/components/TrajectoryThumbnail";
import { LatLng, RunRecord, useRuns } from "@/context/RunsContext";

const C = Colors.light;

function getTrajectoryRegion(coords?: LatLng[]) {
  if (!coords || coords.length < 2) {
    return { latitude: 37.5415, longitude: 127.0776, latitudeDelta: 0.01, longitudeDelta: 0.01 };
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
    latitudeDelta: Math.max((maxLat - minLat) * 1.6, 0.003),
    longitudeDelta: Math.max((maxLng - minLng) * 1.6, 0.003),
  };
}

function RunCard({ run, onDelete }: { run: RunRecord; onDelete: () => void }) {
  const hasTrajectory = !!(run.trajectory && run.trajectory.length > 1);

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert("기록 삭제", "이 러닝 기록을 삭제할까요?", [
      { text: "취소", style: "cancel" },
      { text: "삭제", style: "destructive", onPress: onDelete },
    ]);
  };

  const handlePress = () => {
    Haptics.selectionAsync();
    router.push({ pathname: "/run-detail", params: { runId: run.id } });
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
      ]}
      onPress={handlePress}
    >
      {/* Thumbnail map */}
      <View style={styles.mapBox}>
        {hasTrajectory ? (
          <TrajectoryThumbnail
            trajectory={run.trajectory!}
            region={getTrajectoryRegion(run.trajectory)}
          />
        ) : (
          <View style={styles.noTrajBox}>
            <Text style={styles.noTrajEmoji}>🗺️</Text>
            <Text style={styles.noTrajText}>자취 없음</Text>
          </View>
        )}
        {/* Tap hint overlay */}
        <View style={styles.tapHint}>
          <Text style={styles.tapHintText}>탭하여 상세보기</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoLeft}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {run.title}
          </Text>
          <Text style={styles.cardSub}>
            {run.distance} km · {run.duration}
          </Text>
          <Text style={styles.cardDate}>{run.date}</Text>
        </View>

        <View style={styles.infoRight}>
          <View style={styles.paceBox}>
            <Text style={styles.paceLabel}>페이스</Text>
            <Text style={styles.paceVal}>{run.pace}</Text>
          </View>
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.5 }]}
            hitSlop={10}
          >
            <Trash2 size={16} color="#CBD5E1" strokeWidth={2} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

function EmptyState() {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconBox}>
        <Text style={{ fontSize: 40 }}>🏃</Text>
      </View>
      <Text style={styles.emptyTitle}>아직 기록이 없어요</Text>
      <Text style={styles.emptyDesc}>
        {"첫 러닝을 시작하면\n여기에 기록이 쌓여요!"}
      </Text>
    </View>
  );
}

export default function GalleryScreen() {
  const { runs, deleteRun } = useRuns();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 24 : insets.top + 12;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: topPad,
            paddingBottom: isWeb ? 80 : insets.bottom + 90,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.pageTitle}>갤러리</Text>
            <Text style={styles.pageSubtitle}>내가 완성한 러닝 아트</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{runs.length}개</Text>
          </View>
        </View>

        {runs.length === 0 ? (
          <EmptyState />
        ) : (
          runs.map((run) => (
            <RunCard
              key={run.id}
              run={run}
              onDelete={() => deleteRun(run.id)}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { paddingHorizontal: 24 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    marginTop: 8,
  },
  pageTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: "#0F172A",
    letterSpacing: -1.5,
    lineHeight: 42,
  },
  pageSubtitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 2,
    letterSpacing: 0.2,
  },
  countBadge: {
    backgroundColor: C.tint,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  countText: { fontFamily: "Inter_700Bold", fontSize: 12, color: "#fff" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  mapBox: {
    height: 160,
    backgroundColor: "#E0F2FE",
    overflow: "hidden",
  },
  noTrajBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F9FF",
    gap: 6,
  },
  noTrajEmoji: { fontSize: 32 },
  noTrajText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#94A3B8",
  },
  tapHint: {
    position: "absolute",
    bottom: 8,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tapHintText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    color: "#fff",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  infoLeft: { flex: 1, marginRight: 12 },
  cardTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#111424", marginBottom: 3 },
  cardSub: { fontFamily: "Inter_500Medium", fontSize: 13, color: "#64748B", marginBottom: 2 },
  cardDate: { fontFamily: "Inter_400Regular", fontSize: 11, color: "#94A3B8" },
  infoRight: { alignItems: "flex-end", gap: 10 },
  paceBox: { alignItems: "flex-end" },
  paceLabel: { fontFamily: "Inter_500Medium", fontSize: 10, color: "#94A3B8", marginBottom: 2 },
  paceVal: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#111424" },
  deleteBtn: { padding: 4 },
  emptyContainer: { alignItems: "center", paddingVertical: 80, gap: 14 },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: 28,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: { fontFamily: "Inter_700Bold", fontSize: 18, color: "#111424" },
  emptyDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 22,
  },
});
