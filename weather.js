
async function getWeather(location, lat, lon) {
    let latitude = lat;
    let longitude = lon;
    let locationName = location || "Selected Location";

    if (latitude === undefined || longitude === undefined) {
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Location search failed.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("Location not found.");
        }

        const place = geoData.results[0];

        latitude = place.latitude;
        longitude = place.longitude;
        locationName = [place.name, place.admin1, place.country]
            .filter(Boolean)
            .join(", ");
    }

    const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=auto`
    );

    if (!weatherResponse.ok) {
        throw new Error("Weather service unavailable.");
    }

    const weatherData = await weatherResponse.json();
    const current = weatherData.current;

    const conditions = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing Rime Fog",
        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Heavy Drizzle",
        61: "Light Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        71: "Light Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",
        80: "Rain Showers",
        81: "Moderate Rain Showers",
        82: "Heavy Rain Showers",
        95: "Thunderstorm"
    };

    return {
        location: locationName,
        latitude,
        longitude,
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        rain: current.precipitation,
        windSpeed: current.wind_speed_10m,
        condition: conditions[current.weather_code] || "Other Conditions",
        time: current.time
    };
}

module.exports = { getWeather };
