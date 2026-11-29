import { isValidCoordinates } from "./api.js";
  const API_KEY = "20c363a59638c7723627a7b55afb3374";

export async function fetchWeather(fetchCoordinatesCallback, city) {
  if (
    typeof fetchCoordinatesCallback !== "function" ||
    typeof city !== "string" ||
    !city.trim()
  ) {
    throw new Error("Некорректные входные данные");
  }

  const searchedCity = await fetchCoordinatesCallback(city.trim());

  if (searchedCity === null) {
    return null;
  }

  if (
    typeof searchedCity !== "object" ||
    Array.isArray(searchedCity) ||
    !isValidCoordinates(searchedCity.coordinates)
  ) {
    throw new Error("Некорректные данные найденного города");
  }

  const [lat, lon] = searchedCity.coordinates;

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status}`);
  }

  const data = await response.json();

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error("Некорректный ответ сервера");
  }

  if (
    !Array.isArray(data.weather) ||
    !data.weather[0] ||
    typeof data.weather[0] !== "object" ||
    typeof data.weather[0].description !== "string" ||
    typeof data.weather[0].icon !== "string"
  ) {
    throw new Error("Некорректные данные погоды");
  }

  if (
    typeof data.main !== "object" ||
    data.main === null ||
    !Number.isFinite(data.main.temp) ||
    !Number.isFinite(data.main.feels_like) ||
    !Number.isFinite(data.main.humidity) ||
    data.main.humidity < 0 ||
    data.main.humidity > 100
  ) {
    throw new Error("Некорректные температурные данные");
  }

  if (
    typeof data.wind !== "object" ||
    data.wind === null ||
    !Number.isFinite(data.wind.speed) ||
    data.wind.speed < 0
  ) {
    throw new Error("Некорректные данные ветра");
  }

  return data;
}
