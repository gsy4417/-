import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type LatLng = { latitude: number; longitude: number };

export type RunRecord = {
  id: string;
  title: string;
  location: string;
  date: string;
  distance: string;
  duration: string;
  pace: string;
  courseName: string;
  courseId: number;
  trajectory?: LatLng[];
};

type RunsContextType = {
  runs: RunRecord[];
  totalRuns: number;
  totalDistance: number;
  avgPace: string;
  addRun: (run: RunRecord) => Promise<void>;
  deleteRun: (id: string) => Promise<void>;
  loading: boolean;
};

const RunsContext = createContext<RunsContextType | null>(null);

const STORAGE_KEY = "ieum_runs";

export function RunsProvider({ children }: { children: React.ReactNode }) {
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setRuns(JSON.parse(stored));
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  const saveRuns = async (updated: RunRecord[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const addRun = useCallback(async (run: RunRecord) => {
    setRuns((prev) => {
      const next = [run, ...prev];
      saveRuns(next);
      return next;
    });
  }, []);

  const deleteRun = useCallback(async (id: string) => {
    setRuns((prev) => {
      const next = prev.filter((r) => r.id !== id);
      saveRuns(next);
      return next;
    });
  }, []);

  const totalRuns = runs.length;
  const totalDistance = runs.reduce(
    (sum, r) => sum + parseFloat(r.distance),
    0
  );
  const avgPace =
    runs.length > 0
      ? (() => {
          const paces = runs
            .map((r) => {
              const parts = r.pace.split("'");
              if (parts.length < 2) return 0;
              const min = parseInt(parts[0]);
              const sec = parseInt(parts[1].replace('"', ""));
              return min * 60 + sec;
            })
            .filter((p) => p > 0);
          if (paces.length === 0) return "--'--\"";
          const avg = paces.reduce((a, b) => a + b, 0) / paces.length;
          const m = Math.floor(avg / 60);
          const s = Math.floor(avg % 60);
          return `${m}'${s.toString().padStart(2, "0")}"`;
        })()
      : `--'--"`;

  return (
    <RunsContext.Provider
      value={{
        runs,
        totalRuns,
        totalDistance,
        avgPace,
        addRun,
        deleteRun,
        loading,
      }}
    >
      {children}
    </RunsContext.Provider>
  );
}

export function useRuns() {
  const ctx = useContext(RunsContext);
  if (!ctx) throw new Error("useRuns must be inside RunsProvider");
  return ctx;
}
