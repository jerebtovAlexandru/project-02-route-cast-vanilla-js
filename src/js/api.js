export async function fetchCoordinates(addressString) {
  const encodedAddress = encodeURIComponent(addressString);

  const url = `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1&accept-language=ru`;

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "RouteApp/1.0 (contact: al.social72@gmail.com)",
      },
    });

    const data = await response.json();

    if (data && data.length > 0) {
      const firstResult = data[0];

      const lat = parseFloat(firstResult.lat);
      const lon = parseFloat(firstResult.lon);
      const fullName = data[0].display_name.split(",");
      const cleanFullName = fullName[0].trim();

      return [[lat, lon], cleanFullName];
    } else {
      console.warn("База данных такой адресс не смогла найти !");
      return null;
    }
  } catch (error) {
    console.error(" Произошла техническая ошибка при поиске:", error);
    return "error";
  }
}




export async function fetchRoute(
  startCoords,
  endCoords,
  apiKey,
  intermediateCoords = [],
) {
  const coordinates = [startCoords, ...intermediateCoords, endCoords].map(
    ([lat, lon]) => [lon, lat]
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
  const route = data.features[0];

  return {
    geometry: route.geometry,
    distance: route.properties.summary.distance,
    duration: route.properties.summary.duration,
  };
}