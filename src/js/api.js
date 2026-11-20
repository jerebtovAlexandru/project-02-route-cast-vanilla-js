export async function fetchCoordinates(addressString) {
  if (typeof addressString !== "string" || !addressString.trim()) {
    
    throw new Error("Введите название города");
  }

  const encodedAddress = encodeURIComponent(addressString.trim());

  const url = `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1&accept-language=ru`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": "RouteApp/1.0 (contact: al.social72@gmail.com)",
    },
  });

  if (!response.ok) {
    throw new Error(`Ошибка сервера ${response.status}`);
  }

  const data = await response.json();

  if (!Array.isArray(data) || data.length === 0) {
    return null;
  }

  const firstResult = data[0];

  const lat = Number(firstResult.lat);
  const lon = Number(firstResult.lon);

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error("некорректные  координаты");
  }

  if (
    typeof firstResult.display_name !== "string" ||
    !firstResult.display_name.trim()
  ) {
    throw new Error("Название города отсутствует");
  }
  const cityName = firstResult.display_name.split(",")[0].trim();
  return {
    coordinates: [lat, lon],
    cityName,
  };
}

function isValidCoordinates(coords) {
  if (!Array.isArray(coords) || coords.length !== 2) {
    return false;
  }

  const [lat, lon] = coords;

  return Number.isFinite(lat) && Number.isFinite(lon);
}

export async function fetchRoute(
  startCoords,
  endCoords,
  apiKey,
  intermediateCoords = [],
) {
  if (!isValidCoordinates(startCoords) || !isValidCoordinates(endCoords)) {
    throw new Error("Некорректные начальные или конечные координаты");
  }

  if (
    !Array.isArray(intermediateCoords) ||
    !intermediateCoords.every(isValidCoordinates)
  ) {
    throw new Error("Некорректные промежуточные координаты");
  }

  if (typeof apiKey !== "string" || !apiKey.trim()) {
    throw new Error("Отсутствует API-ключ");
  }

  const coordinates = [startCoords, ...intermediateCoords, endCoords].map(
    ([lat, lon]) => [lon, lat],
  );

  const response = await fetch(
    "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
    {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        coordinates,
        preference: "fastest",
      }),
    },
  );

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Ошибка маршрута ${response.status}: ${details}`);
  }

  const data = await response.json();
  const route = data?.features?.[0];

  if (!route) {
    throw new Error("Маршрут отсутствует в ответе сервера");
  }
  if (
    route.geometry?.type !== "LineString" ||
    !Array.isArray(route.geometry.coordinates) ||
    route.geometry.coordinates.length < 2 ||
    !Number.isFinite(route.properties?.summary?.distance) ||
    !Number.isFinite(route.properties?.summary?.duration)
  ) {
    throw new Error("Некорректные данные маршрута");
  }
  return {
    geometry: route.geometry,
    distance: route.properties.summary.distance,
    duration: route.properties.summary.duration,
  };
}
