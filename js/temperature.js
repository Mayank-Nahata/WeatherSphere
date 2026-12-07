// ==================================
// WEATHERSPHERE - TEMPERATURE SYSTEM
// ==================================

const TEMPERATURE_UNIT_KEY = "weatherSphere_temperatureUnit";


// ==================================
// GET CURRENT TEMPERATURE UNIT
// ==================================

export function getTemperatureUnit() {

    const savedUnit = localStorage.getItem(TEMPERATURE_UNIT_KEY);

    return savedUnit === "F" ? "F" : "C";

}


// ==================================
// SAVE TEMPERATURE UNIT
// ==================================

export function setTemperatureUnit(unit) {

    if (unit !== "C" && unit !== "F") return;

    localStorage.setItem(TEMPERATURE_UNIT_KEY, unit);

}


// ==================================
// CONVERT TEMPERATURE
// ==================================

export function convertTemperature(celsius, unit) {

    if (celsius === null || celsius === undefined) {
        return null;
    }

    if (unit === "F") {

        return (celsius * 9 / 5) + 32;

    }

    return celsius;

}


// ==================================
// FORMAT TEMPERATURE
// ==================================

export function formatTemperature(celsius, unit) {

    const converted = convertTemperature(celsius, unit);

    if (converted === null) return "--";

    return `${Math.round(converted)}°${unit}`;

}