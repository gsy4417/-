import React from "react";
import { StyleSheet } from "react-native";
import WebView from "react-native-webview";

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

const DEFAULT_LAT = 37.5415;
const DEFAULT_LNG = 127.0776;

function buildHtml() {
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
  var map, marker;
  function initMap() {
    map = new google.maps.Map(document.getElementById('map'), {
      center: { lat: ${DEFAULT_LAT}, lng: ${DEFAULT_LNG} },
      zoom: 15,
      disableDefaultUI: true,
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
    marker = new google.maps.Marker({
      position: { lat: ${DEFAULT_LAT}, lng: ${DEFAULT_LNG} },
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
  window.setPosition = function(lat, lng) {
    if (!map) return;
    map.setCenter({ lat: lat, lng: lng });
    marker.setPosition({ lat: lat, lng: lng });
  };
</script>
<script async defer src="https://maps.googleapis.com/maps/api/js?key=${API_KEY}&callback=initMap"></script>
</body>
</html>`;
}

export function RunMap() {
  return (
    <WebView
      style={StyleSheet.absoluteFill}
      originWhitelist={["*"]}
      source={{ html: buildHtml() }}
      scrollEnabled={false}
      javaScriptEnabled={true}
      domStorageEnabled={true}
    />
  );
}
