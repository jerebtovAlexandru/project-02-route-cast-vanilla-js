//_______________________________________________________________________________________________________________

import { fetchCoordinates } from "./api.js";

import {
  renderRouteLogic,
  routeState,
  resetRoute,
  addIntermediatePoint,
} from "./route.js";

import "./map.js";

import { fetchWeather } from "./weather.js";

import { fetchForecast, renderCard, getOptions } from "./forecast.js";

import {
  summaryRoute,
  weatherСomparison,
  getSmartDressingList,
} from "./tripSummary.js";

import { openModal } from "./notification.js";

//_______________________________________________________________________________________________________________

const beginRouteRef = document.getElementById("begin");
const endRouteRef = document.getElementById("end");
const startMapButtonRef = document.getElementById("startBtn");
const distanceRouteRefs = document.querySelectorAll("#distanceRoute");
const distanceTimeRouteRefs = document.querySelectorAll("#distanсeTimeRoute");
const intermediateAddressRef = document.getElementById("intermediateAddress");
const addIntermediateBtnRef = document.getElementById("addIntermediateBtn");
const intermediateListRef = document.getElementById("intermediateList");

const searchInputRef = document.getElementById("searchInput");
const weatherSearchButtonRef = document.getElementById("weatherSearchButton");
const weatherResetButtonRef = document.getElementById("weatherResetButton"); //!!!!!!!!!!!!!!!!!!!!!!!!!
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

const currentLiElements = tripSummaryRouteListRef.querySelectorAll("li");
let nameOftripSummaryRouteList = [];

let weatherBtnWasActive = false;
let startMapBtnWasActive = false;
//_______________________________________________________________________________________________________________

endRouteRef.addEventListener("input", () => {
  if (startMapBtnWasActive) {
    handleRouteInput;
    startMapBtnWasActive = false;
  }
  return;
});

beginRouteRef.addEventListener("input", () => {
  if (startMapBtnWasActive) {
    handleRouteInput;
    startMapBtnWasActive = false;
  }
  return;
});

