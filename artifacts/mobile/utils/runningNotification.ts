import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export const RUNNING_CHANNEL_ID = "running-live-stats";
export const RUNNING_NOTIFICATION_ID = "running-live-stats";

function pad2(n: number) {
  return String(Math.floor(n)).padStart(2, "0");
}

export function fmtElapsedShort(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}:${pad2(m)}:${pad2(s)}`;
  return `${pad2(m)}:${pad2(s)}`;
}

export async function setupRunningNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.setNotificationChannelAsync(RUNNING_CHANNEL_ID, {
      name: "달리기 현황",
      importance: Notifications.AndroidImportance.DEFAULT,
      lockscreenVisibility:
        Notifications.AndroidNotificationVisibility.PUBLIC,
      showBadge: false,
      enableVibrate: false,
      sound: null,
    });
  } catch {}
}

export async function requestRunningNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted";
  } catch {
    return false;
  }
}

export async function updateRunningNotification(
  elapsedSecs: number,
  distKm: number
): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: RUNNING_NOTIFICATION_ID,
      content: {
        title: "🏃 이음 달리기 진행 중",
        body: `⏱ ${fmtElapsedShort(elapsedSecs)}  ·  📍 ${distKm.toFixed(2)} km`,
        sticky: true,
        autoDismiss: false,
        color: "#0ea5e9",
        vibrate: [] as unknown as number[],
        sound: false as unknown as string,
        data: {},
      },
      trigger: null,
    });
  } catch {}
}

export async function cancelRunningNotification(): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.dismissNotificationAsync(RUNNING_NOTIFICATION_ID);
    await Notifications.cancelScheduledNotificationAsync(
      RUNNING_NOTIFICATION_ID
    );
  } catch {}
}
