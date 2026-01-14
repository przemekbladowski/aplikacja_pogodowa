/**
 * Weather App - Refactored with best practices
 * @author Senior Frontend Developer
 */

// ============================================
// CONSTANTS & CONFIG
// ============================================
const API_CONFIG = {
	geocoding: "https://geocoding-api.open-meteo.com/v1/search",
	weather: "https://api.open-meteo.com/v1/forecast",
	airQuality: "https://air-quality-api.open-meteo.com/v1/air-quality",
	timeout: 10000, // 10 seconds
}

const WEATHER_CODES = {
	0: { description: "Czyste niebo", icon: "☀️" },
	1: { description: "Głównie bezchmurnie", icon: "🌤️" },
	2: { description: "Częściowo pochmurno", icon: "⛅" },
	3: { description: "Pochmurno", icon: "☁️" },
	45: { description: "Mgła", icon: "🌫️" },
	48: { description: "Mgła z szronem", icon: "🌫️" },
	51: { description: "Lekka mżawka", icon: "🌦️" },
	53: { description: "Umiarkowana mżawka", icon: "🌦️" },
	55: { description: "Gęsta mżawka", icon: "🌧️" },
	61: { description: "Lekki deszcz", icon: "🌧️" },
	63: { description: "Umiarkowany deszcz", icon: "🌧️" },
	65: { description: "Silny deszcz", icon: "⛈️" },
	71: { description: "Lekki śnieg", icon: "🌨️" },
	73: { description: "Umiarkowany śnieg", icon: "🌨️" },
	75: { description: "Silny śnieg", icon: "❄️" },
	77: { description: "Ziarna śniegu", icon: "🌨️" },
	80: { description: "Lekkie opady deszczu", icon: "🌦️" },
	81: { description: "Umiarkowane opady deszczu", icon: "🌧️" },
	82: { description: "Gwałtowne opady deszczu", icon: "⛈️" },
	85: { description: "Lekkie opady śniegu", icon: "🌨️" },
	86: { description: "Silne opady śniegu", icon: "❄️" },
	95: { description: "Burza", icon: "⛈️" },
	96: { description: "Burza z gradem", icon: "⛈️" },
	99: { description: "Burza z silnym gradem", icon: "⛈️" },
}

const AQI_LEVELS = [
	{ max: 20, label: "Dobra", class: "aqi-good" },
	{ max: 40, label: "Zadowalająca", class: "aqi-fair" },
	{ max: 60, label: "Umiarkowana", class: "aqi-moderate" },
	{ max: 80, label: "Słaba", class: "aqi-poor" },
	{ max: Infinity, label: "Bardzo słaba", class: "aqi-very-poor" },
]

// ============================================
// DOM CACHE
// ============================================
const DOM = {
	form: null,
	cityInput: null,
	searchBtn: null,
	error: null,
	loading: null,
	weatherInfo: null,
	elements: {},
}

