# Security notes — portfolio release

## Scope
This is a public static React application. The six business websites are concept simulations. There is no account authentication, payment processor, database, server-side upload, email sender, or administrative panel. The website accepts no real payment credentials. Enquiry text is held in browser memory until visitors choose to copy, download or open their own email draft. Do not include confidential information in designs or forms. Saved design preferences, sanitized logo previews, cart and theme reside in local storage; users can delete them through browser site-data settings. New storage keys are path-namespaced, so previous locally saved preferences will not be automatically restored. Local storage is not encrypted and is not an isolation boundary for other sites sharing the same origin.

## Implemented
- Production HTML sets a restrictive meta Content Security Policy: no external scripts, network API connections, plug-ins, inline JavaScript handlers, workers or form submissions. Self-hosted assets and same-origin device preview are allowed. Inline styles are required by React, Framer Motion and design customization.
- SHA-384 Subresource Integrity for generated script and stylesheet. Referrer policy: no-referrer.
- React text rendering, no raw user HTML or dynamic code execution; fixed destinations for external links, encoded mailto data and noopener/noreferrer for new tabs.
- Known cart IDs only, integer quantities 1–99, unknown or prototype keys discarded.
- Design settings, text, colour and local-storage snapshots are type-checked and bounded; iframe design messages require the correct origin, source and demo.
- PNG/JPEG/WebP signature and dimension checks before decoding; browser-side re-encoding to a max 512-pixel raster logo, with no original image uploaded. JPEG/PNG/WebP only, 1 MB file max and 4 megapixels max. Stored logo signature checked on restore. Browser image codecs still represent a residual risk.
- Limited form field names, lengths, control characters and text-only result downloads.
- Locked npm dependencies, npm audit in deployment workflow, automated regression tests, minimal workflow permissions and weekly Dependabot checks.
- All demo actions remain simulated.

## Verification
Run `npm ci`, `npm test`, `npm audit --audit-level=low`, and `npm run build`. Production hardening runs automatically after build. The final audit returned zero known dependency vulnerabilities from the configured registry; this is not a guarantee of absence of vulnerabilities. Automated tests cover selected malformed storage, CSS values, image signatures/dimensions, cart quantities and text constraints in addition to existing demo tests. A full browser-based penetration test and live hosting header verification have not been completed.

## GitHub Pages launch checklist
1. Publish only intended public files (prefer the included workflow; for manual hosting, only contents of dist).
2. Settings > Pages > Enforce HTTPS. Enable two-factor authentication for your GitHub account and protect the main branch. Do not put credentials, private documents or customer data in the repository.
3. Open the deployed website; verify CSP and integrity attributes in delivered HTML, browser console, logo upload, checkout, email drafts and the six preview routes.
4. Check HTTPS and security response headers. GitHub Pages serves static files and does not provide a repository-level way to set arbitrary HTTP response headers. Meta CSP does not support frame-ancestors, so full clickjacking protection is not implemented by this build. On a host allowing custom headers, configure Content-Security-Policy with frame-ancestors 'self' (the device preview requires same-origin framing), X-Content-Type-Options: nosniff, Referrer-Policy: no-referrer, and an appropriate Permissions-Policy. Do not use X-Frame-Options: DENY because that breaks the preview. Add HSTS only after HTTPS and domain configuration are verified.
5. Enable Dependabot alerts, review updates and rebuild. Never rely on a single audit or claim 100% security.

## Future real systems
Real payments, customer accounts, API endpoints, file uploads, reservations and email delivery require a separate secured backend with authentication, authorization, CSRF protection where applicable, rate limiting, server-side validation, secrets management and appropriate privacy handling. This release does not implement those systems.
