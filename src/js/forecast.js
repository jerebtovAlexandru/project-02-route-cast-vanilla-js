import { isValidCoordinates } from "./api.js";

export async function fetchForecast(fetchCoordinatesCallback, city) {
  const API_KEY = "7a3cab6021234f75b3c61751262709";
  const searchedCity = await fetchCoordinatesCallback(city);

  if (searchedCity === null) {
    throw new Error("Город не найден");
  }

  if (
    typeof searchedCity !== "object" ||
    Array.isArray(searchedCity) ||
    !isValidCoordinates(searchedCity.coordinates)
  ) {
    throw new Error("Некорректные данные найденного города");
  }

  const [lat, lon] = searchedCity.coordinates;
  const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${lat},${lon}&days=5&lang=ru&aqi=no&alerts=no`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Ошибка сервера ${response.status}`);
  }
  const data = await response.json();

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error("Некорректные данные запроса Сервера ");
  }

  const { forecast } = data;

  if (
    typeof forecast !== "object" ||
    forecast === null ||
    Array.isArray(forecast)
  ) {
    throw new Error("Некорректная структура прогноза");
  }

  if (!Array.isArray(forecast.forecastday)) {
    throw new Error("Некорректный массив прогноза");
  }

  const forecastDay = forecast.forecastday;

  if (forecastDay.length === 0) {
    throw new Error("Прогноз не содержит данных");
  }

  const isForecastValid = forecastDay.every((day) => {
    // Проверяем сам элемент массива
    if (typeof day !== "object" || day === null || Array.isArray(day)) {
      return false;
    }

    // Проверяем дату
    if (typeof day.date !== "string" || !day.date.trim()) {
      return false;
    }

    // Проверяем объект day.day
    if (
      typeof day.day !== "object" ||
      day.day === null ||
      Array.isArray(day.day)
    ) {
      return false;
    }

    // Проверяем числовые значения
    if (
      !Number.isFinite(day.day.maxtemp_c) ||
      !Number.isFinite(day.day.mintemp_c) ||
      !Number.isFinite(day.day.maxwind_kph)
    ) {
      return false;
    }

    // Проверяем объект condition
    if (
      typeof day.day.condition !== "object" ||
      day.day.condition === null ||
      Array.isArray(day.day.condition)
    ) {
      return false;
    }

    // Проверяем текст и иконку погоды
    if (
      typeof day.day.condition.text !== "string" ||
      !day.day.condition.text.trim() ||
      typeof day.day.condition.icon !== "string" ||
      !day.day.condition.icon.trim()
    ) {
      return false;
    }

    return true;
  });

  if (!isForecastValid) {
    throw new Error("Некорректные данные прогноза");
  }

  return data;
}

export function getOptions(data) {
  const forecastDay = data.forecast.forecastday;

  const result = forecastDay.map((day) => {
    return {
      dateName: day.date,
      tempMax: day.day.maxtemp_c,
      tempMin: day.day.mintemp_c,
      windMaxKmh: day.day.maxwind_kph,
      status: day.day.condition.text,
      icon: `https:${day.day.condition.icon}`,
    };
  });

  return result;
}

export function renderCard(data, parent) {
  if (!(parent instanceof HTMLElement)) {
    throw new Error("Некорректный контейнер для карточек");
  }

  if (!Array.isArray(data)) {
    throw new Error("Некорректные данные карточек");
  }

  const fragment = document.createDocumentFragment();
  data.forEach((day) => {
    const { dateName, tempMax, tempMin, windMaxKmh, status, icon } = day;

    const card = document.createElement("li");
    card.classList.add("section-weather__prediction-item");

    const dateText = document.createElement("p");
    dateText.classList.add("section-weather__prediction-text-style");

    const statusText = document.createElement("h4");
    statusText.classList.add("section-weather__prediction-text-style");

    const temperatureText = document.createElement("p");
    temperatureText.classList.add("section-weather__prediction-text-style");

    const windText = document.createElement("p");
    windText.classList.add("section-weather__prediction-text-style");

    const image = document.createElement("img");
    image.classList.add("section-weather__prediction-img");

    dateText.textContent = dateName;
    statusText.textContent = status;
    windText.textContent = `${windMaxKmh} km/h`;
    temperatureText.textContent = `MIN:${tempMin}°C MAX:${tempMax}°C`;

    image.src = icon;
    image.alt = status;
    image.width = 64;
    image.height = 64;

    card.append(image, dateText, statusText, temperatureText, windText);
    fragment.append(card);
  });
  parent.replaceChildren(fragment);
}
