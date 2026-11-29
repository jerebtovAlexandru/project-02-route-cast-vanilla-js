function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function createRouteItem(city, label) {
  const item = document.createElement("li");
  item.classList.add("section-trip-summary__route-list-item");

  const marker = document.createElement("span");
  marker.classList.add("section-trip-summary__route-list-marker");

  const cityName = document.createElement("span");
  cityName.classList.add("section-trip-summary__route-list-city");
  cityName.textContent = city;

  const line = document.createElement("span");
  line.classList.add("section-trip-summary__route-list-line");

  const meta = document.createElement("span");
  meta.classList.add("section-trip-summary__route-list-meta");
  meta.textContent = label;

  item.append(marker, cityName, line, meta);

  return item;
}

export function summaryRoute(elementContainer, arrayOfPoints = []) {
  if (!(elementContainer instanceof HTMLElement)) {
    throw new Error("Некорректный контейнер маршрута");
  }

  if (!Array.isArray(arrayOfPoints)) {
    throw new Error("Некорректный список точек маршрута");
  }

  if (arrayOfPoints.length < 2) {
    elementContainer.replaceChildren();
    return;
  }

  if (!arrayOfPoints.every(isNonEmptyString)) {
    throw new Error("Некорректные названия точек маршрута");
  }

  const fragment = document.createDocumentFragment();

  arrayOfPoints.forEach((city, index) => {
    let label = "Остановка";

    if (index === 0) {
      label = "СТАРТ";
    } else if (index === arrayOfPoints.length - 1) {
      label = "ФИНИШ";
    }

    fragment.append(createRouteItem(city, label));
  });

  elementContainer.replaceChildren(fragment);
}

function createWeatherItem(label, city, weatherData) {
  const item = document.createElement("li");

  const routePoint = document.createElement("div");
  routePoint.classList.add("section-trip-summary__div-route-point");

  const pointLabel = document.createElement("p");
  pointLabel.classList.add("section-trip-summary__route-point-text");
  pointLabel.textContent = label;

  const cityName = document.createElement("p");
  cityName.classList.add("section-trip-summary__route-point-text");
  cityName.textContent = city;

  const description = document.createElement("p");
  description.classList.add("section-trip-summary__route-point-text");
  description.textContent = weatherData.weather[0].description;

  routePoint.append(pointLabel, cityName, description);

  const imageContainer = document.createElement("div");
  imageContainer.classList.add("section-trip-summary__route-point-image");

  const image = document.createElement("img");
  image.classList.add("section-trip-summary__route-point-image");
  image.alt = "Иконка соответствующая погоде";
  image.width = 50;
  image.src = `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`;

  const temperature = document.createElement("p");
  temperature.classList.add("section-trip-summary__route-point-temp");
  temperature.textContent = `${weatherData.main.temp}°`;

  imageContainer.append(image, temperature);
  item.append(routePoint, imageContainer);

  return item;
}

function isValidWeatherComparison(data) {
  const condition = data?.weather?.[0];

  return (
    isRecord(data) &&
    isRecord(data.main) &&
    Number.isFinite(data.main.temp) &&
    Array.isArray(data.weather) &&
    isRecord(condition) &&
    isNonEmptyString(condition.description) &&
    typeof condition.icon === "string" &&
    /^\d{2}[dn]$/.test(condition.icon)
  );
}

export function weatherComparison(
  weatherDataBegin,
  weatherDataEnd,
  elementContainer,
  startOfRoute,
  endOfRoute,
) {
  if (!(elementContainer instanceof HTMLElement)) {
    throw new Error("Некорректный контейнер сравнения погоды");
  }

  if (
    !isValidWeatherComparison(weatherDataBegin) ||
    !isValidWeatherComparison(weatherDataEnd) ||
    !isNonEmptyString(startOfRoute) ||
    !isNonEmptyString(endOfRoute)
  ) {
    elementContainer.replaceChildren();
    return null;
  }

  const fragment = document.createDocumentFragment();

  fragment.append(
    createWeatherItem("Старт", startOfRoute, weatherDataBegin),
    createWeatherItem("Финиш", endOfRoute, weatherDataEnd),
  );

  elementContainer.replaceChildren(fragment);

  return (weatherDataEnd.main.temp - weatherDataBegin.main.temp).toFixed(1);
}

