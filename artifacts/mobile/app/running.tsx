import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import { CheckCircle, Square, X, Zap } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  AppState,
  AppStateStatus,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RunningMap } from "@/components/RunningMap";
import Colors from "@/constants/colors";
import { LatLng, RunRecord, useRuns } from "@/context/RunsContext";
import {
  getBackgroundPoints,
  setCurrentDistanceKm,
  startBackgroundTracking,
  stopBackgroundTracking,
} from "@/tasks/locationTask";
import { formatPace, formatTime, haversineKm } from "@/utils/geo";
import {
  cancelRunningNotification,
  requestRunningNotificationPermission,
  setupRunningNotificationChannel,
  updateRunningNotification,
} from "@/utils/runningNotification";

const C = Colors.light;
const DEFAULT_POSITION: LatLng = { latitude: 37.5415, longitude: 127.0776 };

export default function RunningScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    courseId: string;
    courseName: string;
    courseLocation: string;
    courseDist: string;
  }>();
  const { addRun } = useRuns();

  const [position, setPosition] = useState<LatLng>(DEFAULT_POSITION);
  const [path, setPath] = useState<LatLng[]>([]);
  const [distanceKm, setDistanceKm] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [savedPace, setSavedPace] = useState("--'--\"");
  const [savedTime, setSavedTime] = useState("00:00");
  const [savedDist, setSavedDist] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPos = useRef<LatLng | null>(null);
  const distRef = useRef(0);
  const elapsedRef = useRef(0);
  const pathRef = useRef<LatLng[]>([]);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const bgEnteredAt = useRef<number | null>(null);
  const isTracking = useRef(false);

  const topPad = Platform.OS === "web" ? 60 : insets.top;
  const bottomPad = Platform.OS === "web" ? 40 : insets.bottom;

  const updatePosition = useCallback((newPos: LatLng) => {
    setPosition(newPos);
    setPath((prev) => {
      if (lastPos.current) {
        const d = haversineKm(lastPos.current, newPos);
        if (d > 0.002) {
          distRef.current += d;
          setDistanceKm(distRef.current);
          setCurrentDistanceKm(distRef.current).catch(() => {});
          lastPos.current = newPos;
          const next = [...prev, newPos];
          pathRef.current = next;
          return next;
        }
      } else {
        lastPos.current = newPos;
        const next = [newPos];
        pathRef.current = next;
        return next;
      }
      return prev;
    });
  }, []);

  const syncFromBackground = useCallback(async () => {
    if (!isTracking.current) return;
    const bgPoints = await getBackgroundPoints();
    if (bgPoints.length === 0) return;

    for (const pt of bgPoints) {
      const newPos: LatLng = { latitude: pt.latitude, longitude: pt.longitude };
      if (lastPos.current) {
        const d = haversineKm(lastPos.current, newPos);
        if (d > 0.002) {
          distRef.current += d;
          lastPos.current = newPos;
          pathRef.current = [...pathRef.current, newPos];
        }
      } else {
        lastPos.current = newPos;
        pathRef.current = [newPos];
      }
    }
    setDistanceKm(distRef.current);
    setPath([...pathRef.current]);
    if (pathRef.current.length > 0) {
      setPosition(pathRef.current[pathRef.current.length - 1]);
    }
  }, []);

  // Setup notification channel + request permission once
  useEffect(() => {
    if (Platform.OS === "android") {
      setupRunningNotificationChannel().catch(() => {});
      requestRunningNotificationPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (Platform.OS === "web") {
        if (navigator.geolocation) {
          const id = navigator.geolocation.watchPosition(
            (p) =>
              updatePosition({
                latitude: p.coords.latitude,
                longitude: p.coords.longitude,
              }),
            () => {},
            { enableHighAccuracy: true }
          );
          return () => navigator.geolocation.clearWatch(id);
        }
        return;
      }

      const { status: fg } = await Location.requestForegroundPermissionsAsync();
      if (fg !== "granted") {
        Alert.alert("위치 권한 필요", "GPS 추적을 위해 위치 권한이 필요합니다.", [
          { text: "확인", onPress: () => router.back() },
        ]);
        return;
      }

      const initial = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const initialPos: LatLng = {
        latitude: initial.coords.latitude,
        longitude: initial.coords.longitude,
      };
      setPosition(initialPos);
      const initPath = [initialPos];
      setPath(initPath);
      pathRef.current = initPath;
      lastPos.current = initialPos;

      // Check background permission status first
      const { status: bgCheck } =
        await Location.getBackgroundPermissionsAsync();
      let bgGranted = bgCheck === "granted";

      if (!bgGranted) {
        // Show explanation before requesting
        bgGranted = await new Promise<boolean>((resolve) => {
          Alert.alert(
            "백그라운드 위치 권한",
            "화면이 꺼진 상태에서도 달리기 경로를 정확히 기록하려면\n위치 접근을 \"항상 허용\"으로 설정해 주세요.\n\n다음 화면에서 \"항상 허용\"을 선택해 주세요.",
            [
              {
                text: "건너뛰기",
                style: "cancel",
                onPress: () => resolve(false),
              },
              {
                text: "권한 설정",
                onPress: async () => {
                  const { status } =
                    await Location.requestBackgroundPermissionsAsync();
                  resolve(status === "granted");
                },
              },
            ],
            { cancelable: false }
          );
        });
      }

      if (bgGranted) {
        const started = await startBackgroundTracking();
        if (started) {
          isTracking.current = true;
        } else {
          const sub = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.High,
              distanceInterval: 3,
              timeInterval: 1000,
            },
            (loc) =>
              updatePosition({
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude,
              })
          );
          return () => sub.remove();
        }
      } else {
        isTracking.current = false;
        const sub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval: 3,
            timeInterval: 1000,
          },
          (loc) =>
            updatePosition({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            })
        );
        return () => sub.remove();
      }
    })();

    return () => {
      if (isTracking.current) {
        stopBackgroundTracking().catch(() => {});
      }
    };
  }, [updatePosition]);

  // Timer — also updates lock screen notification every 5s
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        elapsedRef.current = next;
        if (next % 5 === 0 || next === 1) {
          updateRunningNotification(next, distRef.current).catch(() => {});
        }
        return next;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener("change", async (nextState) => {
      if (
        appState.current === "active" &&
        nextState.match(/inactive|background/)
      ) {
        bgEnteredAt.current = Date.now();
      } else if (nextState === "active" && bgEnteredAt.current !== null) {
        const secondsAway = Math.floor(
          (Date.now() - bgEnteredAt.current) / 1000
        );
        setElapsed((prev) => {
          const next = prev + secondsAway;
          elapsedRef.current = next;
          return next;
        });
        bgEnteredAt.current = null;
        await syncFromBackground();
      }
      appState.current = nextState;
    });
    return () => sub.remove();
  }, [syncFromBackground]);

  const stopTracking = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (isTracking.current) {
      await syncFromBackground();
      await stopBackgroundTracking();
      isTracking.current = false;
    }
    await cancelRunningNotification();
  };

  const handleStop = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await stopTracking();
    setSavedDist(distRef.current);
    setSavedTime(formatTime(elapsedRef.current));
    setSavedPace(formatPace(distRef.current, elapsedRef.current));
    setShowSummary(true);
  };

  const handleSave = async (runName: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const defaultName = params.courseName ?? "자유 러닝";
    const title = runName.trim().length > 0 ? runName.trim() : defaultName;
    const run: RunRecord = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title,
      location: params.courseLocation ?? "알 수 없는 위치",
      date: new Date().toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }),
      distance: savedDist.toFixed(2),
      duration: savedTime,
      pace: savedPace,
      courseName: params.courseName ?? "자유 러닝",
      courseId: Number(params.courseId ?? 0),
      trajectory: pathRef.current,
    };
    await addRun(run);
    router.replace("/(tabs)/gallery");
  };

  const pace = formatPace(distanceKm, elapsed);
  const time = formatTime(elapsed);

  if (showSummary) {
    return (
      <SummaryScreen
        time={savedTime}
        distanceKm={savedDist}
        pace={savedPace}
        kcal={Math.round(savedDist * 60)}
        courseName={params.courseName ?? "자유 러닝"}
        topPad={topPad}
        bottomPad={bottomPad}
        onSave={handleSave}
        onDiscard={() => router.replace("/(tabs)/gallery")}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <RunningMap position={position} path={path} zoom={18} />

      <View style={[styles.runOverlay, { top: topPad + 20 }]}>
        <View style={styles.runStatItem}>
          <Text style={styles.runStatLabel}>시간</Text>
          <Text style={styles.runStatVal}>{time}</Text>
        </View>
        <View style={styles.runDivider} />
        <View style={styles.runStatItem}>
          <Text style={styles.runStatLabel}>거리</Text>
          <Text style={styles.runStatVal}>{distanceKm.toFixed(2)}</Text>
        </View>
        <View style={styles.runDivider} />
        <View style={styles.runStatItem}>
          <Text style={styles.runStatLabel}>페이스</Text>
          <Text style={styles.runStatVal}>{pace.replace('"', "")}</Text>
        </View>
      </View>

      <Pressable
        onPress={() =>
          Alert.alert("러닝 취소", "기록 없이 종료할까요?", [
            { text: "계속하기", style: "cancel" },
            {
              text: "종료",
              style: "destructive",
              onPress: async () => {
                await stopTracking();
                router.back();
              },
            },
          ])
        }
        style={[styles.cancelBtn, { top: topPad + 20 }]}
        hitSlop={10}
      >
        <X size={18} color="#111424" strokeWidth={2} />
      </Pressable>

      <View style={[styles.stopBtnWrapper, { paddingBottom: bottomPad + 20 }]}>
        <Pressable
          onPress={handleStop}
          style={({ pressed }) => [
            styles.stopButton,
            pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] },
          ]}
        >
          <Square size={22} color="#fff" strokeWidth={2} />
          <Text style={styles.stopButtonText}>러닝 종료</Text>
        </Pressable>
      </View>
    </View>
  );
}

