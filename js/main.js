// ==================================
// WEATHERSPHERE - MAIN JAVASCRIPT
// ==================================
import {
    getTemperatureUnit,
    setTemperatureUnit
} from "./temperature.js";

import {
    searchLocations,
    getWeatherForLocation,
    getAirQualityForLocation
} from "./weather.js";

import {
    displayWeather,
    displayLocationOptions,
    showLoading,
    showError
} from "./ui.js";


// ==================================
// DOM ELEMENTS
// ==================================
const celsiusButton = document.querySelector("#celsiusButton");
const fahrenheitButton = document.querySelector("#fahrenheitButton");

let currentWeatherLocation = null;
let currentWeatherData = null;
let currentAirQualityData = null;
const searchForm = document.querySelector("#searchForm");
const cityInput = document.querySelector("#cityInput");
const searchButton = document.querySelector("#searchButton");

const savedCitiesContainer = document.querySelector("#savedCities");
const recentCitiesContainer = document.querySelector("#recentCities");


// ==================================
// STORAGE CONFIGURATION
// ==================================

const SAVED_CITIES_KEY = "weatherSphere_savedCities";
const RECENT_CITIES_KEY = "weatherSphere_recentCities";

const MAX_RECENT_CITIES = 5;

let currentLocation = null;


// ==================================
// LOCAL STORAGE HELPERS
// ==================================

function getStoredCities(key) {

    try {

        const data = JSON.parse(localStorage.getItem(key));

        return Array.isArray(data) ? data : [];

    } catch (error) {

        console.error("Storage reading error:", error);

        return [];

    }

}


function saveStoredCities(key, cities) {

    try {

        localStorage.setItem(key, JSON.stringify(cities));

    } catch (error) {

        console.error("Storage saving error:", error);

        showError("Unable to save city information in this browser.");

    }

}


// ==================================
// CITY IDENTIFICATION
// ==================================

function getCityId(location) {

    return `${Number(location.latitude).toFixed(3)},${Number(location.longitude).toFixed(3)}`;

}


function isSameCity(city1, city2) {

    return getCityId(city1) === getCityId(city2);

}


// ==================================
// CREATE CITY BUTTON
// ==================================

function createCityButton(text, className, onClick) {

    const button = document.createElement("button");

    button.type = "button";
    button.className = className;
    button.textContent = text;

    button.addEventListener("click", onClick);

    return button;

}


// ==================================
// RENDER SAVED CITIES
// ==================================

function renderSavedCities() {

    const savedCities = getStoredCities(SAVED_CITIES_KEY);

    savedCitiesContainer.replaceChildren();

    if (savedCities.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "city-empty";
        emptyMessage.textContent = "No saved cities yet.";

        savedCitiesContainer.appendChild(emptyMessage);

        return;

    }

    savedCities.forEach(city => {

        const item = document.createElement("div");

        item.className = "city-item";

        const loadButton = createCityButton(
            `${city.name}, ${city.country}`,
            "city-load-button",
            () => loadSelectedLocation(city)
        );

        const removeButton = createCityButton(
            "×",
            "city-remove-button",
            () => removeSavedCity(city)
        );

        item.append(loadButton, removeButton);

        savedCitiesContainer.appendChild(item);

    });

}


// ==================================
// RENDER RECENT SEARCHES
// ==================================

function renderRecentCities() {

    const recentCities = getStoredCities(RECENT_CITIES_KEY);

    recentCitiesContainer.replaceChildren();

    if (recentCities.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "city-empty";
        emptyMessage.textContent = "Your recent searches will appear here.";

        recentCitiesContainer.appendChild(emptyMessage);

        return;

    }

    recentCities.forEach(city => {

        const button = createCityButton(
            `${city.name}, ${city.country}`,
            "recent-city-button",
            () => loadSelectedLocation(city)
        );

        recentCitiesContainer.appendChild(button);

    });

}


// ==================================
// RENDER ALL CITY TOOLS
// ==================================

function renderCityTools() {

    renderSavedCities();

    renderRecentCities();

}


// ==================================
// SAVE CURRENT CITY
// ==================================

function toggleSavedCity() {

    if (!currentLocation) return;

    const savedCities = getStoredCities(SAVED_CITIES_KEY);

    const alreadySaved = savedCities.some(
        city => isSameCity(city, currentLocation)
    );

    if (alreadySaved) {

        const updatedCities = savedCities.filter(
            city => !isSameCity(city, currentLocation)
        );

        saveStoredCities(SAVED_CITIES_KEY, updatedCities);

    } else {

        savedCities.unshift(currentLocation);

        saveStoredCities(SAVED_CITIES_KEY, savedCities);

    }

    renderCityTools();

    renderSaveButton();

}


