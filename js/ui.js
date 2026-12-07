// ==================================
// WEATHERSPHERE - USER INTERFACE
// ==================================

import {
    renderHourlyTemperatureChart,
    renderDailyTemperatureChart,
    destroyWeatherCharts
} from "./charts.js";

import {
    getWeatherDescription,
    getWeatherIcon
} from "./weather.js";

import {
    getTemperatureUnit,
    formatTemperature
} from "./temperature.js";


// ==================================
// DOM ELEMENT
// ==================================

const weatherSection = document.querySelector("#weatherSection");


// ==================================
// LOADING MESSAGE
// ==================================

export function showLoading() {

    weatherSection.innerHTML = `
        <div class="empty-state">
            <div class="weather-icon">⏳</div>
            <h3>Fetching weather data...</h3>
            <p>Please wait while we contact the weather service.</p>
        </div>
    `;

}


// ==================================
// ERROR MESSAGE
// ==================================

export function showError(message) {

    weatherSection.replaceChildren();

    const container = document.createElement("div");
    container.className = "empty-state";

    const heading = createElement(
        "h3",
        "",
        "Unable to get weather"
    );

    const paragraph = createElement("p", "", message);

    container.append(heading, paragraph);

    weatherSection.appendChild(container);

}


// ==================================
// HELPER: CREATE ELEMENT
// ==================================

function createElement(tag, className, text) {

    const element = document.createElement(tag);

    element.className = className;

    element.textContent = text;

    return element;

}


// ==================================
// FORMAT HOUR
// ==================================

function formatHour(dateTime) {

    const time = dateTime.split("T")[1];

    const [hours, minutes] = time.split(":");

    const hour = Number(hours);

    const period = hour >= 12 ? "PM" : "AM";

    const displayHour = hour % 12 || 12;

    return `${displayHour}:${minutes} ${period}`;

}


// ==================================
// FORMAT DAY
// ==================================

function formatDay(dateString) {

    const [year, month, day] = dateString.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-US", {
        weekday: "short"
    });

}


// ==================================
// CURRENT WEATHER CARD
// ==================================

function createCurrentWeather(location, weatherData, unit) {

    const current = weatherData.current;
    const units = weatherData.current_units;

    const card = createElement("section", "current-weather");

    const locationName = createElement(
        "h2",
        "weather-location",
        `${location.name}, ${location.country}`
    );

    const temperature = createElement(
        "h1",
        "current-temperature",
        formatTemperature(current.temperature_2m, unit)
    );

    const description = createElement(
        "p",
        "weather-description",
        getWeatherDescription(current.weather_code)
    );

    const icon = createElement(
        "div",
        "weather-icon",
        getWeatherIcon(current.weather_code)
    );

    const detailsGrid = createElement("div", "weather-details-grid");

    const details = [
        {
            icon: "🌡️",
            title: "Feels Like",
            value: formatTemperature(current.apparent_temperature, unit)
        },
        {
            icon: "💧",
            title: "Humidity",
            value: `${current.relative_humidity_2m}${units.relative_humidity_2m}`
        },
        {
            icon: "💨",
            title: "Wind Speed",
            value: `${current.wind_speed_10m} ${units.wind_speed_10m}`
        },
        {
            icon: "🌧️",
            title: "Precipitation",
            value: `${current.precipitation} ${units.precipitation}`
        }
    ];

    details.forEach(detail => {

        const item = createElement("div", "weather-detail-card");

        const detailIcon = createElement("span", "detail-icon", detail.icon);

        const detailTitle = createElement("p", "detail-title", detail.title);

        const detailValue = createElement("h3", "detail-value", detail.value);

        item.append(detailIcon, detailTitle, detailValue);

        detailsGrid.appendChild(item);

    });

    card.append(
        locationName,
        icon,
        temperature,
        description,
        detailsGrid
    );

    return card;

}


// ==================================
// UV INDEX LEVEL
// ==================================

function getUVLevel(uvIndex) {

    if (uvIndex <= 2) return "Low";

    if (uvIndex <= 5) return "Moderate";

    if (uvIndex <= 7) return "High";

    if (uvIndex <= 10) return "Very High";

    return "Extreme";

}


// ==================================
// WIND DIRECTION
// ==================================

