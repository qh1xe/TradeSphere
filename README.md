# TradeSphere
TradeSphere is a community for new and experienced traders to share ideas, ask questions, discuss markets, and connect with each other.

## Supabase

Supabase installation is pending because npm failed with insufficient disk space (ENOSPC). After freeing space, run `npm install @supabase/supabase-js` from `example-app`.

Add your Supabase project's URL and publishable key to `example-app/.env`:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Vite exposes these values to the browser. Use only a publishable key (or legacy anon key), never a secret or service-role key. Configure Row Level Security policies for any tables accessed by the browser.

Use the shared client from code in `resources/js/app.js`:

```js
import { getSupabase } from './supabase';

const supabase = getSupabase();
```

Load the Vite entry in any Blade page that needs this code with `@vite('resources/js/app.js')`. Run `npm run dev` for development or `npm run build` for production; restart Vite after changing environment values. The client initializes only when called, so credentials are not required to build the existing app.

This installs the browser SDK. Laravel's existing database connection remains configured separately; no Supabase cloud project or database tables are created by this setup.

Reference: [Supabase JavaScript documentation](https://supabase.com/docs/reference/javascript/initializing).