// ==================================
// REMOVE SAVED CITY
// ==================================

function removeSavedCity(city) {

    const savedCities = getStoredCities(SAVED_CITIES_KEY);

    const updatedCities = savedCities.filter(
        savedCity => !isSameCity(savedCity, city)
    );

    saveStoredCities(SAVED_CITIES_KEY, updatedCities);

    renderCityTools();

    renderSaveButton();

}


// ==================================
// SAVE RECENT SEARCH
// ==================================

function addRecentCity(location) {

    let recentCities = getStoredCities(RECENT_CITIES_KEY);

    recentCities = recentCities.filter(
        city => !isSameCity(city, location)
    );

    recentCities.unshift(location);

    recentCities = recentCities.slice(0, MAX_RECENT_CITIES);

    saveStoredCities(RECENT_CITIES_KEY, recentCities);

    renderRecentCities();

}


// ==================================
// SAVE BUTTON
// ==================================

function renderSaveButton() {

    if (!currentLocation) return;

    const savedCities = getStoredCities(SAVED_CITIES_KEY);

    const alreadySaved = savedCities.some(
        city => isSameCity(city, currentLocation)
    );

    let saveButton = document.querySelector("#saveCityButton");

    if (!saveButton) {

        saveButton = document.createElement("button");

        saveButton.id = "saveCityButton";
        saveButton.type = "button";
        saveButton.className = "save-city-button";

        const weatherSection = document.querySelector("#weatherSection");

        weatherSection.prepend(saveButton);

        saveButton.addEventListener("click", toggleSavedCity);

    }

    saveButton.textContent = alreadySaved
        ? "★ Remove from Saved Cities"
        : "☆ Save This City";

}


// ==================================
// LOAD WEATHER FOR SELECTED CITY
// ==================================

async function loadSelectedLocation(location) {

    showLoading();

    try {

        const result = await getWeatherForLocation(location);
        // Fetch air quality data separately

        currentAirQualityData = null;

        try {

            const airQualityResult = await getAirQualityForLocation(
                result.location
            );

            currentAirQualityData = airQualityResult.airQualityData;

            console.log("Air Quality Data:", currentAirQualityData);

        } catch (error) {

            console.error("Air quality fetch failed:", error);

        }
        currentWeatherLocation = result.location;
        currentWeatherData = result.weatherData;

        currentLocation = result.location;

        displayWeather(
            result.location,
            result.weatherData,
            currentAirQualityData
        );

        addRecentCity(result.location);

        renderSaveButton();

        console.log("Selected location:", result.location);

        console.log("Weather data:", result.weatherData);

    } catch (error) {

        console.error("WeatherSphere Error:", error);

        showError(error.message);

    }

}


// ==================================
// HANDLE CITY SEARCH
// ==================================

async function handleSearch(event) {

    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (cityName.length < 2) {

        showError("Please enter a city name with at least 2 characters.");

        return;

    }

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";

    showLoading();

    try {

        const locations = await searchLocations(cityName);

        if (locations.length === 0) {

            throw new Error("City not found. Please check the spelling.");

        }

        if (locations.length === 1) {

            await loadSelectedLocation(locations[0]);

        } else {

            displayLocationOptions(
                locations,
                loadSelectedLocation
            );

        }

    } catch (error) {

        console.error("WeatherSphere Error:", error);

        showError(error.message);

    } finally {

        searchButton.disabled = false;
        searchButton.textContent = "Search";

    }

}


// ==================================
// EVENT LISTENERS
// ==================================

searchForm.addEventListener("submit", handleSearch);


// ==================================
// INITIALIZE APPLICATION
// ==================================

function initializeApp() {

    renderCityTools();

    console.log("WeatherSphere initialized successfully!");

}

initializeApp();

function updateTemperatureUnit(unit) {
    setTemperatureUnit(unit);

    celsiusButton.classList.toggle("active", unit === "C");
    fahrenheitButton.classList.toggle("active", unit === "F");

    if (currentWeatherLocation && currentWeatherData) {
        displayWeather(
            currentWeatherLocation,
            currentWeatherData,
            currentAirQualityData
        );
        renderSaveButton();
    }
}

celsiusButton.addEventListener("click", () => {
    updateTemperatureUnit("C");
});

fahrenheitButton.addEventListener("click", () => {
    updateTemperatureUnit("F");
});

const initialUnit = getTemperatureUnit();

celsiusButton.classList.toggle("active", initialUnit === "C");
fahrenheitButton.classList.toggle("active", initialUnit === "F");