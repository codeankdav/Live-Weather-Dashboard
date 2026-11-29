const API = {
  geocoding: 'https://geocoding-api.open-meteo.com/v1/search',
  forecast: 'https://api.open-meteo.com/v1/forecast',
};

const weatherCodes = {
  0: { label: 'Clear sky', icon: '☀️', note: 'A clean, bright window in the day.' },
  1: { label: 'Mainly clear', icon: '🌤️', note: 'A mostly open sky with a little texture.' },
  2: { label: 'Partly cloudy', icon: '⛅', note: 'Clouds and light are sharing the same page.' },
  3: { label: 'Overcast', icon: '☁️', note: 'A soft blanket of cloud is holding the light.' },
  45: { label: 'Foggy', icon: '🌫️', note: 'The horizon is taking its time to come into focus.' },
  48: { label: 'Rime fog', icon: '🌫️', note: 'A cool veil is settled close to the ground.' },
  51: { label: 'Light drizzle', icon: '🌦️', note: 'A fine, passing mist is in the margins.' },
  53: { label: 'Drizzle', icon: '🌦️', note: 'A little water in the air; keep an eye on the edges.' },
  55: { label: 'Dense drizzle', icon: '🌧️', note: 'A damp stretch of weather is making its mark.' },
  56: { label: 'Freezing drizzle', icon: '🌧️', note: 'A cold drizzle calls for a little extra care.' },
  57: { label: 'Freezing drizzle', icon: '🌧️', note: 'A cold drizzle calls for a little extra care.' },
  61: { label: 'Light rain', icon: '🌦️', note: 'A light rinse is moving through the day.' },
  63: { label: 'Rain', icon: '🌧️', note: 'A proper rainy passage — an umbrella would be useful.' },
  65: { label: 'Heavy rain', icon: '🌧️', note: 'A wet day is making a strong, steady entrance.' },
  66: { label: 'Freezing rain', icon: '🌧️', note: 'Cold rain is on the schedule; watch the surfaces.' },
  67: { label: 'Freezing rain', icon: '🌧️', note: 'Cold rain is on the schedule; watch the surfaces.' },
  71: { label: 'Light snow', icon: '🌨️', note: 'A few quiet flakes are beginning to gather.' },
  73: { label: 'Snow', icon: '🌨️', note: 'The day is turning soft and white around the edges.' },
  75: { label: 'Heavy snow', icon: '❄️', note: 'A deep winter note is being written today.' },
  77: { label: 'Snow grains', icon: '❄️', note: 'Tiny grains of snow are crossing the forecast.' },
  80: { label: 'Rain showers', icon: '🌦️', note: 'Showers may pass through — the gaps matter too.' },
  81: { label: 'Rain showers', icon: '🌧️', note: 'Showers may pass through — the gaps matter too.' },
  82: { label: 'Heavy showers', icon: '⛈️', note: 'A more dramatic shower is possible today.' },
  85: { label: 'Snow showers', icon: '🌨️', note: 'Snow showers may briefly change the scene.' },
  86: { label: 'Heavy snow showers', icon: '❄️', note: 'A brisk burst of winter weather may move through.' },
  95: { label: 'Thunderstorm', icon: '⛈️', note: 'The atmosphere is feeling energetic today.' },
  96: { label: 'Thunderstorm with hail', icon: '⛈️', note: 'A lively storm pattern deserves some extra attention.' },
  99: { label: 'Thunderstorm with hail', icon: '⛈️', note: 'A lively storm pattern deserves some extra attention.' },
};

const elements = {
  form: document.querySelector('#search-form'),
  input: document.querySelector('#city-input'),
  clearButton: document.querySelector('#clear-button'),
  hint: document.querySelector('#search-hint'),
  button: document.querySelector('.search-button'),
  state: document.querySelector('#state-panel'),
  content: document.querySelector('#weather-content'),
  todayLabel: document.querySelector('#today-label'),
  locationName: document.querySelector('#location-name'),
  locationMeta: document.querySelector('#location-meta'),
  updateStamp: document.querySelector('#update-stamp'),
  currentTemperature: document.querySelector('#current-temperature'),
  currentIcon: document.querySelector('#current-icon'),
  currentCondition: document.querySelector('#current-condition'),
  feelsLike: document.querySelector('#feels-like'),
  todayLow: document.querySelector('#today-low'),
  todayHigh: document.querySelector('#today-high'),
  weatherNote: document.querySelector('#weather-note'),
  sunPosition: document.querySelector('#sun-position'),
  timezone: document.querySelector('#timezone-label'),
  humidity: document.querySelector('#humidity-value'),
  wind: document.querySelector('#wind-value'),
  windDirection: document.querySelector('#wind-direction'),
  rain: document.querySelector('#rain-value'),
  daylight: document.querySelector('#daylight-value'),
  daylightSubtext: document.querySelector('#daylight-subtext'),
  forecastList: document.querySelector('#forecast-list'),
};

