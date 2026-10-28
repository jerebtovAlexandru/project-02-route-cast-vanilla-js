import L from "leaflet";
import { map } from "./map.js";
import { fetchRoute } from "./api.js";

const API_KEY =
  "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjZhNzhlNjAxYzBhNDRjNjg4OTA2YmM2NTE1ZGUzMWY5IiwiaCI6Im11cm11cjY0In0=";

export const routeState = {
  startCoords: null,
  endCoords: null,
  intermediateCoords: [],
};

const routeLayers = L.layerGroup().addTo(map);

let requestId = 0;

export function resetRoute(onResetCallback) {
  requestId++;

  routeState.startCoords = null;
  routeState.endCoords = null;
  routeState.intermediateCoords = [];

  routeLayers.clearLayers();

  if (onResetCallback) {
    onResetCallback();
  }
}

export async function renderRouteLogic(onRouteFoundCallback, onResetCallback) {
  const { startCoords, endCoords } = routeState;
  const intermediateCoords = [...routeState.intermediateCoords];

  if (startCoords === null || endCoords === null) {
    resetRoute(onResetCallback);
    return;
  }

  const currentRequestId = ++requestId;

  try {
    const route = await fetchRoute(
      startCoords,
      endCoords,
      API_KEY,
      intermediateCoords,
    );

    if (currentRequestId !== requestId) return;

    routeLayers.clearLayers();

    L.geoJSON(route.geometry, {
      style: {
        color: "black",
        opacity: 0.15,
        weight: 10,
      },
    }).addTo(routeLayers);

    const routeLine = L.geoJSON(route.geometry, {
      style: {
        color: "#FF0000",
        opacity: 0.8,
        weight: 5,
      },
    }).addTo(routeLayers);

    L.marker(startCoords).bindPopup("Начало маршрута").addTo(routeLayers);

    L.marker(endCoords).bindPopup("Конец маршрута").addTo(routeLayers);

    intermediateCoords.forEach((coords, index) => {
      L.marker(coords)
        .bindPopup(`Остановка ${index + 1}`)
        .addTo(routeLayers);
    });

    map.fitBounds(routeLine.getBounds(), {
      padding: [30, 30],
    });

    const distanceKm = (route.distance / 1000).toFixed(1);
    const hours = Math.floor(route.duration / 3600);
    const minutes = Math.floor((route.duration % 3600) / 60);

    if (onRouteFoundCallback) {
      onRouteFoundCallback(distanceKm, hours, minutes);
    }
    return true;
  } catch (error) {
    if (currentRequestId !== requestId) return;

    routeLayers.clearLayers();


    console.error("Не удалось построить маршрут:", error);
    return false;
  }
}



export async function addIntermediatePoint(
  point,
  onRouteFoundCallback,
  onResetCallback,
) {
  if (!routeState.startCoords || !routeState.endCoords) {
    return false;
  }


  routeState.intermediateCoords.push(point);

  const success = await renderRouteLogic(onRouteFoundCallback, onResetCallback);

  if (success !== true) {
    const index = routeState.intermediateCoords.indexOf(point);

    if (index !== -1) {
      routeState.intermediateCoords.splice(index, 1);
    }

    return false;
  }

  return true;
}