// ============================================
// STATE MANAGEMENT
// ============================================
const state = {
	isLoading: false,
	currentCity: "",
	abortController: null,
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Debounce function to limit API calls
 */
function debounce(func, delay) {
	let timeoutId
	return function (...args) {
		clearTimeout(timeoutId)
		timeoutId = setTimeout(() => func.apply(this, args), delay)
	}
}

/**
 * Fetch with timeout
 */
async function fetchWithTimeout(url, options = {}) {
	const { timeout = API_CONFIG.timeout } = options

	const controller = new AbortController()
	const id = setTimeout(() => controller.abort(), timeout)

	try {
		const response = await fetch(url, {
			...options,
			signal: controller.signal,
		})
		clearTimeout(id)

		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`)
		}

		return await response.json()
	} catch (error) {
		clearTimeout(id)
		if (error.name === "AbortError") {
			throw new Error("Przekroczono limit czasu żądania")
		}
		throw error
	}
}

/**
 * Validate data structure
 */
function validateWeatherData(data) {
	if (!data || typeof data !== "object") return false

	const required = [
		"temperature_2m",
		"relative_humidity_2m",
		"apparent_temperature",
		"weather_code",
		"wind_speed_10m",
		"surface_pressure",
	]

	return required.every(
		field => data[field] !== undefined && data[field] !== null
	)
}

function validateAirQualityData(data) {
	if (!data || typeof data !== "object") return false

	const required = [
		"european_aqi",
		"pm10",
		"pm2_5",
		"nitrogen_dioxide",
		"ozone",
	]

	return required.every(
		field => data[field] !== undefined && data[field] !== null
	)
}

/**
 * Sanitize user input
 */
function sanitizeInput(input) {
	return input.trim().replace(/[<>]/g, "")
}

/**
 * Get weather description from code
 */
function getWeatherDescription(code) {
	return WEATHER_CODES[code] || { description: "Nieznane", icon: "🌈" }
}

/**
 * Get AQI information
 */
function getAQIInfo(aqi) {
	return (
		AQI_LEVELS.find(level => aqi <= level.max) ||
		AQI_LEVELS[AQI_LEVELS.length - 1]
	)
}

/**
 * Format number safely
 */
function formatNumber(value, decimals = 0) {
	if (value === null || value === undefined || isNaN(value)) return "N/A"
	return Number(value).toFixed(decimals)
}

// ============================================
// API FUNCTIONS
// ============================================

/**
 * Get coordinates from city name
 */
async function getCoordinates(city) {
	const url = `${API_CONFIG.geocoding}?name=${encodeURIComponent(
		city
	)}&count=1&language=pl&format=json`

	try {
		const data = await fetchWithTimeout(url)

		if (!data.results || data.results.length === 0) {
			return null
		}

		const result = data.results[0]
		return {
			latitude: result.latitude,
			longitude: result.longitude,
			name: result.name,
			country: result.country || "Nieznany",
		}
	} catch (error) {
		console.error("Geocoding error:", error)
		throw new Error("Nie udało się znaleźć lokalizacji")
	}
}

/**
 * Get weather data
 */
async function getWeatherData(lat, lon) {
	const params = new URLSearchParams({
		latitude: lat,
		longitude: lon,
		current:
			"temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure",
		timezone: "auto",
	})

	const url = `${API_CONFIG.weather}?${params}`

	try {
		const data = await fetchWithTimeout(url)

		if (!data.current || !validateWeatherData(data.current)) {
			throw new Error("Nieprawidłowe dane pogodowe")
		}

		return data.current
	} catch (error) {
		console.error("Weather data error:", error)
		throw new Error("Nie udało się pobrać danych pogodowych")
	}
}

/**
 * Get air quality data
 */
async function getAirQualityData(lat, lon) {
	const params = new URLSearchParams({
		latitude: lat,
		longitude: lon,
		current: "european_aqi,pm10,pm2_5,nitrogen_dioxide,ozone",
	})

	const url = `${API_CONFIG.airQuality}?${params}`

	try {
		const data = await fetchWithTimeout(url)

		if (!data.current || !validateAirQualityData(data.current)) {
			throw new Error("Nieprawidłowe dane o jakości powietrza")
		}

		return data.current
	} catch (error) {
		console.error("Air quality data error:", error)
		throw new Error("Nie udało się pobrać danych o jakości powietrza")
	}
}

// ============================================
// UI FUNCTIONS
// ============================================

/**
 * Show error message
 */
function showError(message) {
	DOM.error.textContent = sanitizeInput(message)
	DOM.error.classList.remove("hidden")

	// Auto-hide after 5 seconds
	setTimeout(() => {
		hideError()
	}, 5000)
}

/**
 * Hide error message
 */
function hideError() {
	DOM.error.classList.add("hidden")
}

/**
 * Show loading state
 */
function showLoading() {
	state.isLoading = true
	DOM.loading.classList.remove("hidden")
	DOM.searchBtn.disabled = true
	DOM.searchBtn.textContent = "Szukam..."
}

/**
 * Hide loading state
 */
function hideLoading() {
	state.isLoading = false
	DOM.loading.classList.add("hidden")
	DOM.searchBtn.disabled = false
	DOM.searchBtn.textContent = "Szukaj"
}

/**
 * Show weather info
 */
function showWeatherInfo() {
	DOM.weatherInfo.classList.remove("hidden")
}

/**
 * Hide weather info
 */
function hideWeatherInfo() {
	DOM.weatherInfo.classList.add("hidden")
}

/**
 * Update DOM element safely
 */
function updateElement(id, value, suffix = "") {
	const element = DOM.elements[id]
	if (element) {
		element.textContent = `${value}${suffix}`
	}
}

/**
 * Display weather data
 */
function displayWeatherData(weather, airQuality, geoData) {
	try {
		// Location
		updateElement("cityName", geoData.name)
		updateElement("country", geoData.country)

		// Current weather
		const weatherInfo = getWeatherDescription(weather.weather_code)
		DOM.elements.weatherIcon.textContent = weatherInfo.icon
		updateElement("temp", formatNumber(weather.temperature_2m))
		updateElement("weatherDesc", weatherInfo.description)

		// Weather details
		updateElement("windSpeed", formatNumber(weather.wind_speed_10m, 1), " km/h")
		updateElement("humidity", formatNumber(weather.relative_humidity_2m), "%")
		updateElement("feelsLike", formatNumber(weather.apparent_temperature), "°C")
		updateElement("pressure", formatNumber(weather.surface_pressure), " hPa")

		// Air quality
		const aqiInfo = getAQIInfo(airQuality.european_aqi)
		const aqiElement = DOM.elements.aqiValue

		if (aqiElement) {
			aqiElement.textContent = formatNumber(airQuality.european_aqi)
			aqiElement.className = `aqi-value ${aqiInfo.class}`
			aqiElement.setAttribute(
				"aria-label",
				`Indeks jakości powietrza: ${aqiInfo.label}`
			)
		}

		updateElement("aqiLabel", aqiInfo.label)

		// Pollutants
		updateElement("pm25", formatNumber(airQuality.pm2_5, 1), " µg/m³")
		updateElement("pm10", formatNumber(airQuality.pm10, 1), " µg/m³")
		updateElement("no2", formatNumber(airQuality.nitrogen_dioxide, 1), " µg/m³")
		updateElement("o3", formatNumber(airQuality.ozone, 1), " µg/m³")
	} catch (error) {
		console.error("Display error:", error)
		showError("Błąd wyświetlania danych")
	}
}

// ============================================
// EVENT HANDLERS
// ============================================

/**
 * Handle search
 */
async function handleSearch(event) {
	event?.preventDefault()

	// Prevent multiple simultaneous requests
	if (state.isLoading) return

	const city = sanitizeInput(DOM.cityInput.value)

	if (!city || city.length < 2) {
		showError("Proszę wpisać nazwę miasta (minimum 2 znaki)")
		return
	}

	hideError()
	showLoading()
	hideWeatherInfo()

	try {
		// Step 1: Geocoding
		const geoData = await getCoordinates(city)

		if (!geoData) {
			throw new Error("Nie znaleziono miasta. Spróbuj ponownie.")
		}

		// Step 2 & 3: Fetch weather and air quality data in parallel
		const [weatherData, airQualityData] = await Promise.all([
			getWeatherData(geoData.latitude, geoData.longitude),
			getAirQualityData(geoData.latitude, geoData.longitude),
		])

		// Step 4: Display data
		displayWeatherData(weatherData, airQualityData, geoData)

		state.currentCity = city
		showWeatherInfo()
	} catch (error) {
		console.error("Search error:", error)
		showError(error.message || "Wystąpił błąd podczas pobierania danych")
	} finally {
		hideLoading()
	}
}

// ============================================
// INITIALIZATION
// ============================================

/**
 * Cache DOM elements
 */
function cacheDOMElements() {
	DOM.form = document.getElementById("searchForm")
	DOM.cityInput = document.getElementById("cityInput")
	DOM.searchBtn = document.getElementById("searchBtn")
	DOM.error = document.getElementById("error")
	DOM.loading = document.getElementById("loading")
	DOM.weatherInfo = document.getElementById("weatherInfo")

	// Cache all display elements
	const ids = [
		"cityName",
		"country",
		"weatherIcon",
		"temp",
		"weatherDesc",
		"windSpeed",
		"humidity",
		"feelsLike",
		"pressure",
		"aqiValue",
		"aqiLabel",
		"pm25",
		"pm10",
		"no2",
		"o3",
	]

	ids.forEach(id => {
		DOM.elements[id] = document.getElementById(id)
	})
}

/**
 * Attach event listeners
 */
function attachEventListeners() {
	// Form submit
	DOM.form?.addEventListener("submit", handleSearch)

	// Prevent form submission on button click (handled by form)
	DOM.searchBtn?.addEventListener("click", e => {
		e.preventDefault()
		handleSearch()
	})

	// Enter key on input (handled by form submit)
	DOM.cityInput?.addEventListener("keypress", e => {
		if (e.key === "Enter") {
			e.preventDefault()
			handleSearch()
		}
	})
}

/**
 * Load default city
 */
function loadDefaultCity() {
	const defaultCity = "Warszawa"
	DOM.cityInput.value = defaultCity

	// Delay to ensure DOM is fully ready
	setTimeout(() => {
		handleSearch()
	}, 100)
}

/**
 * Initialize app
 */
function init() {
	try {
		cacheDOMElements()
		attachEventListeners()
		loadDefaultCity()

		console.log("Weather App initialized successfully")
	} catch (error) {
		console.error("Initialization error:", error)
		showError("Błąd inicjalizacji aplikacji")
	}
}

// ============================================
// START APP
// ============================================

// Wait for DOM to be ready
if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", init)
} else {
	init()
}

// Export for potential module usage
if (typeof module !== "undefined" && module.exports) {
	module.exports = {
		getCoordinates,
		getWeatherData,
		getAirQualityData,
		getWeatherDescription,
		getAQIInfo,
	}
}