function weatherInfo(code) {
  return weatherCodes[code] || { label: 'Changing conditions', icon: '🌤️', note: 'The sky is keeping a little mystery in reserve.' };
}

function round(value) {
  return Math.round(Number(value));
}

function formatClock(isoTime) {
  if (!isoTime || !isoTime.includes('T')) return '—';
  const [hours, minutes] = isoTime.split('T')[1].split(':');
  const hour = Number(hours);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const twelveHour = hour % 12 || 12;
  return `${twelveHour}:${minutes} ${suffix}`;
}

function formatDay(dateString, options = { weekday: 'short' }) {
  return new Intl.DateTimeFormat('en-US', options).format(new Date(`${dateString}T12:00:00`));
}

function formatDateLong(dateString) {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(`${dateString}T12:00:00`));
}

function setState(type, message) {
  if (!message) {
    elements.state.hidden = true;
    elements.state.className = 'state-panel';
    return;
  }
  elements.state.hidden = false;
  elements.state.className = `state-panel ${type}`;
  const icon = type === 'loading' ? '…' : type === 'error' ? '!' : '✓';
  elements.state.innerHTML = `<span class="state-icon" aria-hidden="true">${icon}</span><span>${message}</span>`;
}

function setLoading(isLoading) {
  elements.button.disabled = isLoading;
  elements.input.disabled = isLoading;
  elements.content.setAttribute('aria-busy', String(isLoading));
  elements.button.querySelector('span').textContent = isLoading ? 'Reading the sky…' : 'Check weather';
}

function validateCity() {
  const city = elements.input.value.trim();
  const validCharacters = /^[a-zA-ZÀ-ÿ0-9 .,'-]+$/;
  elements.hint.classList.remove('error');
  elements.input.removeAttribute('aria-invalid');

  if (!city) {
    elements.hint.textContent = 'Enter a city name to see its forecast.';
    elements.hint.classList.add('error');
    elements.input.setAttribute('aria-invalid', 'true');
    elements.input.focus();
    return null;
  }
  if (city.length < 2) {
    elements.hint.textContent = 'That city name is a little short — try again.';
    elements.hint.classList.add('error');
    elements.input.setAttribute('aria-invalid', 'true');
    elements.input.focus();
    return null;
  }
  if (!validCharacters.test(city)) {
    elements.hint.textContent = 'Use letters, spaces, commas, apostrophes, or hyphens.';
    elements.hint.classList.add('error');
    elements.input.setAttribute('aria-invalid', 'true');
    elements.input.focus();
    return null;
  }
  elements.hint.textContent = 'Try a city, region, or capital city.';
  return city;
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
  return response.json();
}

async function getWeather(cityQuery) {
  setLoading(true);
  setState('loading', `Looking up the latest conditions for ${cityQuery}…`);

  try {
    const geocodeUrl = new URL(API.geocoding);
    geocodeUrl.search = new URLSearchParams({ name: cityQuery, count: '1', language: 'en', format: 'json' });
    const places = await fetchJSON(geocodeUrl);
    const place = places.results?.[0];
    if (!place) throw new Error(`We couldn't find “${cityQuery}”. Try a nearby city or check the spelling.`);

    const forecastUrl = new URL(API.forecast);
    forecastUrl.search = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset',
      timezone: 'auto',
      forecast_days: '5',
    });
    const forecast = await fetchJSON(forecastUrl);
    renderWeather(place, forecast);
    setState('success', `Showing live conditions for ${place.name}, ${place.country}.`);
  } catch (error) {
    console.error(error);
    setState('error', error.message.includes('couldn\'t find') ? error.message : 'The weather service is taking a moment. Check your connection and try again.');
  } finally {
    setLoading(false);
  }
}

