const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const statusEl = document.getElementById('status');
const weatherResult = document.getElementById('weather-result');
const locationName = document.getElementById('location-name');
const temperatureEl = document.getElementById('temperature');
const conditionEl = document.getElementById('condition');
const windSpeedEl = document.getElementById('wind-speed');
const observationTimeEl = document.getElementById('observation-time');

const weatherCodes = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Rain showers',
  81: 'Heavy rain showers',
  82: 'Violent rain showers',
  85: 'Snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

const setStatus = (message, type = '') => {
  statusEl.textContent = message;
  statusEl.className = type ? `status ${type}` : 'status';
};

const showWeather = ({ name, country, current_weather }) => {
  weatherResult.classList.remove('hidden');
  locationName.textContent = `${name}, ${country}`;
  temperatureEl.textContent = `${current_weather.temperature.toFixed(1)} °C`;
  conditionEl.textContent = weatherCodes[current_weather.weathercode] || 'Unknown';
  windSpeedEl.textContent = `${current_weather.windspeed.toFixed(1)} km/h`;
  observationTimeEl.textContent = new Date(current_weather.time).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const fetchWeather = async (city) => {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&country=GB&count=1&language=en&format=json`;
  const geoResp = await fetch(geoUrl);
  if (!geoResp.ok) throw new Error('Unable to locate city');
  const geoData = await geoResp.json();
  if (!geoData.results || geoData.results.length === 0) throw new Error('No UK city found by that name');

  const place = geoData.results[0];
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current_weather=true&timezone=Europe/London`;
  const weatherResp = await fetch(weatherUrl);
  if (!weatherResp.ok) throw new Error('Unable to retrieve weather');
  const weatherData = await weatherResp.json();
  return {
    name: place.name,
    country: place.country,
    current_weather: weatherData.current_weather,
  };
};

const onSearch = async () => {
  const city = cityInput.value.trim();
  weatherResult.classList.add('hidden');
  if (!city) {
    setStatus('Please enter a UK city name.', 'error');
    return;
  }

  setStatus('Finding city and loading weather...');
  try {
    const weather = await fetchWeather(city);
    showWeather(weather);
    setStatus('Weather loaded successfully.');
  } catch (error) {
    setStatus(error.message || 'Failed to load weather. Try another UK city.', 'error');
  }
};

searchBtn.addEventListener('click', onSearch);
cityInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    onSearch();
  }
});
