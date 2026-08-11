// ============================================
// DOM ELEMENTS
// ============================================

const cityInput = document.querySelector("#cityInput");
const searchBtn = document.querySelector("#searchBtn");

const message = document.querySelector("#message");

const currentWeather =
    document.querySelector("#currentWeather");

const forecastSection =
    document.querySelector("#forecastSection");

const cityName =
    document.querySelector("#cityName");

const countryName =
    document.querySelector("#countryName");

const currentDate =
    document.querySelector("#currentDate");

const currentTime =
    document.querySelector("#currentTime");

const weatherIcon =
    document.querySelector("#weatherIcon");

const temperature =
    document.querySelector("#temperature");

const weatherDescription =
    document.querySelector("#weatherDescription");

const feelsLike =
    document.querySelector("#feelsLike");

const humidity =
    document.querySelector("#humidity");

const windSpeed =
    document.querySelector("#windSpeed");

const rain =
    document.querySelector("#rain");

const forecastContainer =
    document.querySelector("#forecastContainer");


// ============================================
// API CONFIGURATION
// ============================================

const API = {

    geocoding: "https://geocoding-api.open-meteo.com/v1/search",

    weather: "https://api.open-meteo.com/v1/forecast"

};


// ============================================
// APP INITIALIZATION
// ============================================

document.addEventListener(
    "DOMContentLoaded",
    function() {

        cityInput.focus();

    }
);


// ============================================
// SEARCH BUTTON EVENT
// ============================================

searchBtn.addEventListener(
    "click",
    searchWeather
);


// ============================================
// ENTER KEY EVENT
// ============================================

cityInput.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {

            searchWeather();

        }

    }
);


// ============================================
// MAIN SEARCH FUNCTION
// ============================================

async function searchWeather() {

    const city =
        cityInput.value.trim();


    // Empty input check

    if (!city) {

        showMessage(
            "Please enter a city name."
        );

        cityInput.focus();

        return;
    }


    try {

        startLoading();


        // -------------------------------
        // STEP 1: Find City
        // -------------------------------

        const location =
            await findCity(city);


        // -------------------------------
        // STEP 2: Get Weather
        // -------------------------------

        const weather =
            await fetchWeather(
                location.latitude,
                location.longitude
            );


        // -------------------------------
        // STEP 3: Display Data
        // -------------------------------

        displayCurrentWeather(
            location,
            weather
        );


        displayForecast(weather);


        // Remove message

        showMessage("");


    } catch (error) {

        console.error(
            "Weather Error:",
            error
        );


        hideWeather();


        showMessage(
            "❌ City not found. Please try another city."
        );

    } finally {

        stopLoading();

    }

}


// ============================================
// FIND CITY
// ============================================

async function findCity(city) {

    const url =
        `${API.geocoding}` +
        `?name=${encodeURIComponent(city)}` +
        `&count=1` +
        `&language=en` +
        `&format=json`;


    const response =
        await fetch(url);


    if (!response.ok) {

        throw new Error(
            "Unable to find city."
        );

    }


    const data =
        await response.json();


    if (!data.results ||
        data.results.length === 0
    ) {

        throw new Error(
            "City does not exist."
        );

    }


    return data.results[0];

}


// ============================================
// FETCH WEATHER
// ============================================

async function fetchWeather(
    latitude,
    longitude
) {

    const params = new URLSearchParams({

        latitude: latitude,

        longitude: longitude,

        current: "temperature_2m," +
            "relative_humidity_2m," +
            "apparent_temperature," +
            "precipitation," +
            "weather_code," +
            "wind_speed_10m",

        daily: "weather_code," +
            "temperature_2m_max," +
            "temperature_2m_min," +
            "precipitation_sum",

        timezone: "auto"

    });


    const response =
        await fetch(
            `${API.weather}?${params}`
        );


    if (!response.ok) {

        throw new Error(
            "Weather API failed."
        );

    }


    return await response.json();

}


// ============================================
// DISPLAY CURRENT WEATHER
// ============================================

function displayCurrentWeather(
    location,
    data
) {

    const current =
        data.current;


    // Location

    cityName.textContent =
        location.name;


    countryName.textContent =
        `${location.country}`;


    // Temperature

    temperature.textContent =
        `${Math.round(
            current.temperature_2m
        )}°C`;


    // Feels Like

    feelsLike.textContent =
        `${Math.round(
            current.apparent_temperature
        )}°C`;


    // Humidity

    humidity.textContent =
        `${current.relative_humidity_2m}%`;


    // Wind

    windSpeed.textContent =
        `${Math.round(
            current.wind_speed_10m
        )} km/h`;


    // Rain

    rain.textContent =
        `${current.precipitation} mm`;


    // Weather condition

    const weatherInfo =
        getWeatherInfo(
            current.weather_code
        );


    weatherIcon.textContent =
        weatherInfo.icon;


    weatherDescription.textContent =
        weatherInfo.description;


    // Date and time

    updateDateTime();


    // Show card

    currentWeather.classList.remove(
        "hidden"
    );

}