function renderWeather(place, data) {
  const { current, daily } = data;
  const currentInfo = weatherInfo(current.weather_code);
  const todayInfo = weatherInfo(daily.weather_code[0]);
  const locationLine = [place.admin1, place.country].filter(Boolean).join(', ');
  const updatedDate = formatDateLong(daily.time[0]);

  elements.locationName.textContent = place.name;
  elements.locationMeta.textContent = `${locationLine} · ${place.latitude.toFixed(2)}°, ${place.longitude.toFixed(2)}°`;
  elements.updateStamp.innerHTML = `Updated<br /><strong>${formatClock(current.time)}</strong>`;
  elements.currentTemperature.textContent = round(current.temperature_2m);
  elements.currentIcon.textContent = currentInfo.icon;
  elements.currentCondition.textContent = currentInfo.label;
  elements.feelsLike.textContent = round(current.apparent_temperature);
  elements.todayLow.textContent = round(daily.temperature_2m_min[0]);
  elements.todayHigh.textContent = round(daily.temperature_2m_max[0]);
  elements.weatherNote.textContent = currentInfo.note;
  elements.sunPosition.textContent = `Sunrise ${formatClock(daily.sunrise[0])} · sunset ${formatClock(daily.sunset[0])}`;
  elements.todayLabel.textContent = formatDay(daily.time[0], { month: 'short', day: 'numeric' });
  elements.timezone.textContent = data.timezone.replaceAll('_', ' ');
  elements.humidity.textContent = `${round(current.relative_humidity_2m)}%`;
  elements.wind.textContent = `${round(current.wind_speed_10m)} km/h`;
  elements.windDirection.textContent = `${compassDirection(current.wind_direction_10m)} · ${round(current.wind_direction_10m)}°`;
  elements.rain.textContent = `${daily.precipitation_probability_max[0] ?? 0}%`;
  elements.daylight.textContent = formatDuration(daily.sunrise[0], daily.sunset[0]);
  elements.daylightSubtext.textContent = `${formatClock(daily.sunrise[0])} to ${formatClock(daily.sunset[0])}`;
  elements.forecastList.innerHTML = daily.time.map((date, index) => renderForecastDay(date, index, daily, index === 0)).join('');
  elements.content.hidden = false;
}

function renderForecastDay(date, index, daily, isToday) {
  const info = weatherInfo(daily.weather_code[index]);
  const label = isToday ? 'Today' : formatDay(date);
  const dateNumber = formatDay(date, { month: 'short', day: 'numeric' });
  const rainChance = daily.precipitation_probability_max[index] ?? 0;
  return `<article class="forecast-day${isToday ? ' today' : ''}">
    <div class="forecast-date"><span class="forecast-weekday">${label}</span><span class="forecast-date-number">${dateNumber}</span></div>
    <div class="forecast-icon" aria-hidden="true">${info.icon}</div>
    <div class="forecast-condition">${info.label}</div>
    <div class="forecast-temps"><span class="forecast-high">${round(daily.temperature_2m_max[index])}°</span><span class="forecast-low">${round(daily.temperature_2m_min[index])}°</span></div>
    <div class="forecast-detail"><span>Rain ${rainChance}%</span><span>${round(daily.wind_speed_10m_max[index])} km/h</span></div>
  </article>`;
}

function compassDirection(degrees) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(Number(degrees) / 45) % 8];
}

function formatDuration(start, end) {
  if (!start || !end) return '—';
  const toMinutes = (value) => {
    const [hours, minutes] = value.split('T')[1].split(':').map(Number);
    return (hours * 60) + minutes;
  };
  const totalMinutes = toMinutes(end) - toMinutes(start);
  return `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`;
}

elements.form.addEventListener('submit', (event) => {
  event.preventDefault();
  const city = validateCity();
  if (city) getWeather(city);
});

elements.input.addEventListener('input', () => {
  elements.clearButton.hidden = elements.input.value.length === 0;
  if (elements.input.getAttribute('aria-invalid') === 'true') validateCity();
});

elements.clearButton.addEventListener('click', () => {
  elements.input.value = '';
  elements.clearButton.hidden = true;
  elements.hint.textContent = 'Try a city, region, or capital city.';
  elements.input.focus();
});

// Initial data keeps the dashboard useful before the first search.
getWeather('New Delhi');
