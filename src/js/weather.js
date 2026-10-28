export async function fetchWeather(fetchCoordinatesCallback, city) {
  if (!fetchCoordinatesCallback || !city) return null;

  const API_KEY = "20c363a59638c7723627a7b55afb3374";

  const searchedCity = await fetchCoordinatesCallback(city);

  if (!searchedCity || searchedCity.length < 2) {
    return null;
  }

  const [coords, cleanFullName] = searchedCity;
  const [lat, lon] = coords;

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();

    return data;
  } catch (error) {
    console.error(error);
    return null;
  }
}
