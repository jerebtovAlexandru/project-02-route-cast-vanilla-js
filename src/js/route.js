import L from "leaflet";
import { map } from "./map.js";
import { fetchRoute } from "./api.js";

const API_KEY =
  "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjZhNzhlNjAxYzBhNDRjNjg4OTA2YmM2NTE1ZGUzMWY5IiwiaCI6Im11cm11cjY0In0=";

const routeState = {
  startCoords: null,
  endCoords: null,
  intermediateCoords: [],
};

export function hasRoutePoints() {
  return routeState.startCoords !== null && routeState.endCoords !== null;
}

const routeLayers = L.layerGroup().addTo(map);

let requestId = 0;

function removeIntermediatePoint(point) {
  const index = routeState.intermediateCoords.indexOf(point);

  if (index !== -1) {
    routeState.intermediateCoords.splice(index, 1);
  }
}

export function resetRoute(onResetCallback) {
  requestId++;

  routeState.startCoords = null;
  routeState.endCoords = null;
  routeState.intermediateCoords = [];

  routeLayers.clearLayers();

  onResetCallback?.();
}

export function setRoutePoints(start, end) {
  requestId++;

  routeState.startCoords = start;
  routeState.endCoords = end;
  routeState.intermediateCoords = [];
}

export async function renderRouteLogic(onRouteFoundCallback, onResetCallback) {
  const { startCoords, endCoords } = routeState;
  const intermediateCoords = [...routeState.intermediateCoords];

  if (startCoords === null || endCoords === null) {
    resetRoute(onResetCallback);
    return;
  }

  const currentRequestId = ++requestId;

  let route;

  try {
    route = await fetchRoute(
      startCoords,
      endCoords,
      API_KEY,
      intermediateCoords,
    );

    if (currentRequestId !== requestId) return;

    const newRouteLayers = L.layerGroup();

    L.geoJSON(route.geometry, {
      style: {
        color: "black",
        opacity: 0.15,
        weight: 10,
      },
    }).addTo(newRouteLayers);

    const routeLine = L.geoJSON(route.geometry, {
      style: {
        color: "#FF0000",
        opacity: 0.8,
        weight: 5,
      },
    }).addTo(newRouteLayers);

    L.marker(startCoords).bindPopup("Начало маршрута").addTo(newRouteLayers);

    L.marker(endCoords).bindPopup("Конец маршрута").addTo(newRouteLayers);

    intermediateCoords.forEach((coords, index) => {
      L.marker(coords)
        .bindPopup(`Остановка ${index + 1}`)
        .addTo(newRouteLayers);
    });

    map.fitBounds(routeLine.getBounds(), {
      padding: [30, 30],
    });

    routeLayers.clearLayers();

    newRouteLayers.eachLayer((layer) => {
      routeLayers.addLayer(layer);
    });
  } catch (error) {
    if (currentRequestId !== requestId) return;

    throw error;
  }

  const distanceKm = (route.distance / 1000).toFixed(1);
  const hours = Math.floor(route.duration / 3600);
  const minutes = Math.floor((route.duration % 3600) / 60);

  try {
    onRouteFoundCallback?.(distanceKm, hours, minutes);
  } catch (error) {
    console.error("Ошибка обновления информации о маршруте:", error);
  }

  return true;
}

export async function addIntermediatePoint(
  point,
  onRouteFoundCallback,
  onResetCallback,
) {
  if (routeState.startCoords === null || routeState.endCoords === null) {
    return false;
  }

  routeState.intermediateCoords.push(point);

  try {
    const success = await renderRouteLogic(
      onRouteFoundCallback,
      onResetCallback,
    );

    if (success !== true) {
      removeIntermediatePoint(point);
      return false;
    }

    return true;
  } catch (error) {
    removeIntermediatePoint(point);
    throw error;
  }
}
