# GymTracker

A static web app to track gym attendance: sign up, log workouts, view progress with a calendar, and manage payment info. Deploys to Netlify.

## Features

- Sign up / Log in
- Dashboard with workout stats and payment info
- Log workouts (date/time)
- Progress page: calendar, streak, monthly goal, comparison
- Update payment dates
- Dark/light mode toggle

## Demo

- **Username:** `user1`
- **Password:** `password123`

## Local

Open `public/index.html` in a browser, or run:

```bash
cd public && npx serve .
```

## Deploy to Netlify

See **[DEPLOY-NETLIFY.md](DEPLOY-NETLIFY.md)**.

## Tech

HTML, CSS, JavaScript. Data stored in `localStorage` and `sessionStorage` (per browser).
