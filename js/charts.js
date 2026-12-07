// ==================================
// WEATHERSPHERE - CHART MANAGEMENT
// ==================================

import { convertTemperature } from "./temperature.js";

let hourlyChart = null;
let dailyChart = null;


// ==================================
// DESTROY PREVIOUS CHARTS
// ==================================

export function destroyWeatherCharts() {

    if (hourlyChart) {
        hourlyChart.destroy();
        hourlyChart = null;
    }

    if (dailyChart) {
        dailyChart.destroy();
        dailyChart = null;
    }

}


// ==================================
// FORMAT CHART LABELS
// ==================================

function formatChartHour(dateTime) {

    const time = dateTime.split("T")[1];

    const [hours, minutes] = time.split(":");

    const hour = Number(hours);

    const period = hour >= 12 ? "PM" : "AM";

    return `${hour % 12 || 12} ${period}`;

}


function formatChartDay(dateString) {

    const [year, month, day] = dateString.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-US", {
        weekday: "short"
    });

}


// ==================================
// COMMON CHART CONFIGURATION
// ==================================

function getChartOptions(unit) {

    const symbol = unit === "F" ? "°F" : "°C";

    return {

        responsive: true,

        maintainAspectRatio: false,

        interaction: {
            intersect: false,
            mode: "index"
        },

        plugins: {

            legend: {
                labels: {
                    color: "#cbd5e1",
                    usePointStyle: true,
                    padding: 20
                }
            },

            tooltip: {

                backgroundColor: "#0b1120",
                titleColor: "#ffffff",
                bodyColor: "#cbd5e1",
                borderColor: "#334155",
                borderWidth: 1,

                callbacks: {

                    label: function(context) {

                        return `${context.dataset.label}: ${Math.round(context.parsed.y)}${symbol}`;

                    }

                }

            }

        },

        scales: {

            x: {

                ticks: {
                    color: "#94a3b8",
                    maxRotation: 0,
                    autoSkip: true
                },

                grid: {
                    color: "rgba(148, 163, 184, 0.08)"
                }

            },

            y: {

                ticks: {

                    color: "#94a3b8",

                    callback: function(value) {
                        return `${value}${symbol}`;
                    }

                },

                grid: {
                    color: "rgba(148, 163, 184, 0.12)"
                }

            }

        }

    };

}


// ==================================
// 24-HOUR TEMPERATURE CHART
// ==================================

export function renderHourlyTemperatureChart(weatherData, unit = "C") {

    if (typeof window.Chart === "undefined") {
        console.error("Chart.js library could not be loaded.");
        return;
    }

    const hourly = weatherData.hourly;

    const currentTime = weatherData.current.time;

    const startIndex = hourly.time.findIndex(
        time => time >= currentTime
    );

    if (startIndex === -1) {
        console.error("Hourly forecast data is unavailable.");
        return;
    }

    const times = hourly.time.slice(startIndex, startIndex + 24);

    const temperatures = hourly.temperature_2m
        .slice(startIndex, startIndex + 24)
        .map(value => convertTemperature(value, unit));

    const labels = times.map(formatChartHour);

    const canvas = document.querySelector("#hourlyTemperatureChart");

    if (!canvas) return;

    hourlyChart = new window.Chart(canvas, {

        type: "line",

        data: {

            labels: labels,

            datasets: [{

                label: "Temperature",

                data: temperatures,

                borderColor: "#38bdf8",

                backgroundColor: "rgba(56, 189, 248, 0.12)",

                borderWidth: 3,

                fill: true,

                tension: 0.4,

                pointRadius: 3,

                pointHoverRadius: 7,

                pointBackgroundColor: "#38bdf8"

            }]

        },

        options: getChartOptions(unit)

    });

}


// ==================================
// 7-DAY TEMPERATURE CHART
// ==================================

export function renderDailyTemperatureChart(weatherData, unit = "C") {

    if (typeof window.Chart === "undefined") {
        console.error("Chart.js library could not be loaded.");
        return;
    }

    const daily = weatherData.daily;

    const labels = daily.time.map(formatChartDay);

    const canvas = document.querySelector("#dailyTemperatureChart");

    if (!canvas) return;

    const maximumTemperatures = daily.temperature_2m_max.map(
        value => convertTemperature(value, unit)
    );

    const minimumTemperatures = daily.temperature_2m_min.map(
        value => convertTemperature(value, unit)
    );

    dailyChart = new window.Chart(canvas, {

        type: "line",

        data: {

            labels: labels,

            datasets: [

                {

                    label: "Maximum Temperature",

                    data: maximumTemperatures,

                    borderColor: "#fb923c",

                    backgroundColor: "rgba(251, 146, 60, 0.10)",

                    borderWidth: 3,

                    tension: 0.4,

                    pointRadius: 4,

                    pointHoverRadius: 7

                },

                {

                    label: "Minimum Temperature",

                    data: minimumTemperatures,

                    borderColor: "#38bdf8",

                    backgroundColor: "rgba(56, 189, 248, 0.10)",

                    borderWidth: 3,

                    tension: 0.4,

                    pointRadius: 4,

                    pointHoverRadius: 7

                }

            ]

        },

        options: getChartOptions(unit)

    });

}