// ============================================
// DISPLAY FORECAST
// ============================================

function displayForecast(data) {

    const daily =
        data.daily;


    // Clear old cards

    forecastContainer.innerHTML = "";


    const daysToShow = 5;


    for (
        let i = 0; i < daysToShow; i++
    ) {

        const card =
            createForecastCard(
                daily,
                i
            );


        forecastContainer.appendChild(
            card
        );

    }


    forecastSection.classList.remove(
        "hidden"
    );

}


// ============================================
// CREATE FORECAST CARD
// ============================================

function createForecastCard(
    daily,
    index
) {

    const card =
        document.createElement(
            "div"
        );


    card.classList.add(
        "forecast-card"
    );


    const date =
        formatDate(
            daily.time[index]
        );


    const weather =
        getWeatherInfo(
            daily.weather_code[index]
        );


    const maxTemperature =
        Math.round(
            daily.temperature_2m_max[index]
        );


    const minTemperature =
        Math.round(
            daily.temperature_2m_min[index]
        );


    const precipitation =
        daily.precipitation_sum[index];


    card.innerHTML = `

        <p class="forecast-date">
            ${date}
        </p>


        <div class="forecast-icon">
            ${weather.icon}
        </div>


        <p class="forecast-description">
            ${weather.description}
        </p>


        <p class="forecast-temp">
            ${maxTemperature}° /
            ${minTemperature}°
        </p>


        <p class="forecast-rain">
            💧 ${precipitation} mm
        </p>

    `;


    return card;

}


// ============================================
// WEATHER CODE
// ============================================

function getWeatherInfo(code) {

    const weatherCodes = {

        0: {
            icon: "☀️",
            description: "Clear Sky"
        },

        1: {
            icon: "🌤️",
            description: "Mainly Clear"
        },

        2: {
            icon: "⛅",
            description: "Partly Cloudy"
        },

        3: {
            icon: "☁️",
            description: "Overcast"
        },

        45: {
            icon: "🌫️",
            description: "Foggy"
        },

        48: {
            icon: "🌫️",
            description: "Foggy"
        },

        51: {
            icon: "🌦️",
            description: "Light Drizzle"
        },

        53: {
            icon: "🌦️",
            description: "Drizzle"
        },

        55: {
            icon: "🌧️",
            description: "Heavy Drizzle"
        },

        61: {
            icon: "🌧️",
            description: "Light Rain"
        },

        63: {
            icon: "🌧️",
            description: "Rain"
        },

        65: {
            icon: "🌧️",
            description: "Heavy Rain"
        },

        71: {
            icon: "🌨️",
            description: "Light Snow"
        },

        73: {
            icon: "❄️",
            description: "Snow"
        },

        75: {
            icon: "❄️",
            description: "Heavy Snow"
        },

        80: {
            icon: "🌦️",
            description: "Rain Showers"
        },

        81: {
            icon: "🌧️",
            description: "Rain Showers"
        },

        82: {
            icon: "⛈️",
            description: "Heavy Rain"
        },

        95: {
            icon: "⛈️",
            description: "Thunderstorm"
        },

        96: {
            icon: "⛈️",
            description: "Thunderstorm"
        },

        99: {
            icon: "⛈️",
            description: "Heavy Thunderstorm"
        }

    };


    return (
        weatherCodes[code] || {

            icon: "🌡️",

            description: "Unknown Weather"

        }
    );

}


// ============================================
// FORMAT DATE
// ============================================

function formatDate(dateString) {

    const date =
        new Date(dateString);


    return date.toLocaleDateString(
        "en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short"
        }
    );

}


// ============================================
// UPDATE DATE & TIME
// ============================================

function updateDateTime() {

    const now =
        new Date();


    currentDate.textContent =
        now.toLocaleDateString(
            "en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long"
            }
        );


    currentTime.textContent =
        now.toLocaleTimeString(
            "en-IN", {
                hour: "2-digit",
                minute: "2-digit"
            }
        );

}


// ============================================
// LOADING START
// ============================================

function startLoading() {

    searchBtn.classList.add(
        "loading"
    );


    searchBtn.disabled = true;


    searchBtn.textContent =
        "Loading";


    showMessage(
        "Getting latest weather..."
    );

}


// ============================================
// LOADING STOP
// ============================================

function stopLoading() {

    searchBtn.classList.remove(
        "loading"
    );


    searchBtn.disabled = false;


    searchBtn.textContent =
        "Search";

}


// ============================================
// SHOW MESSAGE
// ============================================

function showMessage(text) {

    message.textContent =
        text;

}


// ============================================
// HIDE WEATHER
// ============================================

function hideWeather() {

    currentWeather.classList.add(
        "hidden"
    );


    forecastSection.classList.add(
        "hidden"
    );

}