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
    console.log(data)

  if (!Array.isArray(data)) {
    throw new Error("Некорректный ответ сервера");
  }

  if (data.length === 0) {
    return null;
  }

  const firstResult = data[0];

  if (
    typeof firstResult !== "object" ||
    firstResult === null ||
    Array.isArray(firstResult)
  ) {
    throw new Error("Некорректный объект места");
  }

  if (
    typeof firstResult.lat !== "string" ||
    typeof firstResult.lon !== "string" ||
    !firstResult.lat.trim() ||
    !firstResult.lon.trim()
  ) {
    throw new Error("Отсутствуют координаты");
  }

  const lat = Number(firstResult.lat);
  const lon = Number(firstResult.lon);

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error("некорректные  координаты");
  }

  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    throw new Error("Координаты выходят за допустимые границы");
  }

  if (
    typeof firstResult.display_name !== "string" ||
    !firstResult.display_name.trim()
  ) {
    throw new Error("Название города отсутствует");
  }
  const placeName = firstResult.display_name.split(",")[0].trim();
  return {
    coordinates: [lat, lon],
    placeName,
  };
}

function isValidCoordinates(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    return false;
  }

  const [lat, lon] = coordinates;

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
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
  "https://api.heigit.org/openrouteservice/v2/directions/driving-car/geojson",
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
  if (!Array.isArray(data?.features) || !data.features[0]) {
    throw new Error("Маршрут отсутствует в ответе сервера");
  }

  const route = data.features[0];
  const distance = route.properties?.summary?.distance;
  const duration = route.properties?.summary?.duration;
  const geometryCoordinates = route.geometry?.coordinates;

  const isGeometryValid =
    Array.isArray(geometryCoordinates) &&
    geometryCoordinates.length >= 2 &&
    geometryCoordinates.every((coords) => {
      return (
        Array.isArray(coords) &&
        coords.length === 2 &&
        isValidCoordinates([coords[1], coords[0]])
      );
    });

  if (
    route.geometry?.type !== "LineString" ||
    !isGeometryValid ||
    !Number.isFinite(distance) ||
    distance <= 0 ||
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    throw new Error("Некорректные данные маршрута");
  }

  return {
    geometry: route.geometry,
    distance,
    duration,
  };
}

