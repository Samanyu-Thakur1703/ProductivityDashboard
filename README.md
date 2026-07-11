# Productivity Hub

A premium, single-page productivity launcher built with **vanilla HTML5, CSS3, and JavaScript** — no frameworks, no libraries (except Font Awesome CDN for icons).

## Features

| Feature | Description |
|---------|-------------|
| **Dynamic Background** | Background gradient changes based on time of day (morning, afternoon, evening, night) |
| **Dock Widget** | Glassmorphism card with live clock, date, greeting, and weather |
| **Todo List** | Add, delete, complete, and mark tasks as important. Filterable views. |
| **Daily Planner** | Hourly time slots (6 AM – 11 PM) with editable fields. Auto-highlights current hour. |
| **Daily Goals** | Set goals, track completion with a progress bar. |
| **Pomodoro Timer** | 25-minute focus sessions with start/pause/reset. Tracks completed sessions. |
| **Motivation Quotes** | Fetches random quotes via Quotable API with loading/error states. |
| **Weather** | Real-time weather via Open-Meteo API (temperature, humidity, wind, feels-like). |

## Tech Stack

- **HTML5** — Semantic markup
- **CSS3** — Glassmorphism, animations, responsive design, CSS custom properties
- **Vanilla JavaScript** — Heavy DOM manipulation throughout

## DOM Manipulation Techniques Used

This project is designed as an academic demonstration of core DOM APIs:

- `document.querySelector()` / `document.getElementById()` — Element selection
- `document.createElement()` — Dynamic element creation
- `appendChild()` / `innerHTML` — DOM tree manipulation
- `classList.add()` / `classList.remove()` / `classList.toggle()` — Class manipulation
- `addEventListener()` — Event handling (click, keydown, mouseenter/leave, input)
- `localStorage.getItem()` / `localStorage.setItem()` — Data persistence
- `fetch()` API — Asynchronous data fetching (quotes, weather)
- `setInterval()` / `clearInterval()` — Timer functionality
- `Date` object — Live clock and time-based logic
- `setAttribute()` / `getAttribute()` — Attribute manipulation

## Project Structure

```
ProductivityHub/
├── index.html          # Main HTML (semantic structure)
├── css/
│   └── style.css       # All styles (glassmorphism, animations, responsive)
├── js/
│   └── script.js       # All features (DOM manipulation throughout)
├── assets/
│   ├── images/         # Card thumbnail images (add your own)
│   ├── videos/         # Hover preview videos (add your own)
│   ├── icons/          # Custom icons
│   └── sounds/         # Notification sounds (optional)
└── README.md
```

## Getting Started

1. Clone or download the project
2. Open `index.html` in any modern browser
3. No build step required — runs directly in the browser

```bash
# Or serve locally (optional)
npx serve .
```

## Design

- **Theme**: Dark glassmorphism (inspired by Steam, Arc Browser, Netflix)
- **Accent Color**: `#ff7a00`
- **Typography**: Inter (Google Fonts)
- **Background Colors**: `#111111`, `#1b1b1b`, `rgba(255,255,255,0.08)`

## Customization

### Adding Media
Place your own images and videos in the `assets/` directories:
- `assets/images/*.jpg` — Card thumbnails (recommended: 400x400px)
- `assets/videos/*.mp4` — Hover preview clips (recommended: 400x400px, short loops)

### Changing Username
In `js/script.js`, find the greeting section and replace "Sam" with your name.

### Changing Pomodoro Duration
In `js/script.js`, modify the `POMODORO_DURATION` constant (value in seconds).

## Browser Support

- Chrome 80+
- Firefox 78+
- Safari 14+
- Edge 80+

## License

Free to use for educational and portfolio purposes.
