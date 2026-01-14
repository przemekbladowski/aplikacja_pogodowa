# 🌍 Pogoda i Jakość Powietrza

Prosta, responsywna aplikacja webowa do sprawdzania aktualnej pogody i jakości powietrza w dowolnym mieście na świecie.

![Weather App](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## 🚀 Demo

Otwórz plik `index.html` w przeglądarce, aby uruchomić aplikację.

## ✨ Funkcje

### Dane Pogodowe

- 🌡️ **Aktualna temperatura** - temperatura rzeczywista i odczuwalna
- 🌤️ **Opis pogody** - z dynamicznymi ikonkami (słońce, deszcz, śnieg, burza)
- 💨 **Prędkość wiatru** - w km/h
- 💧 **Wilgotność powietrza** - w procentach
- 🔽 **Ciśnienie atmosferyczne** - w hPa

### Jakość Powietrza

- 📊 **Europejski Indeks AQI** - z kolorowym wskaźnikiem (Dobra → Bardzo słaba)
- 🏭 **Szczegółowe zanieczyszczenia**:
  - PM2.5 - pył zawieszony
  - PM10 - pył zawieszony
  - NO₂ - dwutlenek azotu
  - O₃ - ozon

### UX/UI

- 🎨 **Piękny gradient design** - nowoczesny interfejs
- 📱 **Pełna responsywność** - działa na telefonach, tabletach i komputerach
- ⚡ **Płynne animacje** - float, fade-in, hover effects
- ♿ **Accessibility** - ARIA labels, semantic HTML
- 🔍 **Szybkie wyszukiwanie** - Enter lub przycisk

## 🛠️ Technologie

- **HTML5** - semantyczny markup
- **CSS3** - CSS Variables, Grid, Flexbox, animacje
- **Vanilla JavaScript** - bez frameworków
- **Open-Meteo API** - darmowe API bez klucza

## 📦 API Endpoints

Aplikacja wykorzystuje trzy darmowe API od Open-Meteo:

1. **Geocoding API** - zamiana nazwy miasta na współrzędne
2. **Weather API** - dane pogodowe
3. **Air Quality API** - jakość powietrza

> **Bez klucza API!** Wszystkie API są darmowe i nie wymagają rejestracji.

## 🎯 Jak używać

1. **Otwórz aplikację** - kliknij dwukrotnie na `index.html`
2. **Wpisz miasto** - np. "Warszawa", "Kraków", "New York"
3. **Kliknij "Szukaj"** lub naciśnij Enter
4. **Zobacz wyniki** - pogoda i jakość powietrza się pojawią

## 📁 Struktura Projektu

```
stronaAI/
├── index.html          # Struktura HTML
├── style.css           # Style i animacje
├── app.js              # Logika aplikacji
├── README.md           # Ten plik
└── refactor/           # Dokumentacja refaktoryzacji
    └── README.md       # Szczegóły zmian
```

## 🎨 Paleta Kolorów

| Kategoria     | Kolor     | Użycie                 |
| ------------- | --------- | ---------------------- |
| Primary       | `#667eea` | Główny kolor akcentu   |
| Primary Dark  | `#764ba2` | Gradient               |
| Success (AQI) | `#22c55e` | Dobra jakość powietrza |
| Warning (AQI) | `#f59e0b` | Średnia jakość         |
| Danger (AQI)  | `#dc2626` | Słaba jakość           |

## 🌐 Kompatybilność Przeglądarek

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Opera 76+

## 📱 Responsywność

Aplikacja automatycznie dostosowuje się do rozmiaru ekranu:

- 📱 **Mobile** (< 480px) - jednokolumnowy layout
- 📱 **Tablet** (480px - 768px) - dwukolumnowy grid
- 💻 **Desktop** (> 768px) - pełny grid layout

## ⚡ Wydajność

- **Równoległe zapytania API** - Weather + Air Quality jednocześnie
- **DOM Caching** - minimalne operacje na DOM
- **Debounce ready** - gotowe do implementacji
- **Timeout protection** - 10s limit na zapytania

## 🔒 Bezpieczeństwo

- Input sanitization (XSS protection)
- Walidacja danych z API
- Safe URL encoding
- Error boundaries

## 🐛 Znane Ograniczenia

- Wymaga połączenia z internetem (API)
- Dane aktualizowane co ~15 minut przez API
- Geocoding czasem nie znajdzie bardzo małych miejscowości

## 📝 Licencja

MIT License - możesz używać projektu do celów komercyjnych i edukacyjnych.

## 👨‍💻 Autor

Przemysław Bladowski



- [Open-Meteo](https://open-meteo.com/) 
- [Google Fonts](https://fonts.google.com/)


**Wskazówka:** Aplikacja domyślnie pokazuje pogodę dla Warszawy przy pierwszym uruchomieniu!

## 🧠 Właściwości technologiczne

- HTML5 + semantyczny układ (section/main/form) z ARIA dla dostępności
- CSS3 z CSS Variables, Grid/Flex, responsywnością mobile-first i lekkimi animacjami
- Vanilla JavaScript (bez frameworków) z `fetch`, walidacją danych, sanitizacją inputu i obsługą błędów
- Równoległe zapytania do darmowych API Open-Meteo (pogoda + jakość powietrza) bez klucza
- Optymalizacje wydajności: cache elementów DOM, limit czasu zapytań, gotowy debounce
- UX: stany ładowania/błędów, ikonki zależne od kodu pogody, predefiniowane miasto startowe

**Opis:** Aplikacja to lekki, czysto frontendowy klient korzystający z publicznych API, zaprojektowany w duchu progressive enhancement: semantyczny HTML, dostępność, responsywność i bezpieczna, odporna na błędy obsługa danych z sieci.
