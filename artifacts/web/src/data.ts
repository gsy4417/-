export type LatLng = { lat: number; lng: number };

export type Course = {
  id: string;
  shape: string;
  emoji: string;
  name: string;
  location: string;
  dist: string;
  path: LatLng[];
};

export type RunRecord = {
  id: string;
  title: string;
  courseName: string;
  location: string;
  date: string;
  distKm: number;
  durationSec: number;
  pace: string;
};

function heart(lat: number, lng: number, scale: number): LatLng[] {
  const pts: LatLng[] = [];
  for (let i = 0; i <= 36; i++) {
    const t = (i / 36) * 2 * Math.PI;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push({ lat: lat + (y / 17) * scale, lng: lng + (x / 17) * scale });
  }
  return pts;
}

function star(lat: number, lng: number, outer: number, inner: number): LatLng[] {
  const pts: LatLng[] = [];
  for (let i = 0; i <= 10; i++) {
    const angle = (i / 10) * 2 * Math.PI - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    pts.push({ lat: lat + r * Math.cos(angle), lng: lng + r * Math.sin(angle) });
  }
  return pts;
}

function figure8(lat: number, lng: number, rx: number, ry: number): LatLng[] {
  const pts: LatLng[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * 2 * Math.PI;
    pts.push({ lat: lat + ry * Math.sin(2 * t) / 2, lng: lng + rx * Math.sin(t) });
  }
  return pts;
}

function circle(lat: number, lng: number, r: number): LatLng[] {
  const pts: LatLng[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = (i / 32) * 2 * Math.PI;
    pts.push({ lat: lat + r * Math.cos(t), lng: lng + r * Math.sin(t) });
  }
  return pts;
}

export const COURSE_DB: Course[] = [
  {
    id: "h1", shape: "하트", emoji: "❤️",
    name: "여의도 샛강 하트 코스", location: "서울 영등포구", dist: "3.2km",
    path: heart(37.521, 126.922, 0.009),
  },
  {
    id: "h2", shape: "하트", emoji: "❤️",
    name: "부산 온천천 하트 로드", location: "부산 동래구", dist: "2.5km",
    path: heart(35.202, 129.079, 0.007),
  },
  {
    id: "h3", shape: "하트", emoji: "❤️",
    name: "일감호 하트 코스", location: "서울 건국대", dist: "1.2km",
    path: heart(37.5415, 127.0776, 0.004),
  },
  {
    id: "s1", shape: "별", emoji: "⭐",
    name: "뚝섬 별자리 코스", location: "서울 광진구", dist: "4.1km",
    path: star(37.547, 127.07, 0.012, 0.005),
  },
  {
    id: "s2", shape: "별", emoji: "⭐",
    name: "한강 스타 코스", location: "서울 마포구", dist: "3.5km",
    path: star(37.55, 126.91, 0.009, 0.004),
  },
  {
    id: "c1", shape: "원", emoji: "⭕",
    name: "올림픽공원 원형 트랙", location: "서울 송파구", dist: "2.8km",
    path: circle(37.521, 127.121, 0.008),
  },
  {
    id: "n1", shape: "숫자", emoji: "8️⃣",
    name: "잠실 8자 트랙", location: "서울 송파구", dist: "2.0km",
    path: figure8(37.516, 127.1, 0.006, 0.004),
  },
  {
    id: "n2", shape: "숫자", emoji: "8️⃣",
    name: "반포 인피니티 루프", location: "서울 서초구", dist: "2.4km",
    path: figure8(37.507, 126.992, 0.007, 0.004),
  },
];

export const POPULAR_IDS = ["h1", "s1", "n1", "c1"];

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function formatPace(km: number, sec: number): string {
  if (km < 0.01) return "--'--\"";
  const paceSecPerKm = sec / km;
  const m = Math.floor(paceSecPerKm / 60);
  const s = Math.round(paceSecPerKm % 60).toString().padStart(2, "0");
  return `${m}'${s}"`;
}