function getWindDirection(degrees) {

    const directions = [
        "N", "NNE", "NE", "ENE",
        "E", "ESE", "SE", "SSE",
        "S", "SSW", "SW", "WSW",
        "W", "WNW", "NW", "NNW"
    ];

    const index = Math.round(degrees / 22.5) % 16;

    return directions[index];

}


// ==================================
// FORMAT SUNRISE / SUNSET
// ==================================

function formatLocalTime(dateTime) {

    if (!dateTime) return "Unavailable";

    return formatHour(dateTime);

}


// ==================================
// WEATHER INSIGHTS
// ==================================

function createWeatherInsights(weatherData) {

    const current = weatherData.current;
    const daily = weatherData.daily;
    const units = weatherData.current_units;

    const section = createElement(
        "section",
        "forecast-section"
    );

    const heading = createElement(
        "h2",
        "forecast-heading",
        "Weather Insights"
    );

    const description = createElement(
        "p",
        "forecast-description",
        "More details about your current weather conditions"
    );

    const grid = createElement(
        "div",
        "weather-details-grid"
    );

    // UV INDEX

    const uvIndex = current.uv_index;

    const uvCard = {
        icon: "☀️",
        title: "UV Index",
        value: uvIndex == null
            ? "Unavailable"
            : `${uvIndex} - ${getUVLevel(uvIndex)}`
    };


    // WIND DIRECTION

    const windDegrees = current.wind_direction_10m;

    const windCard = {
        icon: "🧭",
        title: "Wind Direction",
        value: windDegrees == null
            ? "Unavailable"
            : `${getWindDirection(windDegrees)} (${windDegrees}${units.wind_direction_10m})`
    };


    // SUNRISE

    const sunriseCard = {
        icon: "🌅",
        title: "Sunrise",
        value: formatLocalTime(daily.sunrise?.[0])
    };


    // SUNSET

    const sunsetCard = {
        icon: "🌇",
        title: "Sunset",
        value: formatLocalTime(daily.sunset?.[0])
    };


    // CREATE ALL FOUR CARDS

    const insights = [
        uvCard,
        windCard,
        sunriseCard,
        sunsetCard
    ];

    insights.forEach(insight => {

        const card = createElement(
            "div",
            "weather-detail-card"
        );

        const icon = createElement(
            "span",
            "detail-icon",
            insight.icon
        );

        const title = createElement(
            "p",
            "detail-title",
            insight.title
        );

        const value = createElement(
            "h3",
            "detail-value",
            insight.value
        );

        card.append(icon, title, value);

        grid.appendChild(card);

    });

    section.append(heading, description, grid);

    return section;

}

// ==================================
// AIR QUALITY MONITORING
// ==================================

function getUSAQILevel(aqi) {

    if (aqi <= 50) return "Good";
    if (aqi <= 100) return "Moderate";
    if (aqi <= 150) return "Unhealthy for Sensitive Groups";
    if (aqi <= 200) return "Unhealthy";
    if (aqi <= 300) return "Very Unhealthy";

    return "Hazardous";

}


function createAirQualitySection(airQualityData) {

    const section = createElement(
        "section",
        "forecast-section"
    );

    const heading = createElement(
        "h2",
        "forecast-heading",
        "Air Quality"
    );

    const description = createElement(
        "p",
        "forecast-description",
        "Live air quality measurements for your selected location"
    );

    const grid = createElement(
        "div",
        "weather-details-grid"
    );

    const current = airQualityData?.current;
    const units = airQualityData?.current_units;

    const usAQI = current?.us_aqi;
    const europeanAQI = current?.european_aqi;
    const pm25 = current?.pm2_5;
    const pm10 = current?.pm10;

    const cards = [
        {
            icon: "🌍",
            title: "US AQI",
            value: usAQI == null
                ? "Unavailable"
                : `${usAQI} - ${getUSAQILevel(usAQI)}`
        },
        {
            icon: "🇪🇺",
            title: "European AQI",
            value: europeanAQI == null
                ? "Unavailable"
                : europeanAQI
        },
        {
            icon: "🔬",
            title: "PM2.5",
            value: pm25 == null
                ? "Unavailable"
                : `${pm25} ${units?.pm2_5 ?? ""}`
        },
        {
            icon: "🌫️",
            title: "PM10",
            value: pm10 == null
                ? "Unavailable"
                : `${pm10} ${units?.pm10 ?? ""}`
        }
    ];

    cards.forEach(item => {

        const card = createElement(
            "div",
            "weather-detail-card"
        );

        const icon = createElement(
            "span",
            "detail-icon",
            item.icon
        );

        const title = createElement(
            "p",
            "detail-title",
            item.title
        );

        const value = createElement(
            "h3",
            "detail-value",
            String(item.value)
        );

        card.append(icon, title, value);

        grid.appendChild(card);

    });

    section.append(heading, description, grid);

    return section;

}

