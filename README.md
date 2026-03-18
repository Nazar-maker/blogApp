# Minimal Blog App (React + Supabase)

Client-side rendered personal blog built with React 18 + Vite, Tailwind CSS, React Router v6, and Supabase.

## 1) Setup Commands

```bash
# If npm is missing on your Linux machine:
sudo apt update && sudo apt install -y nodejs npm

# Install dependencies
npm install
```

Set your `.env` values:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## 2) Run Locally

```bash
npm run dev
```

## Routes

- `/` Home feed
- `/post/:id` Single post
- `/login` User login
- `/signup` User signup
- `/user/new` Create post
- `/user/edit/:id` Edit post

## Notes

- Upload flow in create/edit first uploads media to `blog-media`, then saves the resulting public URL in `posts.image_url`, `posts.video_url`, or `posts.audio_url`.
- Delete flow removes the DB row first, then attempts storage deletion when media exists.
- Styling is minimalist black/white/gray with responsive spacing and typography.
- Current auth model is user-only: there is no admin role in this codebase.
