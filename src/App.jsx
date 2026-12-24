import { useState, useEffect, useCallback } from "react";

import "./App.css";

import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  CircularProgress,
  Paper,
  Alert,
  InputAdornment,
} from "@mui/material";

import SearchRounded from "@mui/icons-material/SearchRounded";
import LocationOnRounded from "@mui/icons-material/LocationOnRounded";
import WaterDropRounded from "@mui/icons-material/WaterDropRounded";
import AirRounded from "@mui/icons-material/AirRounded";
import ThermostatRounded from "@mui/icons-material/ThermostatRounded";
import WbSunnyRounded from "@mui/icons-material/WbSunnyRounded";


/* =====================================
   WEATHER CONDITION FUNCTION
===================================== */

function getWeatherInfo(code, isDay) {
  const weather = {
    0: {
      text: isDay ? "Clear Sky" : "Clear Night",
      icon: isDay ? "☀️" : "🌙",
    },
    1: { text: "Mainly Clear", icon: "🌤️" },
    2: { text: "Partly Cloudy", icon: "⛅" },
    3: { text: "Overcast", icon: "☁️" },
    45: { text: "Foggy", icon: "🌫️" },
    48: { text: "Foggy", icon: "🌫️" },
    51: { text: "Light Drizzle", icon: "🌦️" },
    53: { text: "Drizzle", icon: "🌦️" },
    55: { text: "Heavy Drizzle", icon: "🌧️" },
    61: { text: "Light Rain", icon: "🌧️" },
    63: { text: "Rainy", icon: "🌧️" },
    65: { text: "Heavy Rain", icon: "🌧️" },
    71: { text: "Light Snow", icon: "🌨️" },
    73: { text: "Snowy", icon: "❄️" },
    75: { text: "Heavy Snow", icon: "❄️" },
    80: { text: "Rain Showers", icon: "🌦️" },
    81: { text: "Rain Showers", icon: "🌧️" },
    82: { text: "Heavy Showers", icon: "⛈️" },
    95: { text: "Thunderstorm", icon: "⛈️" },
    96: { text: "Thunderstorm", icon: "⛈️" },
    99: { text: "Thunderstorm", icon: "⛈️" },
  };

  return weather[code] || {
    text: "Cloudy",
    icon: "☁️",
  };
}


/* =====================================
   WEATHER IMAGE FUNCTION
===================================== */