type SummaryProps = {
  time: string;
  distanceKm: number;
  pace: string;
  kcal: number;
  courseName: string;
  topPad: number;
  bottomPad: number;
  onSave: (name: string) => void;
  onDiscard: () => void;
};

function SummaryScreen({
  time,
  distanceKm,
  pace,
  kcal,
  courseName,
  topPad,
  bottomPad,
  onSave,
  onDiscard,
}: SummaryProps) {
  const [runName, setRunName] = useState("");

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView
        contentContainerStyle={[
          summaryStyles.scroll,
          { paddingTop: topPad + 20, paddingBottom: bottomPad + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={summaryStyles.iconBox}>
          <Zap size={40} color="#fff" strokeWidth={2} />
        </View>
        <Text style={summaryStyles.title}>WELL DONE!</Text>
        <Text style={summaryStyles.subtitle}>오늘의 러닝을 완료했어요</Text>

        <View style={summaryStyles.inputContainer}>
          <Text style={summaryStyles.inputLabel}>작품 이름을 지어주세요</Text>
          <TextInput
            style={summaryStyles.inputField}
            placeholder={courseName || "예: 한강 달리기"}
            placeholderTextColor="#94A3B8"
            value={runName}
            onChangeText={setRunName}
            returnKeyType="done"
            maxLength={40}
            textAlign="center"
          />
        </View>

        <View style={summaryStyles.grid}>
          <View style={summaryStyles.gridItem}>
            <Text style={summaryStyles.gridLabel}>시간</Text>
            <Text style={summaryStyles.gridVal}>{time}</Text>
          </View>
          <View style={summaryStyles.gridItem}>
            <Text style={summaryStyles.gridLabel}>거리</Text>
            <Text style={summaryStyles.gridVal}>{distanceKm.toFixed(2)} km</Text>
          </View>
          <View style={summaryStyles.gridItem}>
            <Text style={summaryStyles.gridLabel}>칼로리</Text>
            <Text style={summaryStyles.gridVal}>{kcal} kcal</Text>
          </View>
          <View style={summaryStyles.gridItem}>
            <Text style={summaryStyles.gridLabel}>평균 페이스</Text>
            <Text style={summaryStyles.gridVal}>{pace}</Text>
          </View>
        </View>

        <Pressable
          onPress={() => onSave(runName)}
          style={({ pressed }) => [
            summaryStyles.saveButton,
            pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] },
          ]}
        >
          <CheckCircle size={22} color="#fff" strokeWidth={2} />
          <Text style={summaryStyles.saveButtonText}>갤러리에 저장</Text>
        </Pressable>

        <Pressable onPress={onDiscard} style={summaryStyles.discardButton}>
          <Text style={summaryStyles.discardText}>저장 안 함</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  runOverlay: {
    position: "absolute",
    left: 20,
    right: 70,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  runStatItem: { alignItems: "center", flex: 1 },
  runStatLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: "#94A3B8",
    marginBottom: 4,
  },
  runStatVal: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#111424",
    letterSpacing: -0.5,
  },
  runDivider: { width: 1, height: 36, backgroundColor: "#e2e8f0" },
  cancelBtn: {
    position: "absolute",
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  stopBtnWrapper: { position: "absolute", bottom: 0, left: 20, right: 20 },
  stopButton: {
    backgroundColor: "#111424",
    paddingVertical: 20,
    borderRadius: 30,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 5,
  },
  stopButtonText: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "#fff",
  },
});

