//_______________________________________________________________________________________________________________

import "../styles/main.scss";

import { fetchCoordinates } from "./api.js";

import {
  renderRouteLogic,
  setRoutePoints,
  resetRoute,
  addIntermediatePoint,
  hasRoutePoints,
} from "./route.js";

import "./map.js";

import { fetchWeather } from "./weather.js";

import { fetchForecast, renderCard, getOptions } from "./forecast.js";

import {
  summaryRoute,
  weatherComparison,
  getSmartDressingList,
} from "./tripSummary.js";

import { openModal } from "./notification.js";

//_______________________________________________________________________________________________________________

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

const modalMessageRef = document.getElementById("modalMessage");
const modalContainerRef = document.getElementById("modalContainer");
const modalWindowRef = document.getElementById("modalWindow");
const modalTitleRef = document.getElementById("modalTitle");
const modalTimeMessageRef = document.getElementById("modalTimeMessage");

let nameOftripSummaryRouteList = [];

//_______________________________________________________________________________________________________________

endRouteRef.addEventListener("input", () => {
  handleRouteInput();

  return;
});

beginRouteRef.addEventListener("input", () => {
  handleRouteInput();
  return;
});

searchInputRef.addEventListener("input", () => {
  forecastWeatherDaysContainerRef.innerHTML = "";
  resetWeatherUi();
  return;
});
//_______________________________________________________________________________________________________________

function handleRouteInput() {
  resetRoute(resetRouteUi);
  cleanSectionTripSummery();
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

function cleanStringFields(CASE) {
  if (CASE === "section-route") {
    beginRouteRef.value = "";
    endRouteRef.value = "";
  } else if (CASE === "section-weather") {
    searchInputRef.value = "";
  }
}

function cleanSectionTripSummery() {
  tripSummaryRouteListRef.innerHTML = "";
  tripSummaryWeatherListRef.innerHTML = "";
  dressingListRef.innerHTML = "";
  dressingListRef
    .closest(".section-trip-summary__dressing-card")
    ?.classList.add("section-trip-summary__dressing-card--hidden");
  differenceSpanRef.innerHTML = "0 °C";
}

//_______________________________________________________________________________________________________________

startMapButtonRef.addEventListener("click", async () => {
  const beginText = beginRouteRef.value.trim();
  const endText = endRouteRef.value.trim();

  try {
    const fetchedCoordinatesBegin = await fetchCoordinates(beginText);
    const fetchedCoordinatesEnd = await fetchCoordinates(endText);

    if (!fetchedCoordinatesBegin || !fetchedCoordinatesEnd) {
      cleanStringFields("section-route");
      return;
    }

    if (nameOftripSummaryRouteList.length <= 0) {
      nameOftripSummaryRouteList.push(fetchedCoordinatesBegin.placeName);
      nameOftripSummaryRouteList.push(fetchedCoordinatesEnd.placeName);
    }

    const fetchedCoordsBegin = fetchedCoordinatesBegin.coordinates;
    const fetchedCoordsEnd = fetchedCoordinatesEnd.coordinates;

    if (fetchedCoordsEnd && fetchedCoordsBegin) {
      await setRoutePoints(fetchedCoordsBegin, fetchedCoordsEnd);

      await renderRouteLogic(updateRouteUi, resetRouteUi);
      summaryRoute(tripSummaryRouteListRef, nameOftripSummaryRouteList);
    }

    const weatherDataBegin = await fetchWeather(
      fetchCoordinates,
      fetchedCoordinatesBegin.placeName,
    );
    const weatherDataEnd = await fetchWeather(
      fetchCoordinates,
      fetchedCoordinatesEnd.placeName,
    );
    const tempDifference = await weatherComparison(
      weatherDataBegin,
      weatherDataEnd,
      tripSummaryWeatherListRef,
      fetchedCoordinatesBegin.placeName,
      fetchedCoordinatesEnd.placeName,
    );

    console.log(tempDifference)
    differenceSpanRef.textContent = `${tempDifference}°`;

    await getSmartDressingList(
      weatherDataBegin,
      weatherDataEnd,
      dressingListRef,
    );
  } catch (error) {
    console.error("Ошибка при нахождении маршрута :", error);
  }
});

addIntermediateBtnRef.addEventListener("click", async () => {
  const address = intermediateAddressRef.value.trim();

  if (!address || !hasRoutePoints()) {
    return;
  }

  try {
    const result = await fetchCoordinates(address);

    const { coordinates, placeName } = result;
    const success = await addIntermediatePoint(
      coordinates,
      updateRouteUi,
      resetRouteUi,
    );

    if (!success) {
      return;
    }

    nameOftripSummaryRouteList.splice(-1, 0, placeName);
    await summaryRoute(tripSummaryRouteListRef, nameOftripSummaryRouteList);

    intermediateAddressRef.value = "";
  } catch (error) {
    console.error("Ошибка при добавлении промежуточной точки:", error);
  }
});

//_______________________________________________________________________________________________________________

weatherSearchButtonRef.addEventListener("click", async () => {
  try {
    const city = searchInputRef.value.trim();

    const weatherData = await fetchWeather(fetchCoordinates, city);
    const data = await fetchForecast(fetchCoordinates, city);

    if (!weatherData) {
      forecastWeatherDaysContainerRef.innerHTML = "";
      sensationsTempRef.textContent = "0";
      sensationsWindRef.textContent = "0";
      sensationsHumidityRef.textContent = "0";
      weatherTempRef.textContent = "0";
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 500));

    const response = await getOptions(data);
    const {
      main: { temp, feels_like: feelsLike, humidity },
      wind: { speed: windSpeed },
    } = weatherData;

    sensationsTempRef.textContent = `${feelsLike} °C`;
    sensationsWindRef.textContent = `${(windSpeed * 3.6).toFixed(1)} km/h`;
    sensationsHumidityRef.textContent = `${humidity} %`;
    weatherTempRef.textContent = `${temp} °C`;

    await renderCard(response, forecastWeatherDaysContainerRef);
  } catch (err) {
    throw new Error("Ошибка!!!", { cause: err });
  }
});