function getWeatherImage(current) {
  const code = current.weather_code;
  const temperature = current.temperature_2m;

  // Thunderstorm
  if ([95, 96, 99].includes(code)) {
    return {
      title: "Thunderstorm",
      image:
        "https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?auto=format&fit=crop&w=900&q=75",
    };
  }

  // Rainy weather
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return {
      title: "Rainy Weather",
      image:
        "https://images.unsplash.com/photo-1519692933481-e162a57d6721?auto=format&fit=crop&w=900&q=75",
    };
  }

  // Snowy weather
  if ([71, 73, 75].includes(code)) {
    return {
      title: "Snowy Weather",
      image:
        "https://plus.unsplash.com/premium_photo-1673195441581-e6a5d8266b06?q=80&w=869&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    };
  }

  // Hot weather
  if (temperature >= 30) {
    return {
      title: "Hot Weather",
      image:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=75",
    };
  }

  // Cold weather
  if (temperature <= 10) {
    return {
      title: "Cold Weather",
      image:
        "https://images.unsplash.com/photo-1519944159858-806d435dc86b?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    };
  }

  // Cloudy weather
  if ([2, 3, 45, 48].includes(code)) {
    return {
      title: "Cloudy Weather",
      image:
        "https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=900&q=75",
    };
  }

  // Default weather
  return {
    title: "Beautiful Weather",
    image:
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=900&q=75",
  };
}


/* =====================================
   MAIN APP COMPONENT
===================================== */

function App() {
  const [city, setCity] = useState("Kolkata");
  const [search, setSearch] = useState("Kolkata");

  const [weather, setWeather] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Track image loading errors
  const [imageError, setImageError] = useState(false);


  /* =====================================
     FETCH WEATHER DATA
  ===================================== */

  const getWeather = useCallback(async (cityName) => {

    if (!cityName.trim()) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");

    try {

      // Step 1: Get city coordinates

      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
      );

      if (!geoResponse.ok) {
        throw new Error("Unable to search for this city.");
      }

      const geoData = await geoResponse.json();

      const location = geoData.results?.[0];

      if (!location) {
        throw new Error("City not found. Try another city.");
      }


      // Step 2: Get weather using coordinates

      const params = new URLSearchParams({
        latitude: String(location.latitude),
        longitude: String(location.longitude),

        current:
          "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",

        timezone: "auto",
      });

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?${params}`
      );

      if (!weatherResponse.ok) {
        throw new Error("Unable to fetch weather data.");
      }

      const weatherData = await weatherResponse.json();

      if (!weatherData.current) {
        throw new Error("Weather information is unavailable.");
      }


      // Step 3: Update weather state

      setWeather({
        location,
        current: weatherData.current,
      });

      setCity(location.name);
      setSearch(location.name);

      // Reset image error for the new weather
      setImageError(false);

    } catch (err) {

      setError(err.message || "Something went wrong.");
      setWeather(null);

    } finally {

      setLoading(false);

    }

  }, []);


  /* =====================================
     LOAD DEFAULT WEATHER
  ===================================== */

  useEffect(() => {
    getWeather("Kolkata");
  }, [getWeather]);


  /* =====================================
     SEARCH HANDLER
  ===================================== */

  const handleSearch = (e) => {
    e.preventDefault();
    getWeather(search);
  };


  /* =====================================
     WEATHER DATA
  ===================================== */

  const current = weather?.current;

  const condition = current
    ? getWeatherInfo(
        current.weather_code,
        current.is_day
      )
    : null;

  // Calculate weather image only once
  const weatherScene = current
    ? getWeatherImage(current)
    : null;


  /* =====================================
     JSX
  ===================================== */

  return (

    <Box className="app-shell">

      {/* MAIN WEATHER CARD */}

      <Card
        elevation={0}
        className="weather-card"
      >

        <CardContent className="weather-card-content">


          {/* =====================================
              HEADER
          ===================================== */}

          <Stack
            className="weather-header"
            alignItems="center"
            spacing={1}
            mb={3}
          >

            <WbSunnyRounded className="weather-logo" />

            <Typography className="weather-title">
              Weather Widget
            </Typography>

            <Typography className="weather-subtitle">
              Check the weather anywhere
            </Typography>

          </Stack>


          {/* =====================================
              SEARCH FORM
          ===================================== */}

          <Box
            component="form"
            className="search-form"
            onSubmit={handleSearch}
          >

            <Stack direction="row" spacing={1}>

              <TextField
                className="search-input"
                fullWidth
                size="small"
                placeholder="Enter city name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRounded color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                variant="contained"
                className="search-button"
                disabled={loading}
              >
                Search
              </Button>

            </Stack>

          </Box>


          {/* =====================================
              LOADING
          ===================================== */}

          {loading && (

            <Stack
              className="loading-container"
              alignItems="center"
              mt={4}
            >

              <CircularProgress />

              <Typography className="loading-text">
                Loading weather...
              </Typography>

            </Stack>

          )}


          {/* =====================================
              ERROR
          ===================================== */}

          {error && !loading && (

            <Alert
              severity="error"
              className="weather-error"
            >
              {error}
            </Alert>

          )}


          {/* =====================================
              WEATHER INFORMATION
          ===================================== */}

          {current && !loading && condition && (

            <Box className="weather-info">


              {/* LOCATION */}

              <Stack
                className="location-container"
                direction="row"
                justifyContent="center"
                alignItems="center"
                spacing={0.5}
              >

                <LocationOnRounded className="location-icon" />

                <Typography className="location-name">
                  {city}, {weather.location.country}
                </Typography>

              </Stack>


              {/* =====================================
                  WEATHER IMAGE
              ===================================== */}

              {weatherScene && (

                <Box
                  className="weather-scene"
                  style={{
                    backgroundImage: imageError
                      ? "none"
                      : `linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.45)), url("${weatherScene.image}")`,
                  }}
                >

                  {!imageError && (

                    <img
                      src={weatherScene.image}
                      alt={weatherScene.title}
                      className="weather-scene-image"
                      loading="lazy"
                      onError={() => setImageError(true)}
                    />

                  )}

                  <div className="weather-scene-overlay">

                    <Typography className="weather-scene-title">
                      {weatherScene.title}
                    </Typography>

                    <Typography className="weather-scene-subtitle">
                      Experience the weather around you
                    </Typography>

                  </div>

                </Box>

              )}


              {/* WEATHER ICON */}

              <Typography
                component="div"
                className="weather-icon"
              >
                {condition.icon}
              </Typography>


              {/* TEMPERATURE */}

              <Typography className="temperature">
                {Math.round(current.temperature_2m)}°C
              </Typography>


              {/* WEATHER CONDITION */}

              <Typography className="weather-condition">
                {condition.text}
              </Typography>


              {/* FEELS LIKE */}

              <Stack
                className="feels-like"
                direction="row"
                justifyContent="center"
                alignItems="center"
                spacing={1}
              >

                <ThermostatRounded className="feels-icon" />

                <Typography className="feels-text">
                  Feels like {Math.round(current.apparent_temperature)}°C
                </Typography>

              </Stack>


              {/* =====================================
                  WEATHER DETAILS
              ===================================== */}

              <Stack
                className="weather-details"
                direction="row"
                spacing={2}
              >


                {/* HUMIDITY CARD */}

                <Paper
                  elevation={0}
                  className="weather-detail-card"
                >

                  <WaterDropRounded
                    className="detail-icon humidity-icon"
                  />

                  <Typography className="detail-label">
                    Humidity
                  </Typography>

                  <Typography className="detail-value">
                    {current.relative_humidity_2m}%
                  </Typography>

                </Paper>


                {/* WIND SPEED CARD */}

                <Paper
                  elevation={0}
                  className="weather-detail-card"
                >

                  <AirRounded
                    className="detail-icon wind-icon"
                  />

                  <Typography className="detail-label">
                    Wind Speed
                  </Typography>

                  <Typography className="detail-value">
                    {current.wind_speed_10m} km/h
                  </Typography>

                </Paper>

              </Stack>


              {/* =====================================
                  LOCAL TIME
              ===================================== */}

              <Typography className="local-time">
                Local time: {current.time?.replace("T", " ")}
              </Typography>

            </Box>

          )}

        </CardContent>

      </Card>

    </Box>

  );

}

export default App;