// ==================================
// HOURLY FORECAST
// ==================================

function createHourlyForecast(weatherData, unit) {

    const hourly = weatherData.hourly;

    const units = weatherData.hourly_units;

    const currentTime = weatherData.current.time;

    const section = createElement(
        "section",
        "forecast-section",
        ""
    );

    const heading = createElement(
        "h2",
        "forecast-heading",
        "24-Hour Forecast"
    );

    const description = createElement(
        "p",
        "forecast-description",
        "Weather conditions for the upcoming hours"
    );

    const container = createElement(
        "div",
        "hourly-container",
        ""
    );

    const startIndex = hourly.time.findIndex(
        time => time >= currentTime
    );

    if (startIndex === -1) {
        return section;
    }

    for (
        let i = startIndex;
        i < Math.min(startIndex + 24, hourly.time.length);
        i++
    ) {

        const card = createElement(
            "div",
            "hourly-card",
            ""
        );

        const time = createElement(
            "p",
            "hourly-time",
            formatHour(hourly.time[i])
        );

        const icon = createElement(
            "div",
            "hourly-icon",
            getWeatherIcon(hourly.weather_code[i])
        );

        const temperature = createElement(
            "h3",
            "hourly-temperature",
            formatTemperature(hourly.temperature_2m[i], unit)
        );

        const rain = createElement(
            "p",
            "hourly-rain",
            `Rain: ${hourly.precipitation_probability[i] ?? "--"}${units.precipitation_probability}`
        );

        card.append(time, icon, temperature, rain);

        container.appendChild(card);

    }

    section.append(heading, description, container);

    return section;

}


// ==================================
// 7-DAY FORECAST
// ==================================

function createDailyForecast(weatherData, unit) {

    const daily = weatherData.daily;

    const units = weatherData.daily_units;

    const section = createElement(
        "section",
        "forecast-section",
        ""
    );

    const heading = createElement(
        "h2",
        "forecast-heading",
        "7-Day Forecast"
    );

    const description = createElement(
        "p",
        "forecast-description",
        "Your weather outlook for the next seven days"
    );

    const container = createElement(
        "div",
        "daily-container",
        ""
    );

    daily.time.forEach((date, index) => {

        const card = createElement(
            "div",
            "daily-card",
            ""
        );

        const day = createElement(
            "h3",
            "daily-day",
            index === 0 ? "Today" : formatDay(date)
        );

        const icon = createElement(
            "div",
            "daily-icon",
            getWeatherIcon(daily.weather_code[index])
        );

        const condition = createElement(
            "p",
            "daily-condition",
            getWeatherDescription(daily.weather_code[index])
        );

        const temperatures = createElement(
            "div",
            "daily-temperatures",
            ""
        );

        const max = createElement(
            "span",
            "daily-max",
            formatTemperature(daily.temperature_2m_max[index], unit)
        );

        const min = createElement(
            "span",
            "daily-min",
            formatTemperature(daily.temperature_2m_min[index], unit)
        );

        temperatures.append(max, min);

        const rain = createElement(
            "p",
            "daily-rain",
            `Rain: ${daily.precipitation_probability_max[index] ?? "--"}${units.precipitation_probability_max}`
        );

        card.append(
            day,
            icon,
            condition,
            temperatures,
            rain
        );

        container.appendChild(card);

    });

    section.append(heading, description, container);

    return section;

}


// ==================================
// CREATE CHART SECTION
// ==================================

function createChartSection(title, description, canvasId) {

    const section = createElement("section", "chart-section");

    const heading = createElement("h2", "chart-heading", title);

    const subtitle = createElement("p", "chart-description", description);

    const chartContainer = createElement("div", "chart-container");

    const canvas = document.createElement("canvas");

    canvas.id = canvasId;

    chartContainer.appendChild(canvas);

    section.append(heading, subtitle, chartContainer);

    return section;

}


// ==================================
// DISPLAY ALL WEATHER INFORMATION
// ==================================

