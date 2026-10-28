export async function fetchForecast(fetchCoordinatesCallback, city) {
  const API_KEY = "7a3cab6021234f75b3c61751262709";
  const searchedCity = await fetchCoordinatesCallback(city);

  if (!searchedCity || searchedCity.length < 2) {
    return null;
  }

  const [lat, lon] = searchedCity;
  const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${lat},${lon}&days=5&lang=ru&aqi=no&alerts=no`;
  try {
    const response = await fetch(url);
    const data = await response.json();

    return data;
  } catch (error) {
    return "error";
  }
}

export function getOptions(data) {
  if (data === null || data === undefined) {
    return null;
  }
  const forecastDay = data.forecast.forecastday;
  const result = [];

  for (let i = 0; i < forecastDay.length; i++) {
    const day = forecastDay[i];
    result.push({
      dateName: day.date,
      tempMax: day.day.maxtemp_c,
      tempMin: day.day.mintemp_c,
      tempAvg: day.day.avgtemp_c,
      windMaxKmh: day.day.maxwind_kph,
      humidity: day.day.avghumidit,
      status: day.day.condition.text,
      icon: `https:${day.day.condition.icon}`,
    });
  }
  return result;
}

export function renderCard(data, parent, city) {
  parent.innerHTML = "";
  if ((city = "")) {
    parent.innerHTML = "";
  }

  if (!data || data.length === 0) return null;

  let markup = data
    .map((day) => {
      const {
        dateName,
        tempMax,
        tempMin,
        tempAvg,
        windMaxKmh,
        humidity,
        status,
        icon,
      } = day;

      return `<li class="section-weather__prediction-item">
                  <img
                  class="section-weather__prediction-img"
                  src="${icon}"
                  alt="${status}"
                  height="64px"
                  width="64px"
                  />
                  <p class="section-weather__prediction-text-style" >${dateName}</p>
                  <h4 class="section-weather__prediction-text-style">${status}</h4>
                  <p class="section-weather__prediction-text-style">MIN:${tempMin}°C  MAX:${tempMax}°C</p>
                  <p class="section-weather__prediction-text-style">${windMaxKmh} km/h</p>
              </li>`;
    })
    .join("");

  parent.innerHTML += markup;
}
