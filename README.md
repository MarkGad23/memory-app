# Memory

A spaced repetition app to help you remember what you learn.

Write down something you learned, and get quizzed on it at day 3, 10, and 14 to lock it into long-term memory.

## Features

- Save learning entries with a topic and your own explanation
- Spaced repetition reviews at day 3, 10, and 14
- Google sign-in — your data syncs across all your devices
- Clean, mobile-friendly design

## Tech

- [Next.js](https://nextjs.org)
- [Supabase](https://supabase.com) — auth + database
- [Tailwind CSS](https://tailwindcss.com)
- [Vercel](https://vercel.com) — deployment

## Local Development

1. Clone the repo
2. Add a `.env.local` file with your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Run `npm install`
4. Run `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)
