/* =========================
   CONFIGURATION
========================= */
const API_KEY = "YOUR_API_KEY_HERE"; // 🔑 Add your OpenWeatherMap API key

let unit = "metric"; // metric = Celsius, imperial = Fahrenheit

/* =========================
   DOM ELEMENTS
========================= */
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const unitBtn = document.getElementById("unitBtn");
const themeBtn = document.getElementById("themeBtn");

const cityNameEl = document.getElementById("cityName");
const tempEl = document.getElementById("temperature");
const conditionEl = document.getElementById("condition");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const sunriseEl = document.getElementById("sunrise");
const sunsetEl = document.getElementById("sunset");
const iconEl = document.getElementById("weatherIcon");

const hourlyEl = document.getElementById("hourly");
const dailyEl = document.getElementById("daily");
const errorEl = document.getElementById("error");

/* =========================
   EVENT LISTENERS
========================= */
searchBtn.addEventListener("click", () => {
  if (cityInput.value.trim()) {
    fetchByCity(cityInput.value.trim());
  }
});

locationBtn.addEventListener("click", getLocation);

unitBtn.addEventListener("click", () => {
  unit = unit === "metric" ? "imperial" : "metric";
  if (cityNameEl.textContent !== "--") {
    fetchByCity(cityNameEl.textContent);
  }
});

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

/* =========================
   FETCH FUNCTIONS
========================= */
async function fetchByCity(city) {
  try {
    showError("");
    const geoRes = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`
    );
    const geoData = await geoRes.json();
    if (!geoData.length) throw new Error("City not found");
    fetchWeather(geoData[0].lat, geoData[0].lon);
  } catch (err) {
    showError(err.message);
  }
}

async function fetchWeather(lat, lon) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&units=${unit}&exclude=minutely,alerts&appid=${API_KEY}`
  );
  const data = await res.json();
  renderWeather(data);
  localStorage.setItem("lastWeather", JSON.stringify(data));
}

/* =========================
   LOCATION
========================= */
function getLocation() {
  navigator.geolocation.getCurrentPosition(
    pos => fetchWeather(pos.coords.latitude, pos.coords.longitude),
    () => showError("Location access denied")
  );
}

/* =========================
   RENDER FUNCTIONS
========================= */
function renderWeather(data) {
  const c = data.current;

  cityNameEl.textContent = "Current Location";
  tempEl.textContent = `${Math.round(c.temp)}°`;
  conditionEl.textContent = c.weather[0].description;
  humidityEl.textContent = `Humidity: ${c.humidity}%`;
  windEl.textContent = `Wind: ${c.wind_speed}`;
  sunriseEl.textContent = `Sunrise: ${formatTime(c.sunrise)}`;
  sunsetEl.textContent = `Sunset: ${formatTime(c.sunset)}`;
  iconEl.src = `https://openweathermap.org/img/wn/${c.weather[0].icon}@2x.png`;

  renderHourly(data.hourly);
  renderDaily(data.daily);
}

function renderHourly(hours) {
  hourlyEl.innerHTML = "";
  hours.slice(0, 12).forEach(h => {
    hourlyEl.innerHTML += `
      <div>
        <p>${formatTime(h.dt)}</p>
        <img src="https://openweathermap.org/img/wn/${h.weather[0].icon}.png"/>
        <p>${Math.round(h.temp)}°</p>
      </div>`;
  });
}

function renderDaily(days) {
  dailyEl.innerHTML = "";
  days.slice(0, 7).forEach(d => {
    dailyEl.innerHTML += `
      <div>
        <p>${new Date(d.dt * 1000).toLocaleDateString()}</p>
        <img src="https://openweathermap.org/img/wn/${d.weather[0].icon}.png"/>
        <p>${Math.round(d.temp.day)}°</p>
      </div>`;
  });
}

/* =========================
   UTILITIES
========================= */
function formatTime(ts) {
  return new Date(ts * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function showError(msg) {
  if (!msg) {
    errorEl.classList.add("hidden");
    return;
  }
  errorEl.textContent = msg;
  errorEl.classList.remove("hidden");
}

/* =========================
   OFFLINE FALLBACK
========================= */
window.addEventListener("load", () => {
  const saved = localStorage.getItem("lastWeather");
  if (saved) renderWeather(JSON.parse(saved));
});
