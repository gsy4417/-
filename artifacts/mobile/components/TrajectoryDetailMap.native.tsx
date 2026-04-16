import React, { forwardRef, useImperativeHandle } from "react";
import { StyleSheet } from "react-native";
import WebView from "react-native-webview";

import { LatLng } from "@/context/RunsContext";

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export interface TrajectoryDetailMapHandle {
  takeSnapshot: () => Promise<string | null>;
}

type Props = {
  trajectory?: LatLng[];
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
};

function deltaToZoom(delta: number): number {
  if (delta <= 0) return 17;
  return Math.min(18, Math.max(10, Math.round(Math.log2(360 / delta)) - 1));
}

function buildHtml(trajectory: LatLng[] | undefined, region: Props["region"]) {
  const pathJson = JSON.stringify(
    (trajectory ?? []).map((p) => ({ lat: p.latitude, lng: p.longitude }))
  );
  const zoom = deltaToZoom(Math.max(region.latitudeDelta, region.longitudeDelta));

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
      center: { lat: ${region.latitude}, lng: ${region.longitude} },
      zoom: ${zoom},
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

    var path = ${pathJson};
    if (path.length > 1) {
      var poly = new google.maps.Polyline({
        path: path,
        map: map,
        strokeColor: '#0ea5e9',
        strokeOpacity: 1,
        strokeWeight: 5
      });
      var bounds = new google.maps.LatLngBounds();
      path.forEach(function(p) { bounds.extend(p); });
      map.fitBounds(bounds, { top: 16, right: 16, bottom: 16, left: 16 });
    }
  }
</script>
<script async defer src="https://maps.googleapis.com/maps/api/js?key=${API_KEY}&callback=initMap"></script>
</body>
</html>`;
}

export const TrajectoryDetailMap = forwardRef<TrajectoryDetailMapHandle, Props>(
  ({ trajectory, region }, ref) => {
    useImperativeHandle(ref, () => ({
      takeSnapshot: async () => null,
    }));

    return (
      <WebView
        style={StyleSheet.absoluteFillObject}
        originWhitelist={["*"]}
        source={{ html: buildHtml(trajectory, region) }}
        scrollEnabled={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    );
  }
);
