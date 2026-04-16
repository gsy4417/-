import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";

import {
  RUNNING_NOTIFICATION_ID,
  updateRunningNotification,
} from "@/utils/runningNotification";

export const LOCATION_TASK = "background-location-task";
export const BG_POINTS_KEY = "bg_location_points";
export const RUN_START_KEY = "run_start_timestamp";
export const RUN_ACTIVE_KEY = "run_is_active";
export const RUN_CURRENT_DIST_KEY = "run_current_dist_km";
export const RUN_LAST_BG_POS_KEY = "run_last_bg_pos";

export type StoredPoint = {
  latitude: number;
  longitude: number;
  timestamp: number;
};

function bgHaversineKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
): number {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

try {
  TaskManager.defineTask(LOCATION_TASK, async (body: any) => {
    const error = body?.error;
    const data = body?.data as
      | { locations?: Location.LocationObject[] }
      | undefined;

    if (error) return;
    if (!data?.locations?.length) return;

    try {
      const active = await AsyncStorage.getItem(RUN_ACTIVE_KEY);
      if (active !== "true") return;

      const stored = await AsyncStorage.getItem(BG_POINTS_KEY);
      const existing: StoredPoint[] = stored ? JSON.parse(stored) : [];
      const newPoints: StoredPoint[] = data.locations.map((l) => ({
        latitude: l.coords.latitude,
        longitude: l.coords.longitude,
        timestamp: l.timestamp,
      }));
      await AsyncStorage.setItem(
        BG_POINTS_KEY,
        JSON.stringify([...existing, ...newPoints])
      );

      // Incremental distance tracking for background notification
      const lastPosRaw = await AsyncStorage.getItem(RUN_LAST_BG_POS_KEY);
      const lastBgPos: StoredPoint | null = lastPosRaw
        ? JSON.parse(lastPosRaw)
        : null;
      const distRaw = await AsyncStorage.getItem(RUN_CURRENT_DIST_KEY);
      let totalDist = distRaw ? parseFloat(distRaw) : 0;

      let prevPos = lastBgPos;
      for (const pt of newPoints) {
        if (prevPos) {
          const d = bgHaversineKm(prevPos, pt);
          if (d > 0.002) totalDist += d;
        }
        prevPos = pt;
      }

      if (newPoints.length > 0) {
        await AsyncStorage.setItem(
          RUN_LAST_BG_POS_KEY,
          JSON.stringify(newPoints[newPoints.length - 1])
        );
        await AsyncStorage.setItem(
          RUN_CURRENT_DIST_KEY,
          totalDist.toString()
        );
      }

      // Update lock screen notification
      const startTimeRaw = await AsyncStorage.getItem(RUN_START_KEY);
      if (startTimeRaw) {
        const elapsed = Math.floor(
          (Date.now() - Number(startTimeRaw)) / 1000
        );
        await updateRunningNotification(elapsed, totalDist);
      }
    } catch {}
  });
} catch (e) {
  console.warn("[locationTask] defineTask failed:", e);
}

export async function startBackgroundTracking(): Promise<boolean> {
  try {
    const isRegistered =
      await TaskManager.isTaskRegisteredAsync(LOCATION_TASK);
    if (isRegistered) {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK).catch(() => {});
    }
    await AsyncStorage.setItem(RUN_ACTIVE_KEY, "true");
    await AsyncStorage.setItem(BG_POINTS_KEY, JSON.stringify([]));
    await AsyncStorage.setItem(RUN_START_KEY, Date.now().toString());
    await AsyncStorage.setItem(RUN_CURRENT_DIST_KEY, "0");
    await AsyncStorage.removeItem(RUN_LAST_BG_POS_KEY);

    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
      accuracy: Location.Accuracy.High,
      distanceInterval: 3,
      timeInterval: 1000,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: "이음 러닝 기록 중",
        notificationBody: "백그라운드에서 GPS 경로를 기록하고 있습니다.",
        notificationColor: "#0ea5e9",
        notificationId: 1001,
      },
    });
    return true;
  } catch (e) {
    console.warn("[locationTask] startBackgroundTracking failed:", e);
    return false;
  }
}

export async function stopBackgroundTracking(): Promise<void> {
  try {
    await AsyncStorage.setItem(RUN_ACTIVE_KEY, "false");
    const isRegistered =
      await TaskManager.isTaskRegisteredAsync(LOCATION_TASK);
    if (isRegistered) {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK).catch(() => {});
    }
  } catch {}
}

export async function setCurrentDistanceKm(km: number): Promise<void> {
  try {
    await AsyncStorage.setItem(RUN_CURRENT_DIST_KEY, km.toString());
  } catch {}
}

export async function getBackgroundPoints(): Promise<StoredPoint[]> {
  try {
    const stored = await AsyncStorage.getItem(BG_POINTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export async function getRunStartTime(): Promise<number | null> {
  try {
    const val = await AsyncStorage.getItem(RUN_START_KEY);
    return val ? Number(val) : null;
  } catch {
    return null;
  }
}
