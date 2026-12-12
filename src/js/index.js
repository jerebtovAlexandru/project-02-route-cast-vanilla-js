//_______________________________________________________________________________________________________________

import "../styles/main.scss";

import "./map.js";

import { fetchCoordinates } from "./api.js";

import { fetchWeather } from "./weather.js";

import { fetchForecast, renderCard, getOptions } from "./forecast.js";

import {
  renderRouteLogic,
  setRoutePoints,
  resetRoute,
  addIntermediatePoint,
  hasRoutePoints,
} from "./route.js";

import {
  summaryRoute,
  weatherComparison,
  getSmartDressingList,
} from "./tripSummary.js";

import {
  showError,
  showLoading,
  showSuccess,
  closeNotification,
} from "./notification.js";
//_______________________________________________________________________________________________________________
const menuButton = document.querySelector(".page-header__nav-button");
const navigation = document.querySelector(".page-header__nav");

const beginRouteRef = document.getElementById("begin");
const endRouteRef = document.getElementById("end");
const startMapButtonRef = document.getElementById("startBtn");
const distanceRouteRefs = document.querySelectorAll(".distanceRoute");
const distanceTimeRouteRefs = document.querySelectorAll(".distanсeTimeRoute");
const intermediateAddressRef = document.getElementById("intermediateAddress");
const addIntermediateBtnRef = document.getElementById("addIntermediateBtn");

const searchInputRef = document.getElementById("searchInput");
const weatherSearchButtonRef = document.getElementById("weatherSearchButton");
const weatherTempRef = document.getElementById("weatherTemp");
const sensationsTempRef = document.getElementById("sensationsTemp");
const sensationsWindRef = document.getElementById("sensationsWind");
const sensationsHumidityRef = document.getElementById("sensationsHumidity");
const forecastWeatherDaysContainerRef = document.getElementById(
  "forecastWeatherDaysContainer",
);

const tripSummaryRouteListRef = document.getElementById("tripSummaryRouteList");
const tripSummaryWeatherListRef = document.getElementById(
  "tripSummaryWeatherList",
);
const dressingListRef = document.getElementById("dressingList");
const differenceSpanRef = document.getElementById("differenceSpan");

const footerButton = document.querySelector(".page-footer__project-button")
const footerList = document.querySelector(".page-footer__list");

let nameOftripSummaryRouteList = [];
//_______________________________________________________________________________________________________________

menuButton.addEventListener('click', () => {
  navigation.classList.toggle('is-open')
})

navigation.addEventListener('click', (evt) => {
  if (evt.target.classList.contains('page-header__menu-link') || evt.target.classList.contains('page-header__nav-start')) {
    navigation.classList.toggle("is-open");
  }
})

footerButton.addEventListener('click', () => {
  footerList.classList.toggle('is-open')
})



//_______________________________________________________________________________________________________________

endRouteRef.addEventListener("input", handleRouteInput);

beginRouteRef.addEventListener("input", handleRouteInput);

searchInputRef.addEventListener("input", () => {
  forecastWeatherDaysContainerRef.innerHTML = "";
  resetWeatherUi();
  return;
});
//_______________________________________________________________________________________________________________

function handleRouteInput() {
  resetRoute(resetRouteUi);
  cleanSectionTripSummary();
  nameOftripSummaryRouteList = [];
}

function resetWeatherUi() {
  weatherTempRef.textContent = "0 °C";
  sensationsTempRef.textContent = "0 °C";
  sensationsWindRef.textContent = "0 km/h";
  sensationsHumidityRef.textContent = "0 %";
}

function resetRouteUi() {
  distanceRouteRefs.forEach((el) => {
    el.textContent = "0 km";
  });
  distanceTimeRouteRefs.forEach((el) => {
    el.textContent = "0 h";
  });
}

function updateRouteUi(distanceKm, hours, minutes) {
  distanceRouteRefs.forEach((el) => {
    el.textContent = `${distanceKm} Km`;
  });
  distanceTimeRouteRefs.forEach((el) => {
    el.textContent = `${hours} h ${minutes} min`;
  });
}

function clearRouteInputs() {
  beginRouteRef.value = "";
  endRouteRef.value = "";
}

function clearWeatherInput() {
  searchInputRef.value = "";
}

function cleanSectionTripSummary() {
  tripSummaryRouteListRef.replaceChildren();
  tripSummaryWeatherListRef.replaceChildren();
  dressingListRef.replaceChildren();
  dressingListRef
    .closest(".section-trip-summary__dressing-card")
    ?.classList.add("section-trip-summary__dressing-card--hidden");
  differenceSpanRef.textContent = "0 °C";
}

//_______________________________________________________________________________________________________________

