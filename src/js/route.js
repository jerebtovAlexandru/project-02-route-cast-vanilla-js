import L from "leaflet";
import { map } from "./map.js";
import { fetchRoute, isValidCoordinates } from "./api.js";

const API_KEY =
  "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjZhNzhlNjAxYzBhNDRjNjg4OTA2YmM2NTE1ZGUzMWY5IiwiaCI6Im11cm11cjY0In0=";

const routeState = {
  startCoords: null,
  endCoords: null,
  intermediateCoords: [],
};

const routeLayers = L.layerGroup().addTo(map);

let requestId = 0;
let routeRevision = 0;
let isAddingIntermediatePoint = false;

export function hasRoutePoints() {
  return (
    isValidCoordinates(routeState.startCoords) &&
    isValidCoordinates(routeState.endCoords)
  );
}

function removeIntermediatePoint(point) {
  const index = routeState.intermediateCoords.indexOf(point);

  if (index !== -1) {
    routeState.intermediateCoords.splice(index, 1);
  }
}

export function resetRoute(onResetCallback) {
  requestId++;
  routeRevision++;

  routeState.startCoords = null;
  routeState.endCoords = null;
  routeState.intermediateCoords = [];

  routeLayers.clearLayers();

  onResetCallback?.();
}

export function setRoutePoints(start, end) {
  if (!isValidCoordinates(start) || !isValidCoordinates(end)) {
    throw new Error("Некорректные координаты маршрута");
  }

  requestId++;
  routeRevision++;

  routeState.startCoords = [...start];
  routeState.endCoords = [...end];
  routeState.intermediateCoords = [];

  routeLayers.clearLayers();
}

export async function renderRouteLogic(onRouteFoundCallback, onResetCallback) {
  if (!hasRoutePoints()) {
    resetRoute(onResetCallback);
    return false;
  }

  const startCoords = [...routeState.startCoords];
  const endCoords = [...routeState.endCoords];

  const intermediateCoords = routeState.intermediateCoords.map((coords) => [
    ...coords,
  ]);

  const currentRequestId = ++requestId;

  let route;

  try {
    route = await fetchRoute(
      startCoords,
      endCoords,
      API_KEY,
      intermediateCoords,
    );
  } catch (error) {
    if (currentRequestId !== requestId) {
      return false;
    }

    throw error;
  }

  if (currentRequestId !== requestId) {
    return false;
  }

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

  routeLayers.clearLayers();

  newRouteLayers.eachLayer((layer) => {
    routeLayers.addLayer(layer);
  });

  map.fitBounds(routeLine.getBounds(), {
    padding: [30, 30],
  });

  const distanceKm = (route.distance / 1000).toFixed(1);
  const hours = Math.floor(route.duration / 3600);
  const minutes = Math.floor((route.duration % 3600) / 60);

  try {
    onRouteFoundCallback?.(distanceKm, hours, minutes);
  } catch (error) {
    console.error("Ошибка обновления информации о маршруте:");
  }

  return true;
}

export async function addIntermediatePoint(
  point,
  onRouteFoundCallback,
  onResetCallback,
) {
  if (!hasRoutePoints()) {
    return false;
  }

  if (!isValidCoordinates(point)) {
    throw new Error("Некорректные координаты остановки");
  }

  if (isAddingIntermediatePoint) {
    return false;
  }

  isAddingIntermediatePoint = true;

  const currentRouteRevision = routeRevision;
  const pointToAdd = [...point];

  routeState.intermediateCoords.push(pointToAdd);

  try {
    const success = await renderRouteLogic(
      onRouteFoundCallback,
      onResetCallback,
    );

    if (currentRouteRevision !== routeRevision) {
      return false;
    }

    if (success !== true) {
      removeIntermediatePoint(pointToAdd);
      return false;
    }

    return true;
  } catch (error) {
    if (currentRouteRevision === routeRevision) {
      removeIntermediatePoint(pointToAdd);
    }

    throw  new Error ('Некорректное название точки');
  } finally {
    isAddingIntermediatePoint = false;
  }
}
