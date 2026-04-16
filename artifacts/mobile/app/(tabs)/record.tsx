import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import { CheckCircle, Clock, Flag, Map, MapPin, Navigation, Square, X, Zap } from "lucide-react-native";
import React, {
  useCallback, useEffect, useRef, useState,
} from "react";
import {
  Alert,
  AppState,
  AppStateStatus,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  getBackgroundPoints,
  setCurrentDistanceKm,
  startBackgroundTracking,
  stopBackgroundTracking,
} from "@/tasks/locationTask";

import { RunningMap } from "@/components/RunningMap";
import Colors from "@/constants/colors";
import { COURSE_DB } from "@/constants/courses";
import { LatLng, RunRecord, useRuns } from "@/context/RunsContext";
import { formatPace, formatTime, haversineKm } from "@/utils/geo";
import {
  cancelRunningNotification,
  requestRunningNotificationPermission,
  setupRunningNotificationChannel,
  updateRunningNotification,
} from "@/utils/runningNotification";

const C = Colors.light;
const DEFAULT_POS: LatLng = { latitude: 37.5415, longitude: 127.0776 };

export default function RecordScreen() {
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const params = useLocalSearchParams<{
    autoStart?: string;
    courseId?: string;
    courseName?: string;
    courseLocation?: string;
    courseDist?: string;
  }>();

  const { addRun } = useRuns();

  const [readyPos, setReadyPos] = useState<LatLng>(DEFAULT_POS);
  const [modalVisible, setModalVisible] = useState(false);
  const [activeCourse, setActiveCourse] = useState<{
    id: string; name: string; location: string; dist: string;
  } | null>(null);

  const topPad = isWeb ? 60 : insets.top;
  const bottomPad = isWeb ? 40 : insets.bottom;

  // Setup notification channel on mount
  useEffect(() => {
    if (Platform.OS === "android") {
      setupRunningNotificationChannel().catch(() => {});
      requestRunningNotificationPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (isWeb) {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (p) => {
                if (!cancelled)
                  setReadyPos({ latitude: p.coords.latitude, longitude: p.coords.longitude });
              },
              () => {},
              { enableHighAccuracy: true, timeout: 8000 }
            );
          }
          return;
        }
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted" || cancelled) return;
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!cancelled)
          setReadyPos({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      } catch {
        // Silently use DEFAULT_POS
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handledKey = useRef<string | null>(null);
  useEffect(() => {
    const key = `${params.autoStart ?? ""}-${params.courseId ?? ""}`;
    if (key === "-" || key === handledKey.current) return;
    handledKey.current = key;

    if (params.courseId) {
      const course = COURSE_DB.find((c) => c.id === params.courseId);
      if (course) {
        setActiveCourse({ id: course.id, name: course.name, location: course.location, dist: course.dist });
      }
    }
    const isAutoStart = Number(params.autoStart) > 0 || params.autoStart === "true";
    if (isAutoStart || params.courseId) {
      setModalVisible(true);
    }
  }, [params.autoStart, params.courseId]);

  const handleOpenModal = () => {
    setActiveCourse(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setModalVisible(true);
  };

  const handleSave = async (
    name: string,
    dist: number,
    time: string,
    pace: string,
    trajectory: LatLng[]
  ) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const rec: RunRecord = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title: name.trim().length > 0 ? name.trim() : (activeCourse?.name ?? "자유 러닝"),
      location: activeCourse?.location ?? "GPS 추적",
      date: new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" }),
      distance: dist.toFixed(2),
      duration: time,
      pace,
      courseName: activeCourse?.name ?? "자유 러닝",
      courseId: 0,
      trajectory,
    };
    await addRun(rec);
    setModalVisible(false);
    setActiveCourse(null);
    router.navigate("/(tabs)/gallery");
  };

  const handleDiscard = () => {
    setModalVisible(false);
    setActiveCourse(null);
  };

  const coursePath = activeCourse
    ? (COURSE_DB.find((c) => c.id === activeCourse.id)?.path ?? null)
    : null;

  return (
    <View style={{ flex: 1, backgroundColor: "#F4F7FA" }}>
      <View style={{ flex: 1 }}>
        <RunningMap position={readyPos} path={[]} zoom={14} coursePath={coursePath ?? undefined} />
      </View>

      {/* Bottom panel — ready state */}
      <View style={[styles.bottomPanel, { paddingBottom: bottomPad + 16 }]}>
        <View style={styles.statsRow}>
          <StatItem icon={<Clock size={18} color="#94A3B8" strokeWidth={2} />} value="00:00" label="시간" />
          <View style={styles.divider} />
          <StatItem icon={<Map size={18} color="#94A3B8" strokeWidth={2} />} value="0.00" label="거리 km" />
          <View style={styles.divider} />
          <StatItem icon={<Flag size={18} color="#94A3B8" strokeWidth={2} />} value={`--'--"`} label="페이스" />
        </View>

        <Pressable
          onPress={handleOpenModal}
          style={({ pressed }) => [
            styles.startBtn,
            pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] },
          ]}
        >
          <Navigation size={22} color="#fff" strokeWidth={2} />
          <Text style={styles.startBtnText}>자유러닝 시작하기</Text>
        </Pressable>
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => {
          Alert.alert("러닝 취소", "현재 진행 중인 러닝을 종료할까요?", [
            { text: "계속하기", style: "cancel" },
            { text: "종료", style: "destructive", onPress: handleDiscard },
          ]);
        }}
      >
        <RunningSession
          topPad={topPad}
          bottomPad={bottomPad}
          activeCourse={activeCourse}
          coursePath={coursePath}
          onSave={handleSave}
          onDiscard={handleDiscard}
        />
      </Modal>
    </View>
  );
}

