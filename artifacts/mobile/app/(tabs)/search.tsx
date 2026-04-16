import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { ChevronDown, ChevronRight, Search, X } from "lucide-react-native";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { COURSE_DB_ALL } from "@/constants/courses";

const C = Colors.light;
const POPULAR_IDS = ["mc1", "mc2", "mc3", "mc4"];

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const topPad = isWeb ? 24 : insets.top + 12;

  const isSearching = query.trim().length > 0;
  const filtered = isSearching
    ? COURSE_DB_ALL.filter(
        (c) => c.name.includes(query) || c.location.includes(query)
      )
    : [];
  const popular = COURSE_DB_ALL.filter((c) => POPULAR_IDS.includes(c.id));
  const displayList = isSearching ? filtered : showAll ? COURSE_DB_ALL : popular;

  const handleCourse = (id: string) => {
    Haptics.selectionAsync();
    router.push({ pathname: "/course-detail", params: { courseId: id } });
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logoTitle}>이음</Text>
        <Text style={styles.logoSubtitle}>TRACING YOUR LIFE</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchBox}>
        <Search size={18} color="#94A3B8" strokeWidth={2} />
        <TextInput
          style={styles.input}
          placeholder="어떤 모양을 찾으시나요?"
          placeholderTextColor="#94A3B8"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")} hitSlop={10}>
            <X size={16} color="#94A3B8" strokeWidth={2} />
          </Pressable>
        )}
      </View>

      <Text style={styles.sectionTitle}>
        {isSearching ? `검색 결과 ${filtered.length}개` : "🔥 인기 코스"}
      </Text>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: (isWeb ? 80 : insets.bottom + 90) },
        ]}
      >
        {displayList.length === 0 && isSearching && (
          <View style={styles.emptyBox}>
            <Search size={32} color="#CBD5E1" strokeWidth={1.5} />
            <Text style={styles.emptyText}>검색 결과가 없어요</Text>
          </View>
        )}

        {displayList.map((course) => (
          <Pressable
            key={course.id}
            style={({ pressed }) => [
              styles.courseItem,
              pressed && { opacity: 0.75, transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => handleCourse(course.id)}
          >
            <View style={styles.courseRow}>
              <View style={styles.courseIconBox}>
                <Text style={styles.courseEmoji}>{course.shapeEmoji}</Text>
              </View>
              <View style={styles.courseTextBlock}>
                <Text style={styles.courseTitle} numberOfLines={1}>
                  {course.name}
                </Text>
                <Text style={styles.courseSub}>
                  {course.location} · {course.dist}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color="#CBD5E1" strokeWidth={2} />
          </Pressable>
        ))}

        {!isSearching && !showAll && (
          <Pressable
            style={styles.showMoreBtn}
            onPress={() => {
              Haptics.selectionAsync();
              setShowAll(true);
            }}
          >
            <Text style={styles.showMoreText}>전체 코스 더보기</Text>
            <ChevronDown size={14} color="#94A3B8" strokeWidth={2} />
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 18,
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
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 18,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  input: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "#111424",
    padding: 0,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: C.tint,
    marginBottom: 10,
    marginLeft: 2,
  },
  list: {
    gap: 10,
  },
  courseItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 5,
  },
  courseRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  courseIconBox: {
    width: 48,
    height: 48,
    backgroundColor: "#F0F9FF",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  courseEmoji: {
    fontSize: 22,
  },
  courseTextBlock: {
    flex: 1,
  },
  courseTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "#111424",
    marginBottom: 3,
  },
  courseSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#94A3B8",
  },
  showMoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    gap: 6,
  },
  showMoreText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "#94A3B8",
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "#CBD5E1",
  },
});
