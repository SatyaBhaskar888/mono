# MONO — Money & Momentum

A personal finance and life tracker with an AI chat assistant.
Free to run: **GitHub Pages** (website) + **Supabase** (database, login, AI function) + **Google Gemini** (AI).

## What's inside

| Folder / file | What it is |
|---|---|
| `docs/` | The website. GitHub Pages publishes this folder. |
| `supabase/schema.sql` | Creates all database tables and security rules. Paste it into Supabase once. |
| `supabase/functions/mono-ai/index.ts` | The AI function. Paste it into Supabase once. |

You never need to edit any code. All settings are entered in dashboards or inside the app.

---

## Deployment: about 30–40 minutes

### Step 1: Create the Supabase project (5 min)
1. Go to https://supabase.com, then sign up with GitHub. It's free.
2. Select **New project**.
   - Name: `mono`
   - Database password: select **Generate**, then save the password somewhere safe.
   - Region: **South Asia (Mumbai)**
3. Select **Create new project** and wait until it finishes setting up (about 2 minutes).

### Step 2: Create the database tables (2 min)
1. In the left menu, select **SQL Editor**, then **New query**.
2. Open `supabase/schema.sql` in Notepad. Select all of it (Ctrl+A), then copy it (Ctrl+C).
3. Paste it into the editor and select **Run**.
4. You should see **"Success. No rows returned"**.

### Step 3: Create your login (3 min)
1. In the left menu, select **Authentication**, then **Users**. Select **Add user**, then **Create new user**.
2. Enter your email and a strong password. Keep **Auto Confirm User** ticked, then select **Create user**.
3. Stop other people from signing up: go to **Authentication**, then **Sign In / Providers** (or **Settings**). Turn **OFF** "Allow new users to sign up", then save.

### Step 4: Copy your two connection values (1 min)
Go to **Project Settings**, then **API Keys** (or **Data API**). Copy these two values into Notepad:
- **Project URL**, which looks like `https://abcdefghijk.supabase.co`
- **anon public** key (found in the "Legacy API Keys" tab), or the **publishable** key (starts with `sb_publishable_`)

⚠️ Never use the `service_role` / `secret` key in the app.

### Step 5: Get a free Gemini API key (2 min)
1. Go to https://aistudio.google.com/apikey and sign in with your **personal** Google account.
2. Select **Create API key**, then copy the key.

### Step 6: Deploy the AI function (5 min)
1. In Supabase, select **Edge Functions** in the left menu. Select **Deploy a new function**, then **Via Editor**.
2. Delete the sample code in the editor.
3. Open `supabase/functions/mono-ai/index.ts` in Notepad. Copy all of it and paste it into the editor.
4. Set the function name to exactly **`mono-ai`**, then select **Deploy function**.
5. Open the function's **Details** or **Settings** page. Turn **OFF** "Verify JWT with legacy secret" ("Enforce JWT verification"), then save.
   *This is safe because the function checks your login itself. If you leave it on, newer projects can reject every call.*
6. Go to **Edge Functions**, then **Secrets**, and add:
   - `GEMINI_API_KEY` = the key from Step 5
   - `ALLOWED_EMAILS` = your login email (recommended, so only you can use the AI)

### Step 7: Publish the website on GitHub (5 min)
1. Go to https://github.com and select **New repository**.
   - Name: `mono`
   - Visibility: **Public** (this is required for free GitHub Pages; your data is still private because it lives in Supabase behind your login)
   - Select **Create repository**.
2. On the new repository page, select **uploading an existing file**.
3. Open the extracted `mono` folder on your laptop. Select **`docs`, `supabase` and `README.md`** and drag them into the browser window.
   ⚠️ Drag the *contents* of the folder, not the `mono` folder itself. The repository must show `docs/` at the top level.
4. Select **Commit changes**.
5. Go to **Settings**, then **Pages**. Set **Source** to **Deploy from a branch**, **Branch** to `main`, and **Folder** to **`/docs`**. Select **Save**.
6. Wait 1–3 minutes, then refresh the page. The site address appears at the top, for example
   `https://YOUR-USERNAME.github.io/mono/`

### Step 8: First launch (2 min)
1. Open your site address in Chrome or Edge.
2. Paste the **Project URL** and the **anon/publishable key** from Step 4, then select **Save & continue**.
3. Sign in with the email and password from Step 3.
4. Go to **Settings** and select **Test AI connection**. You should see "AI connected ✦".

### Step 9: Install it on your phone (2 min)
1. In the app on your laptop, go to **Settings**, then **Use on your phone**, and select **Copy**. Send the link to yourself, for example on WhatsApp.
2. Open the link on your phone in **Chrome** (Android) or **Safari** (iPhone). The app connects automatically, and you just sign in.
3. Install it:
   - **Android (Chrome):** menu ⋮, then **Add to Home screen** or **Install app**
   - **iPhone (Safari):** Share, then **Add to Home Screen**

---

## Quick test checklist
- [ ] Ask Mono: `salary 85000`, then select **Confirm**. The Overview shows your income.
- [ ] Ask Mono: `spent 350 on Swiggy using credit card`. It's saved under Food & dining as a credit card payment.
- [ ] Ask Mono: `how much did I spend on food this month?`
- [ ] Goals: create a goal and see its status (Ahead / On track / Behind).
- [ ] Reports: **Export to Excel** downloads `MONO-<year>.xlsx` with one sheet for each month.
- [ ] Open the app on your phone. It shows the same data.

## Troubleshooting

| You see | Fix |
|---|---|
| "Database tables are missing" | Run `supabase/schema.sql` again (Step 2). |
| "Incorrect email or password" | Check the user in Supabase **Authentication**, then **Users**, or reset the password there. |
| Chat says "⚡ Smart rules" / "AI offline" | Check that the function is named exactly `mono-ai`, **Verify JWT** is OFF, and the `GEMINI_API_KEY` secret is set (Step 6). The app keeps working in rules mode meanwhile. |
| "Gemini free quota reached" | You've used the free limit for now. Wait and try again; rules mode still works. |
| "Gemini error: … not found" | Add the secret `GEMINI_MODEL` with a current model name from https://ai.google.dev/gemini-api/docs/models (for example `gemini-flash-latest`). |
| GitHub site shows 404 | Check that Pages uses **main** and **/docs**, and that `docs/index.html` is at `docs/index.html` in the repository (not `mono/docs/...`). Wait 2–3 minutes. |
| Wrong project connected | Go to **Settings**, then **Disconnect device**, and enter the values again. |
| App loads but data is missing after a week | Free Supabase projects pause after about 7 days without use. Open the Supabase dashboard and select **Restore project**. |

## Privacy & security
- Only your project URL and public anon key are stored on your device. Your password and data are never stored in GitHub.
- Row Level Security means each login can only read its own data.
- The AI receives only your message and the names of your categories, cards, goals and tasks. It never receives your totals or transactions. Answers to questions are calculated on your device.
- Cards store only the name and last 4 digits. Never store full card numbers, CVVs or PINs.
- Use **Reports**, then **Backup (JSON)** regularly.

## Updating the app later
Upload the changed files to the same place in the GitHub repository (**Add file**, then **Upload files**) and commit. The site updates within a few minutes.
