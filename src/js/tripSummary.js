export function summaryRoute(elementContainer, arrayOfPoints = []) {
  if (
    !Array.isArray(arrayOfPoints) ||
    arrayOfPoints.length < 2 ||
    !elementContainer
  ) {
    return;
  }

  const line = `
      <li class="section-trip-summary__route-list-item">
        <span class="section-trip-summary__route-list-marker"></span>
        <span class="section-trip-summary__route-list-city">${arrayOfPoints[0]}</span>
        <span class="section-trip-summary__route-list-line"></span>
        <span class="section-trip-summary__route-list-meta">СТАРТ</span>
      </li>
      <li class="section-trip-summary__route-list-item">
        <span class="section-trip-summary__route-list-marker"></span>
        <span class="section-trip-summary__route-list-city">${arrayOfPoints[arrayOfPoints.length - 1]}</span>
        <span class="section-trip-summary__route-list-line"></span>
        <span class="section-trip-summary__route-list-meta">ФИНИШ</span>
      </li>
    `;

  elementContainer.innerHTML = line;
  if (arrayOfPoints.length <= 2) return;
  const SLine = arrayOfPoints
    .slice(1, -1)
    .map((city) => {
      return `<li class="section-trip-summary__route-list-item">
        <span class="section-trip-summary__route-list-marker"></span>
        <span class="section-trip-summary__route-list-city">${city}</span>
        <span class="section-trip-summary__route-list-line"></span>
        <span class="section-trip-summary__route-list-meta">Остановка</span>
      </li>`;
    })
    .join("");

  const freshLiList = elementContainer.querySelectorAll(
    ".section-trip-summary__route-list-item",
  );
  const penultimateLi = freshLiList[freshLiList.length - 2];

  penultimateLi.insertAdjacentHTML("afterend", SLine);
}

export function weatherComparison(
  weatherDataBegin,
  weatherDataEnd,
  elementContainer,
  startOfRoute,
  endOfRoute,
) {
  if (
    !weatherDataBegin?.weather?.[0] ||
    !weatherDataEnd?.weather?.[0] ||
    !weatherDataBegin?.main ||
    !weatherDataEnd?.main ||
    !elementContainer ||
    !Number.isFinite(weatherDataBegin.main.temp) ||
    !Number.isFinite(weatherDataEnd.main.temp)
  ) {
    return null;
  }

  const line = `
                    <li>
                      <div class="section-trip-summary__div-route-point">
                        <p class="section-trip-summary__route-point-text">Старт</p>
                        <p class="section-trip-summary__route-point-text">${startOfRoute}</p>
                        <p class="section-trip-summary__route-point-text">${weatherDataBegin.weather[0].description}</p>
                      </div>
                      <div class="section-trip-summary__route-point-image">
                        <img class="section-trip-summary__route-point-image" alt="иконка соответствующая погоде" width='50'  src="https://openweathermap.org/img/wn/${weatherDataBegin.weather[0].icon}@2x.png"/>
                        <p class="section-trip-summary__route-point-temp">${weatherDataBegin.main.temp}°</p>
                      </div>
                    </li>
                    <li>
                      <div class="section-trip-summary__div-route-point">
                        <p class="section-trip-summary__route-point-text">Финиш</p>
                        <p class="section-trip-summary__route-point-text">${endOfRoute}</p>
                        <p class="section-trip-summary__route-point-text">${weatherDataEnd.weather[0].description}</p>
                      </div>
                      <div class="section-trip-summary__route-point-image">
                        <img class="section-trip-summary__route-point-image" alt="иконка соответствующая погоде" width='50' src="https://openweathermap.org/img/wn/${weatherDataEnd.weather[0].icon}@2x.png"/>
                        <p class="section-trip-summary__route-point-temp">${weatherDataEnd.main.temp}°</p>
                      </div>
                    </li>
                  `;
  elementContainer.innerHTML = line;

  return (weatherDataEnd.main.temp - weatherDataBegin.main.temp).toFixed(0);
}

export function getSmartDressingList(
  weatherDataBegin,
  weatherDataEnd,
  elementContainer,
) {
  if (
    !weatherDataBegin?.main ||
    !weatherDataEnd?.main ||
    !weatherDataEnd?.wind ||
    !Number.isFinite(weatherDataBegin.main.temp) ||
    !Number.isFinite(weatherDataEnd.main.temp) ||
    !Number.isFinite(weatherDataEnd.wind.speed) ||
    !Number.isFinite(weatherDataEnd.main.humidity) ||
    !elementContainer
  ) {
    return;
  }

  const temp = weatherDataEnd.main.temp;
  const wind = weatherDataEnd.wind.speed;
  const humidity = weatherDataEnd.main.humidity;
  const tempDiff = Math.round(
    weatherDataBegin.main.temp - weatherDataEnd.main.temp,
  );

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
    result = `Одевайтесь по-зимнему — тепло, непромокаемо и с защитой от ветра.`;
  } else if (temp < 15 && (wind >= 10 || humidity >= 80)) {
    result = `Лучше одеться теплее и взять с собой что-то от дождя.`;
  } else {
    result = `Погода располагает к поездке, особых мер предосторожности не требуется.`;
  }

  elementContainer.innerHTML = `
    <span class="section-trip-summary__dressing-main">${text}</span>
    <span class="section-trip-summary__dressing-result">${result}</span>
  `;
  elementContainer
    .closest(".section-trip-summary__dressing-card")
    ?.classList.remove("section-trip-summary__dressing-card--hidden");
}