const summaryStyles = StyleSheet.create({
  scroll: { paddingHorizontal: 28, alignItems: "center" },
  iconBox: {
    width: 80,
    height: 80,
    backgroundColor: C.tint,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    shadowColor: C.tint,
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: "#111424",
    letterSpacing: -1.5,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: "#94A3B8",
    marginBottom: 32,
  },
  inputContainer: { width: "100%", marginBottom: 28 },
  inputLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: "#94A3B8",
    marginBottom: 10,
    marginLeft: 4,
  },
  inputField: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    padding: 20,
    borderRadius: 20,
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: "#111424",
  },
  grid: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    borderRadius: 24,
    padding: 24,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  gridItem: { width: "48%", marginBottom: 20 },
  gridLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: "#94A3B8",
    marginBottom: 6,
  },
  gridVal: {
    fontFamily: "Inter_700Bold",
    fontSize: 21,
    color: "#111424",
    letterSpacing: -0.5,
  },
  saveButton: {
    backgroundColor: "#111424",
    paddingVertical: 20,
    borderRadius: 30,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 5,
    marginBottom: 12,
  },
  saveButtonText: { fontFamily: "Inter_700Bold", fontSize: 18, color: "#fff" },
  discardButton: { paddingVertical: 14, alignItems: "center" },
  discardText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: "#94A3B8",
  },
});