export function getSmartDressingList(
  weatherDataBegin,
  weatherDataEnd,
  elementContainer,
) {
  if (!(elementContainer instanceof HTMLElement)) {
    throw new Error("Некорректный контейнер рекомендаций");
  }

  const beginTemp = weatherDataBegin?.main?.temp;
  const temp = weatherDataEnd?.main?.temp;
  const wind = weatherDataEnd?.wind?.speed;
  const humidity = weatherDataEnd?.main?.humidity;

  if (
    !isRecord(weatherDataBegin?.main) ||
    !isRecord(weatherDataEnd?.main) ||
    !isRecord(weatherDataEnd?.wind) ||
    !Number.isFinite(beginTemp) ||
    !Number.isFinite(temp) ||
    !Number.isFinite(wind) ||
    wind < 0 ||
    !Number.isFinite(humidity) ||
    humidity < 0 ||
    humidity > 100
  ) {
    elementContainer.replaceChildren();

    elementContainer
      .closest(".section-trip-summary__dressing-card")
      ?.classList.add("section-trip-summary__dressing-card--hidden");

    return null;
  }

  const tempDiff = Math.round(beginTemp - temp);

  let text = "";
  let result = "";

  if (tempDiff >= 5) {
    text += `На финише заметно холоднее, чем на старте — разница ${tempDiff}°, тёплые вещи лучше взять заранее. `;
  } else if (temp < 0) {
    text += `В точке прибытия ${temp}°, ожидается мороз — без зимней куртки, шапки и перчаток не обойтись. `;
  } else if (temp < 10) {
    text += `На финише всего +${temp}°, поэтому стоит одеться тепло и взять куртку. `;
  } else if (temp < 18) {
    text += `В точке прибытия около +${temp}° — комфортно, но лёгкая куртка или свитер не помешают. `;
  } else {
    text += `На финише тепло, около +${temp}° — можно обойтись лёгкой одеждой. `;
  }

  if (wind >= 15) {
    text += `Ветер сильный — ${wind} м/с, стоит выбрать плотную куртку и не забыть про шарф. `;
  } else if (wind >= 8) {
    text += `Ветер умеренный, около ${wind} м/с — одежда не должна продуваться. `;
  } else {
    text += `Ветер слабый, всего ${wind} м/с — дискомфорта не будет. `;
  }

  if (humidity >= 85) {
    text += `Влажность высокая — ${humidity}%, воздух может ощущаться сырым. `;
  } else if (humidity >= 70) {
    text += `Влажность повышенная — ${humidity}%, воздух ощущается сырым. `;
  } else if (humidity <= 40) {
    text += `Воздух сухой — влажность всего ${humidity}%, стоит взять воду. `;
  } else {
    text += `Влажность в норме — ${humidity}%, дискомфорта не будет. `;
  }

  if (temp < 10 && wind >= 10 && humidity >= 80) {
    result =
      "Одевайтесь по-зимнему — тепло, непромокаемо и с защитой от ветра.";
  } else if (temp < 15 && (wind >= 10 || humidity >= 80)) {
    result = "Лучше одеться теплее и взять с собой что-то от дождя.";
  } else {
    result =
      "Погода располагает к поездке, особых мер предосторожности не требуется.";
  }

  const fragment = document.createDocumentFragment();

  const mainText = document.createElement("span");
  mainText.classList.add("section-trip-summary__dressing-main");
  mainText.textContent = text;

  const resultText = document.createElement("span");
  resultText.classList.add("section-trip-summary__dressing-result");
  resultText.textContent = result;

  fragment.append(mainText, resultText);
  elementContainer.replaceChildren(fragment);

  elementContainer
    .closest(".section-trip-summary__dressing-card")
    ?.classList.remove("section-trip-summary__dressing-card--hidden");
}
  const API_KEY = "20c363a59638c7723627a7b55afb3374";