// ===== DOM элементы =====
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const errorBox = document.getElementById('error');
const weatherCard = document.getElementById('weatherCard');

const cityName = document.getElementById('cityName');
const countryName = document.getElementById('countryName');
const temperature = document.getElementById('temperature');
const weatherDescription = document.getElementById('weatherDescription');
const weatherIcon = document.getElementById('weatherIcon');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');

// ===== Коды погоды → только русский =====
const weatherMap = {
  0:  { text: 'Ясно', icon: '☀️' },
  1:  { text: 'Преимущественно ясно', icon: '🌤️' },
  2:  { text: 'Переменная облачность', icon: '⛅' },
  3:  { text: 'Пасмурно', icon: '☁️' },
  45: { text: 'Туман', icon: '🌫️' },
  48: { text: 'Изморозь', icon: '🌫️' },
  51: { text: 'Лёгкая морось', icon: '🌦️' },
  53: { text: 'Морось', icon: '🌦️' },
  55: { text: 'Сильная морось', icon: '🌧️' },
  56: { text: 'Ледяная морось', icon: '🌧️' },
  57: { text: 'Сильная ледяная морось', icon: '🌧️' },
  61: { text: 'Небольшой дождь', icon: '🌧️' },
  63: { text: 'Дождь', icon: '🌧️' },
  65: { text: 'Сильный дождь', icon: '🌧️' },
  66: { text: 'Ледяной дождь', icon: '🌧️' },
  67: { text: 'Сильный ледяной дождь', icon: '🌧️' },
  71: { text: 'Небольшой снег', icon: '🌨️' },
  73: { text: 'Снег', icon: '❄️' },
  75: { text: 'Сильный снег', icon: '❄️' },
  77: { text: 'Снежные зёрна', icon: '🌨️' },
  80: { text: 'Небольшой ливень', icon: '🌦️' },
  81: { text: 'Ливень', icon: '🌧️' },
  82: { text: 'Сильный ливень', icon: '⛈️' },
  85: { text: 'Небольшой снегопад', icon: '🌨️' },
  86: { text: 'Сильный снегопад', icon: '❄️' },
  95: { text: 'Гроза', icon: '⛈️' },
  96: { text: 'Гроза с градом', icon: '⛈️' },
  99: { text: 'Сильная гроза с градом', icon: '⛈️' }
};

// ===== Проверка: есть ли русские буквы =====
function hasRussianLetters(text) {
  return /[а-яА-ЯёЁ]/.test(text);
}

// ===== Поиск города (только русский) =====
async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ru&format=json`;
  
  const response = await fetch(url);
  if (!response.ok) throw new Error('Ошибка поиска города');
  
  const data = await response.json();
  
  if (!data.results || data.results.length === 0) {
    throw new Error('Город не найден');
  }
  
  return data.results[0];
}

// ===== Получение погоды =====
async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,surface_pressure,visibility&timezone=auto`;
  
  const response = await fetch(url);
  if (!response.ok) throw new Error('Не удалось получить данные о погоде');
  
  return await response.json();
}

// ===== Состояния =====
function showLoading() {
  loading.classList.remove('hidden');
  errorBox.classList.add('hidden');
  weatherCard.classList.add('hidden');
}

function showError(message) {
  loading.classList.add('hidden');
  weatherCard.classList.add('hidden');
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
}

function showWeather(geo, weather) {
  loading.classList.add('hidden');
  errorBox.classList.add('hidden');
  weatherCard.classList.remove('hidden');

  const current = weather.current;
  const code = current.weather_code;
  const info = weatherMap[code] || { text: 'Неизвестно', icon: '🌡️' };

  // Названия будут на русском благодаря language=ru
  cityName.textContent = geo.name;
  countryName.textContent = geo.country || '';

  temperature.textContent = Math.round(current.temperature_2m);
  feelsLike.textContent = `Влажность ${current.relative_humidity_2m}%`;

  weatherDescription.textContent = info.text;
  weatherIcon.textContent = info.icon;

  humidity.textContent = `${current.relative_humidity_2m}%`;
  wind.textContent = `${Math.round(current.wind_speed_10m)} км/ч`;
  pressure.textContent = current.surface_pressure ? `${Math.round(current.surface_pressure)} мб` : '—';
  visibility.textContent = current.visibility ? `${(current.visibility / 1000).toFixed(1)} км` : '—';
}

// ===== Главная функция поиска =====
async function searchCity(city) {
  const trimmed = city.trim();

  if (!trimmed) {
    showError('Введите название города');
    return;
  }

  // Блокируем английский ввод
  if (!hasRussianLetters(trimmed)) {
    showError('Введите название города на русском языке');
    return;
  }

  showLoading();

  try {
    const geo = await getCoordinates(trimmed);
    const weather = await getWeather(geo.latitude, geo.longitude);
    showWeather(geo, weather);
  } catch (err) {
    showError(err.message || 'Город не найден или ошибка сети');
  }
}

// ===== События =====
searchBtn.addEventListener('click', () => {
  searchCity(cityInput.value);
});

cityInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    searchCity(cityInput.value);
  }
});

// ===== Старт =====
window.addEventListener('DOMContentLoaded', () => {
  cityInput.value = 'Бишкек';
  searchCity('Бишкек');
});