// ─── Running Session ────────────────────────────────────────────────────────

type RunningSessionProps = {
  topPad: number;
  bottomPad: number;
  activeCourse: { id: string; name: string; location: string; dist: string } | null;
  coursePath: LatLng[] | null;
  onSave: (name: string, dist: number, time: string, pace: string, trajectory: LatLng[]) => void;
  onDiscard: () => void;
};

function RunningSession({ topPad, bottomPad, activeCourse, coursePath, onSave, onDiscard }: RunningSessionProps) {
  const isWeb = Platform.OS === "web";

  const [phase, setPhase] = useState<"running" | "summary">("running");
  const [position, setPosition] = useState<LatLng>(DEFAULT_POS);
  const [path, setPath] = useState<LatLng[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [distKm, setDistKm] = useState(0);
  const [gpsReady, setGpsReady] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const locationSub = useRef<Location.LocationSubscription | null>(null);
  const watchId = useRef<number | null>(null);
  const lastPos = useRef<LatLng | null>(null);
  const distRef = useRef(0);
  const elapsedRef = useRef(0);
  const pathRef = useRef<LatLng[]>([]);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const bgEnteredAt = useRef<number | null>(null);
  const isBgTracking = useRef(false);

  const updatePos = useCallback((newPos: LatLng) => {
    setPosition(newPos);
    setPath((prev) => {
      if (lastPos.current) {
        const d = haversineKm(lastPos.current, newPos);
        if (d > 0.002) {
          distRef.current += d;
          setDistKm(distRef.current);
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
    if (!isBgTracking.current) return;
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
    setDistKm(distRef.current);
    setPath([...pathRef.current]);
    if (pathRef.current.length > 0) {
      setPosition(pathRef.current[pathRef.current.length - 1]);
    }
  }, []);

  useEffect(() => {
    // Timer — updates notification every 5s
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

    (async () => {
      if (isWeb) {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (p) => {
              const wp: LatLng = { latitude: p.coords.latitude, longitude: p.coords.longitude };
              setPosition(wp);
              const next = [wp];
              setPath(next);
              pathRef.current = next;
              lastPos.current = wp;
              setGpsReady(true);
            },
            () => setGpsReady(true),
            { enableHighAccuracy: true, timeout: 8000 }
          );
          watchId.current = navigator.geolocation.watchPosition(
            (p) => updatePos({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
            () => {},
            { enableHighAccuracy: true }
          );
        }
        return;
      }

      try {
        const { status: fg } = await Location.requestForegroundPermissionsAsync();
        if (fg !== "granted") {
          setGpsReady(true);
          return;
        }

        const initial = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        const ip: LatLng = { latitude: initial.coords.latitude, longitude: initial.coords.longitude };
        setPosition(ip);
        const initPath = [ip];
        setPath(initPath);
        pathRef.current = initPath;
        lastPos.current = ip;
        setGpsReady(true);

        // Check background permission
        const { status: bgCheck } = await Location.getBackgroundPermissionsAsync();
        let bgGranted = bgCheck === "granted";

        if (!bgGranted) {
          bgGranted = await new Promise<boolean>((resolve) => {
            Alert.alert(
              "백그라운드 위치 권한",
              "화면이 꺼진 상태에서도 달리기 경로를 정확히 기록하려면\n위치 접근을 \"항상 허용\"으로 설정해 주세요.\n\n다음 화면에서 \"항상 허용\"을 선택해 주세요.",
              [
                { text: "건너뛰기", style: "cancel", onPress: () => resolve(false) },
                {
                  text: "권한 설정",
                  onPress: async () => {
                    const { status } = await Location.requestBackgroundPermissionsAsync();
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
            isBgTracking.current = true;
          } else {
            locationSub.current = await Location.watchPositionAsync(
              { accuracy: Location.Accuracy.High, distanceInterval: 3, timeInterval: 1000 },
              (loc) => updatePos({ latitude: loc.coords.latitude, longitude: loc.coords.longitude })
            );
          }
        } else {
          locationSub.current = await Location.watchPositionAsync(
            { accuracy: Location.Accuracy.High, distanceInterval: 3, timeInterval: 1000 },
            (loc) => updatePos({ latitude: loc.coords.latitude, longitude: loc.coords.longitude })
          );
        }
      } catch {
        setGpsReady(true);
      }
    })();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      locationSub.current?.remove();
      if (watchId.current !== null) navigator.geolocation?.clearWatch(watchId.current);
      if (isBgTracking.current) {
        stopBackgroundTracking().catch(() => {});
        isBgTracking.current = false;
      }
    };
  }, [updatePos]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", async (nextState) => {
      if (appState.current === "active" && nextState.match(/inactive|background/)) {
        bgEnteredAt.current = Date.now();
      } else if (nextState === "active" && bgEnteredAt.current !== null) {
        const secondsAway = Math.floor((Date.now() - bgEnteredAt.current) / 1000);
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
    locationSub.current?.remove();
    if (watchId.current !== null) navigator.geolocation?.clearWatch(watchId.current);
    if (isBgTracking.current) {
      await syncFromBackground();
      await stopBackgroundTracking();
      isBgTracking.current = false;
    }
    await cancelRunningNotification();
  };

  const handleStop = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await stopTracking();
    setPhase("summary");
  };

  const handleCancel = () => {
    Alert.alert("러닝 취소", "기록 없이 종료할까요?", [
      { text: "계속하기", style: "cancel" },
      { text: "종료", style: "destructive", onPress: async () => { await stopTracking(); onDiscard(); } },
    ]);
  };

  if (phase === "summary") {
    return (
      <SummaryView
        elapsed={elapsedRef.current}
        distKm={distRef.current}
        courseName={activeCourse?.name ?? "자유 러닝"}
        topPad={topPad}
        bottomPad={bottomPad}
        onSave={(name, dist, time, pace) => onSave(name, dist, time, pace, pathRef.current)}
        onDiscard={onDiscard}
      />
    );
  }

  const pace = formatPace(distKm, elapsed);

  return (
    <View style={{ flex: 1 }}>
      <RunningMap position={position} path={path} zoom={17} coursePath={coursePath ?? undefined} />

      {!gpsReady && (
        <View style={styles.gpsOverlay}>
          <View style={styles.gpsBox}>
            <MapPin size={22} color={C.tint} strokeWidth={2} />
            <Text style={styles.gpsText}>GPS 위치 잡는 중…</Text>
          </View>
        </View>
      )}

      <View style={[styles.runOverlay, { top: topPad + 16 }]}>
        <View style={styles.runStat}>
          <Text style={styles.runStatLabel}>시간</Text>
          <Text style={styles.runStatVal}>{formatTime(elapsed)}</Text>
        </View>
        <View style={styles.runDividerV} />
        <View style={styles.runStat}>
          <Text style={styles.runStatLabel}>거리</Text>
          <Text style={styles.runStatVal}>{distKm.toFixed(2)}</Text>
        </View>
        <View style={styles.runDividerV} />
        <View style={styles.runStat}>
          <Text style={styles.runStatLabel}>페이스</Text>
          <Text style={styles.runStatVal}>{pace.replace('"', "")}</Text>
        </View>
      </View>

      <Pressable onPress={handleCancel} style={[styles.cancelBtn, { top: topPad + 16 }]} hitSlop={10}>
        <X size={18} color="#111424" strokeWidth={2} />
      </Pressable>

      <View style={[styles.stopWrapper, { paddingBottom: bottomPad + 20 }]}>
        <Pressable
          onPress={handleStop}
          style={({ pressed }) => [styles.stopBtn, pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] }]}
        >
          <Square size={22} color="#fff" strokeWidth={2} />
          <Text style={styles.stopBtnText}>러닝 종료</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ─── Summary View ────────────────────────────────────────────────────────────

type SummaryViewProps = {
  elapsed: number;
  distKm: number;
  courseName: string;
  topPad: number;
  bottomPad: number;
  onSave: (name: string, dist: number, time: string, pace: string) => void;
  onDiscard: () => void;
};

function SummaryView({ elapsed, distKm, courseName, topPad, bottomPad, onSave, onDiscard }: SummaryViewProps) {
  const [runName, setRunName] = useState("");
  const time = formatTime(elapsed);
  const pace = formatPace(distKm, elapsed);
  const kcal = Math.round(distKm * 60);

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView
        contentContainerStyle={[summaryStyles.scroll, { paddingTop: topPad + 20, paddingBottom: bottomPad + 24 }]}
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
            <Text style={summaryStyles.gridVal}>{distKm.toFixed(2)} km</Text>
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
          onPress={() => onSave(runName, distKm, time, pace)}
          style={({ pressed }) => [summaryStyles.saveBtn, pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] }]}
        >
          <CheckCircle size={22} color="#fff" strokeWidth={2} />
          <Text style={summaryStyles.saveBtnText}>갤러리에 저장</Text>
        </Pressable>

        <Pressable onPress={onDiscard} style={summaryStyles.discardBtn}>
          <Text style={summaryStyles.discardText}>저장 안 함</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function StatItem({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <View style={styles.statItem}>
      {icon}
      <Text style={styles.statVal}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomPanel: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 12,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 20,
  },
  divider: { width: 1, height: 40, backgroundColor: "#E2E8F0" },
  statItem: { alignItems: "center", flex: 1, gap: 4 },
  statVal: { fontFamily: "Inter_700Bold", fontSize: 22, color: "#111424", letterSpacing: -0.5 },
  statLabel: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: "#94A3B8" },
  startBtn: {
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
  startBtnText: { fontFamily: "Inter_700Bold", fontSize: 18, color: "#fff" },
  gpsOverlay: {
    position: "absolute",
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  gpsBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  gpsText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#111424" },
  runOverlay: {
    position: "absolute",
    left: 20,
    right: 74,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  runStat: { alignItems: "center", flex: 1 },
  runStatLabel: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: "#94A3B8", marginBottom: 4 },
  runStatVal: { fontFamily: "Inter_700Bold", fontSize: 21, color: "#111424", letterSpacing: -0.5 },
  runDividerV: { width: 1, height: 32, backgroundColor: "#E2E8F0" },
  cancelBtn: {
    position: "absolute",
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.96)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  stopWrapper: { position: "absolute", bottom: 0, left: 20, right: 20 },
  stopBtn: {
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
  stopBtnText: { fontFamily: "Inter_700Bold", fontSize: 18, color: "#fff" },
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
  title: { fontFamily: "Inter_700Bold", fontSize: 36, color: "#111424", letterSpacing: -1.5, marginBottom: 8 },
  subtitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#94A3B8", marginBottom: 32 },
  inputContainer: { width: "100%", marginBottom: 28 },
  inputLabel: { fontFamily: "Inter_700Bold", fontSize: 12, color: "#94A3B8", marginBottom: 10, marginLeft: 4 },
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
  gridLabel: { fontFamily: "Inter_700Bold", fontSize: 11, color: "#94A3B8", marginBottom: 6 },
  gridVal: { fontFamily: "Inter_700Bold", fontSize: 21, color: "#111424", letterSpacing: -0.5 },
  saveBtn: {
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
  saveBtnText: { fontFamily: "Inter_700Bold", fontSize: 18, color: "#fff" },
  discardBtn: { paddingVertical: 14, alignItems: "center" },
  discardText: { fontFamily: "Inter_500Medium", fontSize: 14, color: "#94A3B8" },
});
