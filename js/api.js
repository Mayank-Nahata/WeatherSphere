const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

export async function searchCity(cityName) {

    const url = new URL(GEOCODING_API);

    url.search = new URLSearchParams({
        name: cityName,
        count: 5,
        language: "en"
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search for this city.");
    }

    const data = await response.json();

    return data.results || [];

}


export async function fetchWeather(latitude, longitude) {

    const url = new URL(WEATHER_API);

    url.search = new URLSearchParams({

        latitude: latitude,
        longitude: longitude,

        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "precipitation",
            "weather_code",
            "wind_speed_10m",
            "uv_index",
            "wind_direction_10m"
        ].join(","),

        hourly: [
            "temperature_2m",
            "precipitation_probability",
            "weather_code"
        ].join(","),

        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "precipitation_probability_max",
            "precipitation_sum",
            "sunrise",
            "sunset"
        ].join(","),

        forecast_days: 7,

        timezone: "auto"

    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    const data = await response.json();

    if (!data.current || !data.hourly || !data.daily) {
        throw new Error("Weather forecast information is unavailable.");
    }

    return data;

}
// ==================================
// AIR QUALITY API
// ==================================

const AIR_QUALITY_API =
    "https://air-quality-api.open-meteo.com/v1/air-quality";


export async function fetchAirQuality(latitude, longitude) {

    const url = new URL(AIR_QUALITY_API);

    url.search = new URLSearchParams({

        latitude: latitude,
        longitude: longitude,

        current: [
            "us_aqi",
            "european_aqi",
            "pm2_5",
            "pm10"
        ].join(","),

        timezone: "auto"

    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch air quality data.");
    }

    const data = await response.json();

    if (!data.current) {
        throw new Error("Air quality information is unavailable.");
    }

    return data;

}