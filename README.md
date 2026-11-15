# StarMap — Habit Tracker

A front-end habit tracker with a space-exploration theme. Built with HTML, custom CSS, Bootstrap 5, JavaScript, jQuery, JSON and localStorage.

## Run the project

**Important:** because the site loads JSON files with `fetch()`, do not open `index.html` directly with `file://`.

1. Extract the ZIP.
2. Open the `StarMap` folder in VS Code.
3. Start a local server:
   - Install/use the VS Code **Live Server** extension and click **Go Live**, or
   - Run `python -m http.server 8000` in the StarMap folder.
4. Open `http://localhost:8000`.

Internet access is needed for the Bootstrap, jQuery and Google Fonts CDN links.

## Included features

- Intro screen with a warp-speed starfield transition
- Five in-app sections: Dashboard, My Habits, StarMap, Space Shop, Statistics
- Habit CRUD with client-side validation
- XP and coin rewards
- Star and predefined constellation progression
- localStorage persistence
- JSON-loaded constellation and shop data
- Habit search, filtering and sorting
- Drag-and-drop habit reordering
- Inventory drag-and-drop into compatible equipment slots
- Toast notifications and confetti celebrations
- Responsive Bootstrap layout
- Activity history and achievements

## Notes / current rules

- This is a no-registration, single-browser demo. Data is saved in the browser's localStorage.
- Default habits and 40 starting coins are provided for testing.
- Habit rewards: 10, 20, 30 or 50 XP. Coins are calculated as `max(2, round(XP / 10))`.
- Each constellation star requires another multiple of that constellation's XP threshold. For example, Ursa Major uses 100 XP per star.
- The inventory contains cosmetic items. Items are equipped by slot: trail, aura or background.
- The introductory animation is shown once per browser tab session. Refreshing the tab after entering skips it; closing the tab starts a new session.

## Reset demo data

Open browser DevTools → Console and run:

```js
localStorage.removeItem("starmap-save-v1");
location.reload();
```
