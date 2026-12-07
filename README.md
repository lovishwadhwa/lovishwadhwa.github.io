# Lovish Wadhwa — Interactive Resume (`github.io`)

Zero-build static interactive resume and SSE portfolio ready for GitHub Pages.

## Files
- `index.html` — Page structure and semantic sections
- `data.js` — All resume content, contact links, skills, timeline, and case studies (edit this file to customize)
- `styles.css` — Dark/light themes, responsive grid, and ATS-friendly `@media print` PDF stylesheet
- `app.js` — Interactive skill filtering, domain filter, Deep SSE View toggle, expandable case studies, and `⌘K` command palette

## Deploy to GitHub Pages (`<username>.github.io`)
1. Update `profile.github`, `profile.linkedin`, and dates in `data.js` if needed.
2. Create a public repo named `<your-github-username>.github.io` on GitHub.
3. Push this folder:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial interactive SSE resume"
   git remote add origin git@github.com:<your-github-username>/<your-github-username>.github.io.git
   git push -u origin main
   ```
4. GitHub Pages will automatically serve it at `https://<your-github-username>.github.io/`.
