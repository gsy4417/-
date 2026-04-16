import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, Heart, Map, MapPin, Navigation } from "lucide-react-native";
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CourseMap } from "@/components/CourseMap";
import Colors from "@/constants/colors";
import { COURSE_DB_ALL } from "@/constants/courses";

const C = Colors.light;

export default function CourseDetailScreen() {
  const insets = useSafeAreaInsets();
  const { courseId } = useLocalSearchParams<{ courseId: string }>();

  const course = COURSE_DB_ALL.find((c) => c.id === (courseId ?? "").trim());

  if (!course) {
    return (
      <View style={styles.notFound}>
        <View style={styles.notFoundIconBox}>
          <Map size={32} color={C.tint} strokeWidth={2} />
        </View>
        <Text style={styles.notFoundTitle}>코스를 찾을 수 없어요</Text>
        <Text style={styles.notFoundSub}>courseId: {String(courseId)}</Text>
        <Pressable onPress={() => router.back()} style={styles.backBtnInline}>
          <Text style={styles.backBtnInlineText}>돌아가기</Text>
        </Pressable>
      </View>
    );
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.back();
    setTimeout(() => {
      router.navigate({
        pathname: "/(tabs)/record",
        params: {
          courseId: course.id,
          courseName: course.name,
          courseLocation: course.location,
          courseDist: course.dist,
        },
      });
    }, 300);
  };

  return (
    <View style={styles.container}>
      {/* Map — top 58% */}
      <View style={styles.mapArea}>
        <CourseMap path={course.path} />

        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          style={[styles.backButton, { top: topPad + 16 }]}
          hitSlop={12}
        >
          <ChevronLeft size={22} color={C.text} strokeWidth={2} />
        </Pressable>

        {/* Shape badge */}
        <View style={[styles.shapeBadge, { top: topPad + 16 }]}>
          <Text style={styles.shapeBadgeText}>
            {course.shapeEmoji} {course.shape} 코스
          </Text>
        </View>
      </View>

      {/* Info sheet — bottom */}
      <View style={[styles.sheet, { paddingBottom: bottomPad + 24 }]}>
        <View style={styles.handle} />

        <Text style={styles.courseName}>{course.name}</Text>

        {/* Info pills */}
        <View style={styles.pills}>
          <View style={styles.pill}>
            <Navigation size={13} color={C.tint} strokeWidth={2} />
            <Text style={styles.pillTextBlue}>{course.dist}</Text>
          </View>
          <View style={styles.pill}>
            <MapPin size={13} color="#94A3B8" strokeWidth={2} />
            <Text style={styles.pillTextGray}>{course.location}</Text>
          </View>
          <View style={styles.pill}>
            <Heart size={13} color="#94A3B8" strokeWidth={2} />
            <Text style={styles.pillTextGray}>{course.shape}</Text>
          </View>
        </View>

        <Text style={styles.desc}>
          이 코스를 따라 달리면 지도 위에 아름다운{" "}
          <Text style={styles.descHighlight}>{course.shape} 모양</Text>
          의 궤적이 그려집니다.
        </Text>

        <Pressable
          onPress={handleStart}
          style={({ pressed }) => [
            styles.startButton,
            pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
          ]}
        >
          <Navigation size={20} color="#fff" strokeWidth={2} />
          <Text style={styles.startText}>이 코스로 달리기 시작</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: "#F4F7FA",
    paddingHorizontal: 32,
  },
  notFoundIconBox: {
    width: 72,
    height: 72,
    backgroundColor: "#E0F2FE",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  notFoundTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "#111424",
  },
  notFoundSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "#94A3B8",
  },
  backBtnInline: {
    marginTop: 8,
    backgroundColor: Colors.light.tint,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 18,
    elevation: 5,
    shadowColor: Colors.light.tint,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  backBtnInlineText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "#fff",
  },
  mapArea: {
    height: "58%",
    backgroundColor: Colors.light.backgroundSecondary,
    overflow: "hidden",
  },
  backButton: {
    position: "absolute",
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.96)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  shapeBadge: {
    position: "absolute",
    right: 20,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  shapeBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: Colors.light.text,
  },
  sheet: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    marginTop: -28,
    paddingHorizontal: 28,
    paddingTop: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E2E8F0",
    alignSelf: "center",
    marginBottom: 20,
  },
  courseName: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: "#111424",
    letterSpacing: -1,
    marginBottom: 14,
  },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 18,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  pillTextBlue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: Colors.light.tint,
  },
  pillTextGray: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#64748B",
  },
  desc: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "#64748B",
    lineHeight: 22,
    marginBottom: 28,
  },
  descHighlight: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: Colors.light.tint,
  },
  startButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111424",
    borderRadius: 24,
    paddingVertical: 20,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  startText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: "#fff",
  },
});
