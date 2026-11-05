# Google sign-in setup

The login and registration pages use Supabase's Google OAuth provider. Existing
Google users sign in; first-time users get a Supabase account and community
profile. Email/password login remains available. Phone verification stays in
the existing profile flow; Google does not verify the user's phone for this app.

1. In Google Cloud, configure the OAuth consent screen for TradeSphere and create
   an OAuth client with application type **Web application**. If the app is in
   testing, add the Google accounts that will test it as test users.
2. In Supabase, open **Authentication → Sign In / Providers → Google**. Copy the
   callback URL shown there into Google's **Authorized redirect URIs**. It is
   normally `https://<project-ref>.supabase.co/auth/v1/callback`.
3. Enable Google in Supabase, enter the Google client ID and client secret, and
   save. Keep the client secret in the provider settings, never in frontend code
   or a `VITE_` environment variable.
4. Under Supabase **Authentication → URL Configuration → Redirect URLs**, add:
   - `http://127.0.0.1:8000/login?oauth=google`
   - `http://localhost:8000/login?oauth=google` if you also use localhost
   - `https://YOUR-PRODUCTION-DOMAIN/login?oauth=google` when deploying
   Set Site URL to the production website origin when deploying.
5. Visit `/login` or `/register`, select **Continue with Google**, and complete
   sign-in. Confirm that you return to your TradeSphere profile and that logging
   out works. Test both a new Google account and a returning account. Cancel a
   sign-in attempt to verify that the login page remains usable.

The Google OAuth redirect URI in step 2 is the Supabase callback, while the
TradeSphere URLs in step 4 are the destinations after Supabase finishes sign-in.
No database migration is needed.

References:
- https://supabase.com/docs/guides/auth/social-login/auth-google
- https://supabase.com/docs/guides/auth/redirect-urls
