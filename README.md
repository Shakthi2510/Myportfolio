# Shakthi S — Personal Portfolio

A responsive React/Vite personal portfolio with resume-aligned skills and experience, live links to NOAH Tools and Zenin Studios, and six fictional interactive demo websites, each with a separate page composition and responsive design. The mobile portfolio uses horizontally swipeable demo, expertise and technical-project sections. Built with React Router (hash-based routes), Tailwind CSS 4, custom CSS, Framer Motion and Lucide.

## Run on Windows or macOS/Linux
Install Node.js 20.19+ or 22.12+ LTS, then extract the ZIP and open the folder in VS Code. In the terminal:
```bash
npm ci
npm run dev
```
Open the localhost URL printed in the terminal. To test and create a production build:
```bash
npm test
npm run build
npm run preview
```

## Deployment
- Vercel or Netlify: upload this project to a Git repository, import it as a Vite project, use `npm ci` as install command, `npm run build` as build command and `dist` as output directory.
- Any static host: upload the contents of `dist/` after running the build.
### GitHub Pages (recommended: automatic deployment)
1. Create a public GitHub repository and extract the ZIP.
2. Upload the source files, including the hidden `.github/workflows/deploy.yml` directory, using Git (do not upload node_modules). Rename the default branch to `main`.
3. In the repository terminal, run:
   ```bash
   git init
   git add .
   git commit -m "Publish portfolio"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```
4. Under Settings > Pages > Build and deployment, choose GitHub Actions.
5. Open Actions, run "Deploy portfolio to GitHub Pages" if the first push did not deploy, and wait for completion.
6. Open the URL shown under Settings > Pages. Test each demo and enquiry interaction.

### Alternative: upload the prebuilt site (no Node.js required)
The ZIP includes a production-ready `dist/` directory. In a **separate empty repository**, upload only the contents of that directory (not the directory itself), including the assets, fonts, images, index.html and .nojekyll file. In Settings > Pages choose Deploy from a branch, main, /(root). Do not mix the two deployment methods.

Hash-based routes and relative assets support both a user site and a repository subdirectory.

## Map
- `/#/`: gallery, industry filters, desktop/mobile concept previews, light/dark theme, enquiry brief.
- `/#/demo/corporate`: Oak Relay Tech services and simulated contact.
- `/#/demo/commerce`: Thread & Day product filters, persistent cart, quantity controls, simulated checkout.
- `/#/demo/restaurant`: Olive & Pan menu categories and simulated reservations.
- `/#/demo/realestate`: Garden Key Homes property type filtering and simulated enquiries.
- `/#/demo/education`: Bright Desk Academy course catalogue and simulated enrolment.
- `/#/demo/creative`: Ink & Angle Studio concept projects and detail dialogs.

Change the fictional business data in src/data.js. The gallery theme and cart are stored locally in the browser. The imagery is original AI-generated concept imagery.

## Design Studio
Each demo retains its own original visual identity by default. Clients can preview palettes, individual colours, typography, content, brand and device layouts. Ordinary refresh returns the design to its defaults; explicitly saved designs can be restored through the studio. Demo actions are simulations and do not submit real payments, bookings or transactions.

## Final QA
- All six original default demo layouts compared against the approved layout baseline using server-rendered markup.
- Original industry colours retained; creative CTA text contrast improved.
- Neutral, accessible studio controls kept separate from the demo designs.
- Automated tests cover catalogue filtering, simulated behaviour and customisation; run npm test.
- The included production build uses relative public asset URLs and hash-based navigation.

## Enquiries and security
No server, analytics, payment processor, email delivery, account registration or actual booking exists. A project brief can be generated, copied or downloaded. Before launch to prospects, add your verified business contact destination and optionally integrate a secured server-side enquiry endpoint, consent/privacy notice, spam protection and data retention policy. Never include email/SMTP secrets in frontend code.

## SEO
The initial HTML has a title, description and responsive viewport; route titles update in the browser. Hash routes work on static hosting without redirects but aren't individually crawlable like server-rendered pages. If individual demo search rankings become important, migrate to a pre-rendered or SSR routing solution.

## Security-hardened release
Run `npm run audit:security` and review SECURITY.md before launch. The build applies CSP, referrer policy and asset integrity checks automatically. On GitHub Pages enable **Enforce HTTPS** under Settings > Pages. The app remains static with simulated interactions. New path-specific storage keys avoid accidental collisions between projects; previously saved browser designs and cart settings are not migrated.
