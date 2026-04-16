import React from "react";
import { StyleSheet } from "react-native";
import WebView from "react-native-webview";

import { LatLng } from "@/constants/courses";

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

type CourseMapProps = {
  path: LatLng[];
  compact?: boolean;
};

function getBounds(path: LatLng[]) {
  const lats = path.map((p) => p.latitude);
  const lngs = path.map((p) => p.longitude);
  return {
    minLat: Math.min(...lats),
    maxLat: Math.max(...lats),
    minLng: Math.min(...lngs),
    maxLng: Math.max(...lngs),
  };
}

function buildHtml(path: LatLng[], compact: boolean) {
  const pathJson = JSON.stringify(path.map((p) => ({ lat: p.latitude, lng: p.longitude })));
  const { minLat, maxLat, minLng, maxLng } = getBounds(path);
  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;
  const strokeWeight = compact ? 4 : 7;
  const markerScale = compact ? 6 : 10;

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="initial-scale=1,maximum-scale=1,user-scalable=no" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body, #map { width: 100%; height: 100%; }
</style>
</head>
<body>
<div id="map"></div>
<script>
  function initMap() {
    var map = new google.maps.Map(document.getElementById('map'), {
      center: { lat: ${centerLat}, lng: ${centerLng} },
      zoom: 13,
      disableDefaultUI: ${compact ? "true" : "false"},
      zoomControl: ${compact ? "false" : "true"},
      gestureHandling: '${compact ? "none" : "greedy"}',
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#f8fafc' }] },
        { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
        { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#e2e8f0' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#bae6fd' }] },
        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
        { featureType: 'transit', stylers: [{ visibility: 'off' }] }
      ]
    });

    var path = ${pathJson};
    var poly = new google.maps.Polyline({
      path: path,
      map: map,
      strokeColor: '#0ea5e9',
      strokeOpacity: 0.85,
      strokeWeight: ${strokeWeight}
    });

    var bounds = new google.maps.LatLngBounds();
    path.forEach(function(p) { bounds.extend(p); });
    map.fitBounds(bounds, { top: 16, right: 16, bottom: 16, left: 16 });

    if (path.length > 0) {
      new google.maps.Marker({
        position: path[0],
        map: map,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: ${markerScale},
          fillColor: '#0ea5e9',
          fillOpacity: 1,
          strokeColor: '#fff',
          strokeWeight: 2
        }
      });
    }
  }
</script>
<script async defer src="https://maps.googleapis.com/maps/api/js?key=${API_KEY}&callback=initMap"></script>
</body>
</html>`;
}

export function CourseMap({ path, compact = false }: CourseMapProps) {
  if (path.length === 0) return null;
  return (
    <WebView
      style={StyleSheet.absoluteFill}
      originWhitelist={["*"]}
      source={{ html: buildHtml(path, compact) }}
      scrollEnabled={!compact}
      javaScriptEnabled={true}
      domStorageEnabled={true}
    />
  );
}
