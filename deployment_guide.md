# Deployment Guide — EMS Application Stack

This guide provides step-by-step instructions to deploy public versions of your Employee Management System backend (Spring Boot) on Render, the database on Neon PostgreSQL, and the frontend on Vercel.

---

## Architecture Overview in Production

```
                                      +-------------------------+
                                      |   Vercel Web Portal     |
                                      |   (React SPA Frontend)  |
                                      +------------+------------+
                                                   |
                                                   | HTTPS REST JSON
                                                   v
+-------------------------+           +------------+------------+
|        Neon DB          | <---JDBC--|      Render Node        |
|  (Serverless Postgres)  |           | (Dockerized Java 21 App)|
+-------------------------+           +-------------------------+
```

---

## Step 1: Neon Database Setup (PostgreSQL)

Neon provides a serverless PostgreSQL instance that works perfectly with Spring Boot.

1. **Create an account** on [Neon.tech](https://neon.tech/) and create a new project.
2. In the Neon Console, name your database (e.g., `employee_db`).
3. Click on the **SQL Editor** in the side navigation bar.
4. Copy all content from the `schema.sql` file at the root of your workspace, paste it into Neon's SQL Editor, and click **Run**.
   - This creates the database tables, custom enum types, and seeds the default admin user with username: `admin` and password: `admin123`.
5. Go to the Neon Dashboard and copy your connection string. It should look like this:
   ```
   postgresql://[user]:[password]@[hostname]/[dbname]?sslmode=require
   ```
   Keep this handy! We need to convert it into Spring-compatible format:
   ```
   jdbc:postgresql://[hostname]/[dbname]?sslmode=require
   ```

---

## Step 2: Push Your Project to GitHub

Both Render and Vercel read code directly from GitHub to build and run your projects automatically when changes are pushed.

1. Create a **Private or Public Repository** on GitHub.
2. Initialize Git in your local workspace:
   ```bash
   git init
   git add .
   git commit -m "feat: setup project for production deployment"
   git branch -M main
   git remote add origin <your-github-repo-link>
   git push -u origin main
   ```

---

## Step 3: Deploy the Java Backend on Render

Render will download your code, build it using the `Dockerfile` we created, and spin up an container running your application.

1. Log in to [Render](https://render.com/).
2. Hover over **New** (top-right button) and select **Web Service**.
3. Choose **Connect a repository** and select your GitHub repository.
4. Fill in the Web Service configuration:
   - **Name:** `employee-backend`
   - **Environment:** `Docker` (Render automatically detects the [`Dockerfile`](./employee-backend/Dockerfile) in the backend directory)
   - **Root Directory:** `employee-backend`
   - **Instance Type:** `Free` (or any Tier you prefer)
5. Scroll down to the **Environment Variables** section and click **Add Environment Variable** to add the following options:

| Key | Value | Notes |
|-----|-------|-------|
| `DB_URL` | `jdbc:postgresql://[hostname]/[dbname]?sslmode=require` | Use the Neon connection string, replacing `postgresql://` with `jdbc:postgresql://` |
| `DB_USERNAME` | `[your_neon_user]` | Username from your Neon connection string |
| `DB_PASSWORD` | `[your_neon_password]` | Password from your Neon connection string |
| `JWT_SECRET` | `[any-long-random-string-like-64-characters]` | Secret key used to sign your security tokens. Keep it secret! |
| `JWT_EXPIRY` | `86400000` | Token validity duration in milliseconds (e.g., 24 hours) |

6. Click **Create Web Service**.
   - Render will start building the Docker image. The first build takes 3–5 minutes as it downloads dependencies.
   - Once successfully built, Render will display `Live` next to your web service.
   - **Note your Render App URL:** It will look like `https://employee-backend.onrender.com`.

---

## Step 4: Deploy the React Frontend on Vercel

Vercel will compile your Vite React application into static files and serve them over a globally distributed CDN.

1. Log in to [Vercel](https://vercel.com/).
2. Click **Add New** and select **Project**.
3. Import your GitHub repository.
4. In the Project configuration:
   - **Root Directory:** Select `employee-frontend` (by clicking the Edit/Browse button next to the root field).
   - **Framework Preset:** Select `Vite` (Vercel usually auto-detects this).
   - **Build Command:** `npm run build` (or `bun run/yarn build` depending on package manager).
   - **Output Directory:** `dist` (default for Vite).
5. Open the **Environment Variables** dropdown and add:

| Key | Value | Notes |
|-----|-------|-------|
| `VITE_API_BASE_URL` | `https://[your-render-app-url]/api` | The URL of your live Render backend (make sure to append `/api` at the end!) |

6. Click **Deploy**.
   - Vercel builds the React frontend. This takes about 1-2 minutes.
   - Once completed, click on the preview image to open your live dashboard portal!

---

## Step 5: Update CORS on Backend (Optional but Recommended)

For security, the backend blocks requests from unknown websites. We need to tell the backend that requests from our new Vercel site are allowed.

If you hit CORS issues, you can configure your backend to allow requests from your Vercel URL.
Open `employee-backend/src/main/resources/application.yml` (already configured to bind CORS origins to `${CORS_ALLOWED_ORIGINS:http://localhost:3000,http://localhost:5173}`).

Simply add the brand new Vercel URL as an environment variable in Render:

1. Go to your Render Web Service.
2. Under **Environment**, add:
   - **Key:** `CORS_ALLOWED_ORIGINS`
   - **Value:** `https://[your-vercel-domain].vercel.app,http://localhost:5173,http://localhost:3000` (comma-separated origins)
3. Save changes. Render redeploys the backend container with the updated CORS rule.

---

## Step 6: Verify Deployment

1. Open your live Vercel URL.
2. Log in using:
   - **Username:** `admin`
   - **Password:** `admin123`
3. If the backend is running on a Render Free Instance, **the first request can take up to 50 seconds to respond** because Free instances go to sleep ("spindown") after 15 minutes of inactivity. Don't worry, once it wakes up, it stays fast!
4. Create an employee, update their profile status, and verify the updates persist correctly on refresh by checking the list.
5. Check your Neon Dashboard's console tables – you should see the newly added employee inserted directly into your Postgres rows!
