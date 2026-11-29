# WeatherNow

A live weather dashboard built with plain HTML, CSS, and JavaScript. It uses the browser Fetch API with `async`/`await`, dynamically injects weather data into the DOM, validates city searches, and displays accessible loading and error states.

## Run it on your computer

You do not need an API key.

### Option 1: Python (recommended)

1. Install Python 3 if it is not already installed.
2. Open a terminal in this folder.
3. Start a local web server:

```bash
python3 -m http.server 5500
```

On Windows, this may be:

```bash
py -m http.server 5500
```

4. Open [http://localhost:5500](http://localhost:5500) in your browser.
5. Stop the server with `Ctrl+C`.

### Option 2: VS Code Live Server

Open this folder in VS Code, install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

## Project files

- `index.html` — semantic page structure and dynamic render targets.
- `styles.css` — responsive editorial dashboard styling.
- `app.js` — geocoding, forecast fetching, validation, state handling, weather-code mapping, and DOM injection.
- `manus-routes.json` — the website route manifest.

## APIs used

- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) resolves a city name to coordinates.
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs) provides current conditions and a 5-day forecast.

Open-Meteo is used directly from the browser and does not require a private API key for this project. The app needs an internet connection to load live weather.
