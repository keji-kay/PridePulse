# PridePulse Collaborator Handoff

PridePulse is an independent Loaded Lions ecosystem discovery and community intelligence platform. It is **not officially endorsed by Crypto.com or the Loaded Lions team**. Keep this disclaimer intact and do not add invented stats, rankings, or unverified details.

## 1. Push to GitHub & Share Repo Access

- Commit the project files to the GitHub repository, excluding `node_modules/`, `dist/`, and `.env`. The root `.gitignore` already excludes these generated/private files.
- The repository is public, so share the repo link for viewing and cloning: [https://github.com/keji-kay/PridePulse](https://github.com/keji-kay/PridePulse). Add the partner/friend as a collaborator only if they need write access.
- Keep the handoff documents in the repository together: [`PLAYBOOK.md`](./PLAYBOOK.md), [`UX_WIREFRAMES.md`](./UX_WIREFRAMES.md), and [`SETUP_CHECKLIST.md`](./SETUP_CHECKLIST.md).
- Before sharing, check the staged files and confirm no `.env`, API keys, service-role keys, or other secrets are included.

## 2. Share a Clean Handoff Note (Without Secrets)

- Send the GitHub repo link and point the partner to [`PLAYBOOK.md`](./PLAYBOOK.md) and [`SETUP_CHECKLIST.md`](./SETUP_CHECKLIST.md). The responsive UX reference is [`UX_WIREFRAMES.md`](./UX_WIREFRAMES.md).
- Share non-secret setup details separately, such as the steps for creating a Supabase project and the names of required environment variables once those are defined.
- If an `.env.example` template is added, it may contain variable names and placeholders only. Each person creates their own local `.env` file. Never paste secret keys into chat or commit `.env`.
- Supabase is not yet connected to this Vite front end. The current public directory uses the approved JSON seed; project submissions are stored locally in the browser as `Pending Review`.

## 3. How They Run It Locally on Their Machine

1. Clone the public repository and enter the project folder:

   ```sh
   git clone https://github.com/keji-kay/PridePulse.git
   cd PridePulse
   ```

2. Install dependencies:

   ```sh
   npm install
   ```

3. When Supabase keys and the required variable names are ready, create a personal local `.env` file. Do not commit or share its secret values.
4. Start the development server:

   ```sh
   npm run dev
   ```

   Open the local URL printed by Vite (typically `http://127.0.0.1:5173/`).

5. Before either person edits code in the same session, pull the latest changes:

   ```sh
   git pull origin main
   ```

   Agree on a clear owner for the next task before editing so changes do not overwrite each other.
