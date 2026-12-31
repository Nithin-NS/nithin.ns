# Nithin.N.S — Portfolio

Vue 3, Tailwind CSS 4, and Vite portfolio prepared for Vercel. The contact form sends enquiries to `nithin.sivan.1990@gmail.com` and a thank-you email to the visitor through either Resend's HTTP API or Gmail SMTP. Both messages use matching, dark-themed HTML templates with plain-text fallbacks. The admin recipient address stays fixed in the server function.

## Run locally

```sh
npm install
npm run dev
```

Open the URL printed by Vite. The plain Vite server serves the frontend only. Use `vercel dev` with email environment variables to test the server function locally.

## Deploy publicly on Vercel

1. Import this folder into Vercel. The project uses the Vite framework and outputs `dist`.
2. Deploy to **Production**. In **Settings → Deployment Protection**, make sure the production domain does not require Vercel Authentication.
3. Enable Vercel System Environment Variables, or set `SITE_URL=https://your-domain.example` for the Production environment. The build uses this URL for the canonical link, social image URL, and sitemap.
4. After deployment, open `/robots.txt` and `/sitemap.xml` on the public domain. Submit the sitemap in Google Search Console. Indexing is permitted by the page metadata and robots file; Google decides when to include the site in search results.

The production domain is normally available to the build as `VERCEL_PROJECT_PRODUCTION_URL`. If you add a custom domain later, redeploy so its canonical URL and sitemap update.

## Email option A: Gmail SMTP

Use this if you want to send from your existing Gmail address without a separate sending domain.

1. Turn on **2-Step Verification** on the Google account.
2. Create a Google **App Password** for the site. App Passwords may not be available for every account.
3. In Vercel **Settings → Environment Variables**, add:

   - `EMAIL_PROVIDER=gmail`
   - `GMAIL_USER=nithin.sivan.1990@gmail.com`
   - `GMAIL_APP_PASSWORD=<the 16-character app password>`

4. Redeploy and send a test enquiry through the production site. Store the App Password only in Vercel, never in frontend code or a committed `.env` file.

The function sends the admin notification first, then the visitor confirmation. Each enquiry uses two outgoing emails from the configured Gmail account. If the admin email succeeds but the visitor confirmation fails, the form says the enquiry arrived and shows a confirmation warning, so the visitor does not need to submit again. Vercel supports outgoing SMTP, but [Vercel recommends an HTTP email API](https://vercel.com/kb/guide/sending-emails-from-an-application-on-vercel) for better reliability in Functions. [Google's App Password guide](https://support.google.com/mail/answer/185833) explains account requirements.

## Email option B: Resend HTTP API

Use this if you have a domain that can be verified for sending.

1. Verify your domain with Resend and create a sending API key.
2. Add `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` to Vercel Production environment variables. Example sender: `Portfolio <hello@yourdomain.com>`.
3. Remove `EMAIL_PROVIDER=gmail` if it is set. Redeploy and send a test enquiry.

The admin email uses the visitor's address as its reply-to address. The visitor email uses your address as its reply-to address. If sending fails, the form shows a direct email link. Each enquiry uses two outgoing emails; Vercel provides the Function, while the email provider handles delivery.

## Assets and build

All published content images and toolkit logos are local WebP files. The browser and Google Search favicon is a small ICO because Google's favicon support does not list WebP. JetBrains Mono and Manrope are self-hosted WOFF2 fonts. The Vite build minifies CSS and JavaScript and scans only `src/App.vue` for Tailwind classes.

The six project cards show 640 × 480 WebP images. On hover, a muted MP4 walkthrough fades in once playback starts; videos are added only on hover and are disabled for reduced-motion visitors. The six optimized videos total under 2 MB. Original videos are preserved locally in the ignored `works_original/project-videos` folder.
