// ==================================
// WEATHERSPHERE - WEATHER LOGIC
// ==================================

import {
    searchCity,
    fetchWeather,
    fetchAirQuality
} from "./api.js";

// ==================================
// SEARCH FOR MATCHING LOCATIONS
// ==================================

export async function searchLocations(cityName) {

    const locations = await searchCity(cityName);

    return locations;

}


// ==================================
// GET WEATHER FOR SELECTED LOCATION
// ==================================

export async function getWeatherForLocation(location) {

    const weatherData = await fetchWeather(
        location.latitude,
        location.longitude
    );

    return {
        location,
        weatherData
    };

}


// ==================================
// WEATHER CODE DESCRIPTIONS
// ==================================

export function getWeatherDescription(code) {

    if (code === 0) return "Clear sky";
    if (code === 1) return "Mainly clear";
    if (code === 2) return "Partly cloudy";
    if (code === 3) return "Overcast";

    if ([45, 48].includes(code)) return "Foggy";

    if ([51, 53, 55, 56, 57].includes(code)) {
        return "Drizzle";
    }

    if ([61, 63, 65, 66, 67].includes(code)) {
        return "Rainy";
    }

    if ([71, 73, 75, 77].includes(code)) {
        return "Snowy";
    }

    if ([80, 81, 82].includes(code)) {
        return "Rain showers";
    }

    if ([85, 86].includes(code)) {
        return "Snow showers";
    }

    if ([95, 96, 99].includes(code)) {
        return "Thunderstorm";
    }

    return "Weather conditions unavailable";

}


// ==================================
// WEATHER ICONS
// ==================================

export function getWeatherIcon(code) {

    if (code === 0) return "☀️";

    if ([1, 2].includes(code)) return "🌤️";

    if (code === 3) return "☁️";

    if ([45, 48].includes(code)) return "🌫️";

    if ([51, 53, 55, 56, 57].includes(code)) {
        return "🌦️";
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return "🌧️";
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return "❄️";
    }

    if ([95, 96, 99].includes(code)) {
        return "⛈️";
    }

    return "🌡️";

}
// ==================================
// GET AIR QUALITY FOR LOCATION
// ==================================

export async function getAirQualityForLocation(location) {

    const airQualityData = await fetchAirQuality(
        location.latitude,
        location.longitude
    );

    return {
        location,
        airQualityData
    };

}