# Ruth's birthday website: how to put it online

The site opens on the quiz (`index.html`), and passing it leads to the birthday page (`birthday.html`).
It already works as it is. The steps below make the wishes wall, leaderboard and prayer count shared by everyone.

## 1. Make the shared database (Supabase, free, about 5 minutes)

1. Go to supabase.com, sign up, and click **New project**. Name it something like `ruths-birthday`, set a database password (save it somewhere) and pick the region closest to Nigeria (for example **West EU** or **Central EU**).
2. When it finishes setting up, open **SQL Editor** on the left, click **New query**, paste everything in `supabase-setup.sql`, and click **Run**. You should see "Success".
3. Open **Project Settings → API** (sometimes called **Data API** / **API Keys**). Copy two things:
   - the **Project URL** (looks like `https://abcdxyz.supabase.co`)
   - the **anon public** key (a long string starting with `eyJ…`, or a **publishable** key starting with `sb_publishable_…`)
   Never use the **service_role** / **secret** key here.
4. Open `config.js` in this folder with any text editor and paste them between the quotes:

```js
window.SITE_CONFIG = {
  SUPABASE_URL: 'https://abcdxyz.supabase.co',
  SUPABASE_ANON_KEY: 'eyJ...'
};
```

(Or just send the two values to Claude and it will fill them in for you.)

## 2. Put the site on Vercel (free)

The easiest way without installing anything:

1. Make a free account at github.com. Click **+ → New repository**, name it `ruths-birthday`, keep it **Public** or **Private**, and click **Create**.
2. On the new repo page, click **uploading an existing file**, then drag in everything from this folder (the files *and* the `media` and `js` folders). GitHub lets you upload 100 files at a time, so if it complains, upload `media` in two batches. Click **Commit changes**.
3. Go to vercel.com, sign up **with GitHub**, click **Add New → Project**, pick `ruths-birthday`, and click **Deploy**. Leave all the settings as they are (Framework: "Other").
4. A minute later you get a link like `ruths-birthday.vercel.app`. That's the one to share. You can rename it in Vercel under **Settings → Domains**.

Any time you change a file on GitHub, Vercel updates the site automatically.

## Good to know

- **Deleting a wish:** Supabase → **Table Editor → wishes** → tick the row → delete.
- **Supabase free projects pause after about a week with no visitors.** You'll get an email first. Click **Resume project** in Supabase and everything comes back, wishes included.
- **Your OPay number** is shown on the gifts section to everyone who opens the link.
