# Chore Tracker

A small website for logging household chores and tracking goals. Plain HTML, CSS and JavaScript: no build step, no accounts, no dependencies.

- Tap a chore to log it. Each one adds something to that month's scene.
- Every month has its own colors.
- Each chore earns $1, with a running total and a breakdown by chore. Weeks run Sunday to Saturday.
- Chores she adds can have any emoji and any dollar amount.
- Babysitting and cat sitting take whatever amount was earned (`JOBS` in `app.js`).
- **Send report** opens the device's share menu with the week, month and all-time totals.
- **Saving up** shows how much more she needs for something to buy (with a link) or an amount to save.
- Goals can count any chore, one chore, or something you count yourself.

**Where data lives:** only in the browser it was entered in (`localStorage`). Nothing is sent to GitHub. Use Settings > Save a backup to keep a copy or move to another device.

**Changing it:** the monthly colors (`MONTHS`), the chore list (`CHORES`) and what a chore earns (`PAY`) are at the top of `app.js`.

**Run locally:** `python3 -m http.server 8000`, then open http://localhost:8000.
