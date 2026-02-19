# Deploy GymTracker to Netlify (Static HTML/CSS/JS)

This project includes a **static version** in the `public/` folder that runs entirely in the browser—no Python or server required. It uses **localStorage** and **sessionStorage** to store users and workouts.

## Deploy steps

1. Push your repo to GitHub (or GitLab/Bitbucket).
2. Log in to [Netlify](https://www.netlify.com/) and click **Add new site → Import an existing project**.
3. Connect your Git repository.
4. Netlify will detect `netlify.toml` and use `public` as the publish directory.
5. Click **Deploy site**.

Your app will be live at `https://your-site-name.netlify.app`.

## Demo credentials

- **Username:** `user1`
- **Password:** `password123`

(Seeded automatically on first visit.)

## Data storage

- All data (users, workouts, payment dates) is stored in the browser's **localStorage**.
- Data is per-device and per-browser—it does not sync across devices.
- Clearing browser data will reset the app.

## File structure

```
public/
  index.html      → redirects to login or dashboard
  login.html
  signup.html
  dashboard.html
  log-workout.html
  progress.html
  update-payment.html
  logout.html
  css/main.css
  js/app.js       → theme toggle, mobile nav
  js/data.js      → auth, workouts, storage
```
