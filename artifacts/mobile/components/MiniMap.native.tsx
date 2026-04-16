import React from "react";
import { StyleSheet } from "react-native";
import WebView from "react-native-webview";

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

type Props = {
  latitude: number;
  longitude: number;
};

function buildHtml(latitude: number, longitude: number) {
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
      center: { lat: ${latitude}, lng: ${longitude} },
      zoom: 14,
      disableDefaultUI: true,
      gestureHandling: 'none',
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
        { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#9ca3af' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#f8fafc' }] },
        { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#f1f5f9' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#e0f2fe' }] },
        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
        { featureType: 'transit', stylers: [{ visibility: 'off' }] }
      ]
    });
    new google.maps.Marker({
      position: { lat: ${latitude}, lng: ${longitude} },
      map: map,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#0ea5e9',
        fillOpacity: 1,
        strokeColor: '#fff',
        strokeWeight: 3
      }
    });
  }
</script>
<script async defer src="https://maps.googleapis.com/maps/api/js?key=${API_KEY}&callback=initMap"></script>
</body>
</html>`;
}

export function MiniMap({ latitude, longitude }: Props) {
  return (
    <WebView
      style={StyleSheet.absoluteFill}
      originWhitelist={["*"]}
      source={{ html: buildHtml(latitude, longitude) }}
      scrollEnabled={false}
      javaScriptEnabled={true}
      domStorageEnabled={true}
    />
  );
}