startMapButtonRef.addEventListener("click", async () => {
  const beginText = beginRouteRef.value.trim();
  const endText = endRouteRef.value.trim();
  let fetchedCoordinatesBegin;
  let fetchedCoordinatesEnd;
  try {
    showLoading("Построение маршрута", "Ищем города и строим маршрут...");

    fetchedCoordinatesBegin = await fetchCoordinates(beginText);
    fetchedCoordinatesEnd = await fetchCoordinates(endText);

    if (fetchedCoordinatesBegin === null) {
      throw new Error("Начальный город не найден");
    }

    if (fetchedCoordinatesEnd === null) {
      throw new Error("Конечный город не найден");
    }

    const fetchedCoordsBegin = fetchedCoordinatesBegin.coordinates;
    const fetchedCoordsEnd = fetchedCoordinatesEnd.coordinates;

    setRoutePoints(fetchedCoordsBegin, fetchedCoordsEnd);

    const routeSuccess = await renderRouteLogic(updateRouteUi, resetRouteUi);

    if (!routeSuccess) {
      closeNotification();
      return;
    }

    nameOftripSummaryRouteList = [
      fetchedCoordinatesBegin.placeName,
      fetchedCoordinatesEnd.placeName,
    ];

    summaryRoute(tripSummaryRouteListRef, nameOftripSummaryRouteList);
  } catch (error) {
    console.error("Ошибка построения маршрута:", error);
    showError(error);
    return;
  }

  try {
    const getBeginCoordinates = async () => fetchedCoordinatesBegin;
    const getEndCoordinates = async () => fetchedCoordinatesEnd;

    const weatherDataBegin = await fetchWeather(
      getBeginCoordinates,
      fetchedCoordinatesBegin.placeName,
    );

    const weatherDataEnd = await fetchWeather(
      getEndCoordinates,
      fetchedCoordinatesEnd.placeName,
    );

    const tempDifference = weatherComparison(
      weatherDataBegin,
      weatherDataEnd,
      tripSummaryWeatherListRef,
      fetchedCoordinatesBegin.placeName,
      fetchedCoordinatesEnd.placeName,
    );

    differenceSpanRef.textContent = `${tempDifference}°`;

    getSmartDressingList(weatherDataBegin, weatherDataEnd, dressingListRef);

    showSuccess("Маршрут построен", "Маршрут и погодная информация готовы");
  } catch (error) {
    console.error("Ошибка получения погоды:", error);
    showError(error, "Маршрут построен, но возникла ошибка погоды");
  }
});

addIntermediateBtnRef.addEventListener("click", async () => {
  const address = intermediateAddressRef.value.trim();

  if (!address || !hasRoutePoints()) {
    return;
  }

  try {
    showLoading("Добавление точки", "Обновляем маршрут...");
    const result = await fetchCoordinates(address);

    if (result === null) {
      throw new Error("Некорректное название точки ");
    }

    const { coordinates, placeName } = result;
    const success = await addIntermediatePoint(
      coordinates,
      updateRouteUi,
      resetRouteUi,
    );

    if (!success) {
      closeNotification();
      return;
    }
    nameOftripSummaryRouteList.splice(-1, 0, placeName);
    summaryRoute(tripSummaryRouteListRef, nameOftripSummaryRouteList);

    intermediateAddressRef.value = "";

    showSuccess("Точка добавлена", "Маршрут успешно обновлён");
  } catch (error) {
    console.error("Ошибка при добавлении промежуточной точки:", error);
    showError(error);
  }
});

//_______________________________________________________________________________________________________________

weatherSearchButtonRef.addEventListener("click", async () => {
  try {
    showLoading("Поиск погоды", "Получаем прогноз...");
    const city = searchInputRef.value.trim();

    const searchedCity = await fetchCoordinates(city);

    if (searchedCity === null) {
      resetWeatherUi();
      forecastWeatherDaysContainerRef.replaceChildren();
      throw new Error("Город не найден");
    }

    const getSearchedCity = () => searchedCity;

    const weatherData = await fetchWeather(getSearchedCity, city);
    const data = await fetchForecast(getSearchedCity, city);

    const response = getOptions(data);
    const {
      main: { temp, feels_like: feelsLike, humidity },
      wind: { speed: windSpeed },
    } = weatherData;

    sensationsTempRef.textContent = `${feelsLike} °C`;
    sensationsWindRef.textContent = `${(windSpeed * 3.6).toFixed(1)} km/h`;
    sensationsHumidityRef.textContent = `${humidity} %`;
    weatherTempRef.textContent = `${temp} °C`;

    renderCard(response, forecastWeatherDaysContainerRef);

    showSuccess("Погода загружена", "Данные успешно обновлены");
  } catch (error) {
    console.error("Ошибка при получении погоды:", error);
    showError(error, "Не удалось получить погоду");
  }
});