export function displayWeather(location, weatherData, airQualityData = null) {

    destroyWeatherCharts();

    const unit = getTemperatureUnit();

    const currentWeather = createCurrentWeather(
        location,
        weatherData,
        unit
    );

    const weatherInsights = createWeatherInsights(weatherData);
    const airQualitySection = createAirQualitySection(airQualityData);
    const hourlyForecast = createHourlyForecast(
        weatherData,
        unit
    );

    const dailyForecast = createDailyForecast(
        weatherData,
        unit
    );

    const precipitationForecast = createPrecipitationForecast(weatherData);

    const hourlyChartSection = createChartSection(
        "24-Hour Temperature Trend",
        "Explore how the temperature is expected to change over the next 24 hours.",
        "hourlyTemperatureChart"
    );

    const dailyChartSection = createChartSection(
        "7-Day Temperature Trend",
        "Compare the expected maximum and minimum temperatures for the next seven days.",
        "dailyTemperatureChart"
    );

    const lastUpdated = createLastUpdated(weatherData);

    weatherSection.replaceChildren(
        currentWeather,
        weatherInsights,
        airQualitySection,
        precipitationForecast,
        hourlyForecast,
        dailyForecast,
        hourlyChartSection,
        dailyChartSection,
        lastUpdated
    );


    renderHourlyTemperatureChart(weatherData, unit);

    renderDailyTemperatureChart(weatherData, unit);

}


// ==================================
// DISPLAY LOCATION SEARCH RESULTS
// ==================================

export function displayLocationOptions(locations, onSelect) {

    const section = createElement(
        "section",
        "location-results",
        ""
    );

    const heading = createElement(
        "h2",
        "location-results-heading",
        "Choose your location"
    );

    const description = createElement(
        "p",
        "location-results-description",
        "We found multiple matching locations. Select the correct one."
    );

    const container = createElement(
        "div",
        "location-results-container",
        ""
    );

    locations.forEach(location => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "location-option";

        const name = createElement(
            "span",
            "location-option-name",
            location.name
        );

        const details = createElement(
            "span",
            "location-option-details",
            [
                location.admin1,
                location.country
            ].filter(Boolean).join(", ")
        );

        const arrow = createElement(
            "span",
            "location-option-arrow",
            "→"
        );

        button.append(name, details, arrow);

        button.addEventListener("click", () => {

            onSelect(location);

        });

        container.appendChild(button);

    });

    section.append(heading, description, container);

    weatherSection.replaceChildren(section);

}


// ==================================
// HOURLY PRECIPITATION PROBABILITY
// ==================================

function createPrecipitationForecast(weatherData) {

    const hourly = weatherData.hourly;
    const currentTime = weatherData.current.time;

    const startIndex = hourly.time.findIndex(
        time => time >= currentTime
    );

    if (startIndex === -1) {
        return createElement(
            "p",
            "forecast-error",
            "Precipitation data unavailable."
        );
    }

    const section = createElement("section", "precipitation-section");

    const heading = createElement(
        "h2",
        "section-heading",
        "Rain Probability"
    );

    const description = createElement(
        "p",
        "section-description",
        "Chance of precipitation during the next 24 hours."
    );

    const grid = createElement("div", "precipitation-grid");

    const times = hourly.time.slice(startIndex, startIndex + 24);

    const probabilities = hourly.precipitation_probability.slice(
        startIndex,
        startIndex + 24
    );

    times.forEach((time, index) => {

        const item = createElement("div", "precipitation-item");

        const hour = createElement(
            "p",
            "precipitation-hour",
            formatHour(time)
        );

        const icon = createElement(
            "span",
            "precipitation-icon",
            getWeatherIcon(hourly.weather_code[startIndex + index])
        );

        const probability = probabilities[index];

        const percentage = createElement(
            "strong",
            "precipitation-value",
            probability === null ? "N/A" : `${probability}%`
        );

        item.append(hour, icon, percentage);

        grid.appendChild(item);

    });

    section.append(heading, description, grid);

    return section;

}


// ==================================
// LAST UPDATED TIMESTAMP
// ==================================

function createLastUpdated(weatherData) {

    const timestamp = new Date(weatherData.current.time);

    const formattedTime = timestamp.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: weatherData.timezone
    });

    return createElement(
        "p",
        "last-updated",
        `Weather data timestamp: ${formattedTime}`
    );

}