# StarMap - Habit Tracker

A front-end habit tracker with a space-exploration theme. Built with HTML, custom CSS, Bootstrap 5, JavaScript, jQuery, JSON and localStorage.

## Run the project

**Important:** Because the site loads JSON files with `fetch()`, do not open `index.html` directly with `file://`.

1. Extract the ZIP.
2. Open the `StarMap` folder in VS Code.
3. Start a local server:
   - Install/use the VS Code **Live Server** extension and click **Go Live**, or
   - Run `python -m http.server 8000` in the StarMap folder.
4. Open `http://localhost:8000`.

Internet access is needed for the Bootstrap, jQuery, Chart.js and Google Fonts CDN links.

## Included features

- Intro screen with a cinematic warp-speed starfield transition
- Five in-app sections: Dashboard, My Habits, StarMap, Space Shop and Statistics
- Habit CRUD with client-side validation
- XP and coin rewards for completed habits
- Star unlocking and predefined constellation progression
- localStorage persistence
- JSON-loaded constellation and shop data
- Habit search, filtering, sorting and drag-and-drop reordering
- Optional focus timer for selected habits
- Timer controls: start, pause, resume and finish
- Focus session history and recorded completion data
- Statistics with Day, Week, Month and Overall views
- Charts for focus time, completed habits and XP earned
- Best-performance highlighting in statistics
- Cosmetic shop with different rarity levels
- Inventory for purchased cosmetic items
- Equipment slots for trails, auras and backgrounds
- Equip and unequip functionality
- Drag-and-drop equipment from inventory into compatible slots
- Visual cosmetic effects, including cursor trails, meteor showers, star auras and background themes
- Activity history and achievements
- Toast notifications and confetti celebrations
- Responsive Bootstrap layout

## Notes / current rules

- This is a no-registration, single-browser demo. Data is saved in the browser's `localStorage`.
- Default habits and 1000 starting coins are provided for testing.
- Habit rewards: 10, 20, 30 or 50 XP. Coins are calculated as `max(2, round(XP / 10))`.
- Completing habits grants XP and coins.
- Each constellation star requires another multiple of that constellation's XP threshold. For example, Ursa Major uses 100 XP per star.
- The StarMap uses predefined constellations; custom constellations cannot be created.
- Focus timers are optional and available only for habits with the timer enabled.
- Only one focus timer can run at a time. Starting another timer pauses the previous one.
- Finishing a focus session records its duration separately from habit completion.
- Statistics are calculated from recorded focus sessions and habit completions.
- The inventory contains cosmetic items. Items are equipped by slot: `trail`, `aura` or `background`.
- Owned cosmetic items can be equipped or unequipped. Unequipping restores the default appearance for that slot.
- The introductory animation is shown once per browser tab session. Refreshing the tab after entering skips it; closing the tab starts a new session.

## Reset demo data

Open browser DevTools → Console and run:

```js
localStorage.removeItem("starmap-save-v1");
location.reload();
```

This removes saved progress and restores the default demo data.