searchInputRef.addEventListener("input", () => {
  if (weatherBtnWasActive) {
    forecastWeatherDaysContainerRef.innerHTML = "";
    resetWeatherUi();
    weatherBtnWasActive = false;
    console.log("oooo");
  }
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

startMapButtonRef.addEventListener("click", async (evt) => {
  const beginText = beginRouteRef.value.trim();
  const endText = endRouteRef.value.trim();
  startMapBtnWasActive = true;

  startMapButtonRef.disabled = true;
  try {
    if (!beginText || !endText) {
      openModal({
        time: 3000,
        message: "Пожалуйста проверте поля на заполнение !",
        status: "warning",
        titleEl: modalTitleRef,
        containerEl: modalContainerRef,
        messageEl: modalMessageRef,
        modalEl: modalWindowRef,
        modalTimeMessage: modalTimeMessageRef,
      });
      return;
    }

    const fetchedCoordinatesBegin = await fetchCoordinates(beginText);
    const fetchedCoordinatesEnd = await fetchCoordinates(endText);

    if (!fetchedCoordinatesBegin || !fetchedCoordinatesEnd) {
      openModal({
        time: 5000,
        message: "Введённые вами названия городов не существуют !",
        status: "error",
        titleEl: modalTitleRef,
        containerEl: modalContainerRef,
        messageEl: modalMessageRef,
        modalEl: modalWindowRef,
        modalTimeMessage: modalTimeMessageRef,
      });
      cleanStringFields("section-route");
      return;
    } else if (
      fetchedCoordinatesBegin === "error" ||
      fetchedCoordinatesEnd === "error"
    ) {
      openModal({
        time: 3000,
        message: " Произошла техническая ошибка !!!",
        status: "error",
        titleEl: modalTitleRef,
        containerEl: modalContainerRef,
        messageEl: modalMessageRef,
        modalEl: modalWindowRef,
        modalTimeMessage: modalTimeMessageRef,
      });
      return;
    }

    openModal({
      time: 3000,
      message: "Идёт построение  вашего маршрута!",
      status: "success",
      title: "Построй свой маршрут",
      titleEl: modalTitleRef,
      containerEl: modalContainerRef,
      messageEl: modalMessageRef,
      modalEl: modalWindowRef,
      modalTimeMessage: modalTimeMessageRef,
    });

    const [coordsBegin, sityNameBegin] = fetchedCoordinatesBegin;
    const [coordsEnd, sityNameEnd] = fetchedCoordinatesEnd;

    if (nameOftripSummaryRouteList.length <= 0) {
      nameOftripSummaryRouteList.push(sityNameBegin);
      nameOftripSummaryRouteList.push(sityNameEnd);
    }

    const weatherDataBegin = await fetchWeather(
      fetchCoordinates,
      sityNameBegin,
    );
    const weatherDataEnd = await fetchWeather(fetchCoordinates, sityNameEnd);
    const tempDifference = await weatherСomparison(
      weatherDataBegin,
      weatherDataEnd,
      tripSummaryWeatherListRef,
      sityNameBegin,
      sityNameEnd,
    );
    differenceSpanRef.textContent = `${tempDifference}°`;

    const fetchedCoordsBegin = coordsBegin;
    const fetchedCoordsEnd = coordsEnd;

    if (fetchedCoordsEnd && fetchedCoordsBegin) {
      routeState.startCoords = fetchedCoordsBegin;
      routeState.endCoords = fetchedCoordsEnd;

      await renderRouteLogic(updateRouteUi, resetRouteUi);
      summaryRoute(tripSummaryRouteListRef, nameOftripSummaryRouteList);
    }

    await getSmartDressingList(
      weatherDataBegin,
      weatherDataEnd,
      dressingListRef,
    );
  } catch (error) {
    console.error("Ошибка при нахождении маршрута :", error);
  } finally {
    startMapButtonRef.disabled = false;
  }
});

addIntermediateBtnRef.addEventListener("click", async () => {
  const address = intermediateAddressRef.value.trim();

  if (!address || !routeState.startCoords || !routeState.endCoords) {
    return;
  }

  addIntermediateBtnRef.disabled = true;

  try {
    const result = await fetchCoordinates(address);

    if (result === null || result === "error") {
      openModal({
        time: 3000,
        message: "Промежуточный город не найден!",
        status: "error",
        titleEl: modalTitleRef,
        containerEl: modalContainerRef,
        messageEl: modalMessageRef,
        modalEl: modalWindowRef,
        modalTimeMessage: modalTimeMessageRef,
      });
      return;
    }
    const [coords, cityName] = result;
    const success = await addIntermediatePoint(
      coords,
      updateRouteUi,
      resetRouteUi,
    );

    if (!success) {
      console.log("sdjfahf");
      return;
    }

    nameOftripSummaryRouteList.splice(-1, 0, cityName);

    await summaryRoute(tripSummaryRouteListRef, nameOftripSummaryRouteList);

    intermediateAddressRef.value = "";
  } catch (error) {
    console.error("Ошибка при добавлении промежуточной точки:", error);
  } finally {
    addIntermediateBtnRef.disabled = false;
  }
});

//_______________________________________________________________________________________________________________

weatherSearchButtonRef.addEventListener("click", async () => {
  const city = searchInputRef.value.trim();
  weatherBtnWasActive = true;

  if (!city) {
    openModal({
      time: 3000,
      message: "Пожалуйста проверте поле на заполнение !",
      status: "warning",
      titleEl: modalTitleRef,
      containerEl: modalContainerRef,
      messageEl: modalMessageRef,
      modalEl: modalWindowRef,
      modalTimeMessage: modalTimeMessageRef,
    });
    cleanStringFields("section-weather");
    return;
  }

  const weatherData = await fetchWeather(fetchCoordinates, city);
  const data = await fetchForecast(fetchCoordinates, city);

  if (!weatherData || !data) {
    openModal({
      time: 5000,
      message: "Введённый вами название города не существуют !",
      status: "error",
      titleEl: modalTitleRef,
      containerEl: modalContainerRef,
      messageEl: modalMessageRef,
      modalEl: modalWindowRef,
      modalTimeMessage: modalTimeMessageRef,
    });
    cleanStringFields("section-weather");
    return;
  } else if (weatherData === "error" || data === "error") {
    openModal({
      time: 3000,
      message: " Произошла техническая ошибка !!!",
      status: "error",
      titleEl: modalTitleRef,
      containerEl: modalContainerRef,
      messageEl: modalMessageRef,
      modalEl: modalWindowRef,
      modalTimeMessage: modalTimeMessageRef,
    });
    return;
  }

  openModal({
    time: 3000,
    message: "Идёт построение ваших погодных карточек!",
    status: "success",
    title: "Знай погоду до выезда",
    titleEl: modalTitleRef,
    containerEl: modalContainerRef,
    messageEl: modalMessageRef,
    modalEl: modalWindowRef,
    modalTimeMessage: modalTimeMessageRef,
  });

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

  await renderCard(response, forecastWeatherDaysContainerRef, city);
});
