export async function fetchWeather(fetchCoordinatesCallback, city) {
  const API_KEY = "20c363a59638c7723627a7b55afb3374";

  const searchedCity = await fetchCoordinatesCallback(city);

  if (
    !searchedCity ||
    !Array.isArray(searchedCity.coordinates) ||
    searchedCity.coordinates.length !== 2
  ) {
    return null;
  }

  const [lat, lon] = searchedCity.coordinates;

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
  return null;
}

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status}`);
  }

  const data = await response.json();

  return data;
}
