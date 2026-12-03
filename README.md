# Luxury Wedding Invitation

A mobile-first digital wedding invitation built with HTML5, CSS3, Bootstrap 5 and vanilla JavaScript.

## Run locally

No build tools or package installation are required.

1. Download and extract the ZIP.
2. Open `index.html` in a browser, or use VS Code Live Server for a local development server.
3. Internet access is required for Bootstrap, Google Fonts and the remote Unsplash photographs.

## Project structure

```text
luxury-wedding-invitation/
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
└── assets/
    └── .gitkeep
```

## Customize before publishing

Search the project for `Adejoke`, `Nonso`, `2026-10-12`, and bracketed family-name placeholders. Replace these with the couple's confirmed details.

- **Names, family details, venue and visible date:** `index.html`
- **Countdown date:** `script.js` (`weddingDate`)
- **Calendar event:** `script.js` (`DTSTART`, `DTEND`, `SUMMARY`, `LOCATION`)
- **Maps destination:** `index.html` Google Maps link
- **Photos:** Replace the Unsplash image URLs in `index.html` with approved couple photographs.
- **Theme colours and responsive styling:** `style.css`

> Date check: 12 October 2026 falls on a Monday, not a Saturday. Confirm the correct wedding date before publishing. The sample countdown and calendar event currently use 12 October 2026 as requested.

## Music picker

Guests can select one or more audio files from their device using the floating music control. The selected tracks are held locally in the visitor's browser session; they are not uploaded. Double-click the track title or wait for the current track to finish to move to the next selected track.

There is no default music file bundled with this project. This avoids distributing copyrighted music and lets each guest choose their own audio.

## RSVP limitation

The RSVP form is a frontend demonstration. It adds a guest's response and wish to the page in the current browser only. It does **not** send the response to the couple or save it to a shared database. Before using this for a real event, connect the form to a secure backend, database or form service, and add appropriate privacy information and spam protection.

## Git workflow

From the extracted project directory:

```bash
git init
git add .
git commit -m "Initial commit: luxury wedding invitation"
```

Create an empty GitHub repository, then connect and push:

```bash
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Do not commit private API keys, passwords, guest lists or other personal data. This static starter currently has no secrets or backend credentials.

## Accessibility and performance

- Responsive layout with mobile-first breakpoints.
- Semantic sections, descriptive image alt text and accessible labels.
- IntersectionObserver scroll reveals with a fallback for older browsers.
- Reduced-motion support via `prefers-reduced-motion`.
- Audio object URLs are revoked when replaced and when the page is closed.
