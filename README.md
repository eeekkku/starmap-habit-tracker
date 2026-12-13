# StarMap — Habit Tracker
[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Website-2ea44f?style=for-the-badge&logo=github)](https://eeekkku.github.io/starmap-habit-tracker/)

A space-themed frontend habit tracker that combines daily routines, focus sessions, constellation progression and cosmetic rewards.

## Features

- Create, edit, delete, search, filter and reorder habits
- Earn XP and coins for habit completion; unlock constellation stars
- Start, pause, resume and finish optional focus timers
- View activity history, achievements and statistics by day, week, month or overall
- Buy cosmetic items and equip trails, auras and backgrounds
- Save progress locally in the browser

## Tech stack

HTML5 · CSS3 · JavaScript · Bootstrap 5.3.8 · jQuery 3.7.1 · Chart.js · JSON · localStorage

## Run locally

Open the original project folder and run:

```bash
python3 -m http.server 8000
```

Visit http://localhost:8000. Use a local HTTP server rather than opening `index.html` directly, because JSON assets are loaded with `fetch()`. Internet access is required for CDN libraries and Google Fonts.

## Structure

```text
├── index.html
├── css/style.css
├── data/
│   ├── constellations.json
│   └── shop-items.json
└── js/
    ├── storage.js     # Local state, rewards and persistence
    ├── main.js        # Initialization, navigation and common utilities
    ├── habits.js      # Habit management and focus sessions
    ├── starmap.js     # Constellation display
    ├── shop.js        # Shop and equipment
    ├── profile.js     # Statistics and activity
    └── effects.js     # Cosmetic effects
```

## Limitations

This is a single-browser demo with no backend, user accounts or cloud synchronization. Progress is stored in localStorage. Only one focus timer can run at a time; the constellation list is predefined. Default habits and starting coins are provided for demonstration.

## Reset demo data

In browser DevTools, run:

```js
localStorage.removeItem("starmap-save-v1");
location.reload();
```

## Manual checks

- Create and complete a habit, reload the page and check saved progress.
- Start, pause and finish a focus session; check statistics.
- Unlock stars, buy a cosmetic item, and equip or unequip it.

## Credits

StarMap was developed as a collaborative academic project. This portfolio copy preserves the original Git commit history.

[Original project repository](https://github.com/AkmaralZhumabay/StarMap-Explore-Your-Night-Sky)


## Screenshots

### Landing Page
![Landing Page](screenshots/home.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Habit Management
![Habits](screenshots/habits.png)

### Constellation Map
![StarMap](screenshots/starmap.png)

### Reward Shop
![Shop](screenshots/shop.png)

### Statistics
![Statistics](screenshots/statistics.png)
