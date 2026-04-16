const IS_EAS = process.env.EAS_BUILD === "true";

const googleMapsApiKey =
  process.env.GOOGLE_MAPS_API_KEY ||
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
  process.env.Google_API_Key ||
  "";

module.exports = {
  expo: {
    name: "이음",
    slug: "mobile",
    version: "1.0.8",
    entryPoint: "expo-router/entry",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "mobile",
    userInterfaceStyle: "light",
    newArchEnabled: true,
    splash: {
      image: "./assets/images/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    ios: {
      supportsTablet: false,
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "이음 앱이 달리기 경로를 기록하기 위해 현재 위치를 사용합니다.",
        NSLocationAlwaysUsageDescription:
          "이음 앱이 달리기 경로를 기록하기 위해 현재 위치를 사용합니다.",
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/images/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      config: {
        googleMaps: {
          apiKey: googleMapsApiKey,
        },
      },
      permissions: [
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_BACKGROUND_LOCATION",
        "android.permission.FOREGROUND_SERVICE",
        "android.permission.FOREGROUND_SERVICE_LOCATION",
      ],
      package: "com.skyun423.mobile",
      versionCode: 17,
    },
    web: {
      favicon: "./assets/images/favicon.png",
    },
    plugins: [
      [
        "expo-router",
        {
          origin: "https://replit.com/",
        },
      ],
      "expo-font",
      "expo-web-browser",
      [
        "expo-notifications",
        {
          icon: "./assets/images/adaptive-icon.png",
          color: "#0ea5e9",
          iosDisplayInForeground: false,
        },
      ],
      [
        "expo-location",
        {
          locationAlwaysAndWhenInUsePermission:
            "이음 앱이 달리기 중에도 경로를 기록하기 위해 항상 위치 접근이 필요합니다.",
          locationWhenInUsePermission:
            "이음 앱이 달리기 경로를 기록하기 위해 현재 위치를 사용합니다.",
          locationAlwaysPermission:
            "이음 앱이 화면이 꺼진 상태에서도 달리기 경로를 기록하기 위해 항상 위치 접근이 필요합니다.",
          isAndroidBackgroundLocationEnabled: true,
          isIosBackgroundLocationEnabled: true,
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      eas: {
        projectId: "7ed96d1c-be42-4f9b-8d1f-826cb6368e06",
      },
    },
  },
};
