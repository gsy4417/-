import React, { useCallback, useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import WebView from "react-native-webview";

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

type LatLng = { latitude: number; longitude: number };

type RunningMapProps = {
  position: LatLng;
  path: LatLng[];
  zoom?: number;
  coursePath?: LatLng[];
};

function buildHtml(
  position: LatLng,
  path: LatLng[],
  zoom: number,
  coursePath?: LatLng[]
) {
  const pathJson = JSON.stringify(path.map((p) => ({ lat: p.latitude, lng: p.longitude })));
  const courseJson = JSON.stringify(
    (coursePath ?? []).map((p) => ({ lat: p.latitude, lng: p.longitude }))
  );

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
  var map, pathPoly, coursePoly, startMarker, currentMarker;

  function initMap() {
    map = new google.maps.Map(document.getElementById('map'), {
      center: { lat: ${position.latitude}, lng: ${position.longitude} },
      zoom: ${zoom},
      disableDefaultUI: true,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#f8fafc' }] },
        { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
        { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#e2e8f0' }] },
        { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#f1f5f9' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#bae6fd' }] },
        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
        { featureType: 'transit', stylers: [{ visibility: 'off' }] }
      ]
    });

    var course = ${courseJson};
    if (course.length > 1) {
      coursePoly = new google.maps.Polyline({
        path: course,
        map: map,
        strokeColor: 'rgba(14,165,233,0.5)',
        strokeOpacity: 1,
        strokeWeight: 5,
        icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 4 }, offset: '0', repeat: '20px' }]
      });
    }

    var path = ${pathJson};
    if (path.length > 1) {
      pathPoly = new google.maps.Polyline({
        path: path,
        map: map,
        strokeColor: '#0ea5e9',
        strokeOpacity: 1,
        strokeWeight: 5
      });
    }

    if (path.length > 0) {
      startMarker = new google.maps.Marker({
        position: path[0],
        map: map,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#22c55e',
          fillOpacity: 1,
          strokeColor: '#fff',
          strokeWeight: 2
        }
      });
    }

    currentMarker = new google.maps.Marker({
      position: { lat: ${position.latitude}, lng: ${position.longitude} },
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

  window.updateMap = function(lat, lng, newPath, newCourse) {
    if (!map) return;
    map.setCenter({ lat: lat, lng: lng });
    currentMarker.setPosition({ lat: lat, lng: lng });
    if (newPath && newPath.length > 1) {
      if (pathPoly) pathPoly.setPath(newPath);
      else pathPoly = new google.maps.Polyline({ path: newPath, map: map, strokeColor: '#0ea5e9', strokeOpacity: 1, strokeWeight: 5 });
    }
  };
</script>
<script async defer src="https://maps.googleapis.com/maps/api/js?key=${API_KEY}&callback=initMap"></script>
</body>
</html>`;
}

export function RunningMap({ position, path, zoom = 18, coursePath }: RunningMapProps) {
  const webViewRef = useRef<WebView>(null);
  const initialHtml = useRef(buildHtml(position, path, zoom, coursePath));

  const updateMap = useCallback(() => {
    if (!webViewRef.current) return;
    const pathJson = JSON.stringify(path.map((p) => ({ lat: p.latitude, lng: p.longitude })));
    const courseJson = JSON.stringify(
      (coursePath ?? []).map((p) => ({ lat: p.latitude, lng: p.longitude }))
    );
    const js = `
      if (typeof updateMap === 'function') {
        updateMap(${position.latitude}, ${position.longitude}, ${pathJson}, ${courseJson});
      }
      true;
    `;
    webViewRef.current.injectJavaScript(js);
  }, [position, path, coursePath]);

  useEffect(() => {
    updateMap();
  }, [updateMap]);

  return (
    <WebView
      ref={webViewRef}
      style={StyleSheet.absoluteFill}
      originWhitelist={["*"]}
      source={{ html: initialHtml.current }}
      scrollEnabled={false}
      javaScriptEnabled={true}
      domStorageEnabled={true}
      onLoad={updateMap}
    />
  );
}
