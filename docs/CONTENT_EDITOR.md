# Content editor guide

Open the footer and select **Admin login**. Sign in with the designated admin account, which is configured privately in the hosting environment. The owner may need to grant that account access to the private Site. The editor does not require editing source code.

## Projects

Use **Add project** to create a new case study. Enter a concise title, category, summary, challenge, approach, outcome and your actual contribution. Add a project link if applicable. Add a main cover and two detail images (JPG, PNG or WebP, max 5 MB each) by upload or valid image URL. Choose Real work only for projects you actually completed; use Illustrative concept for samples. Save to update both the gallery and case-study cards.

Use **Edit** to update an existing project and **Remove** to delete its record from the portfolio. Removal hides the project; uploaded media may remain in storage for later reuse.

## Contact & links

Add a public-facing email, LinkedIn, Instagram, X/Twitter, WhatsApp link and optional résumé URL. Existing non-empty links take precedence. Older records with blank fields use the public LinkedIn, Instagram and WhatsApp defaults in `src/client/data/socials.js`. Saving Contact & links sets `profilesConfigured` so clearing a field hides that button across reloads. A number-based WhatsApp link exposes the number in the page and repository. Removing the button in the editor does not erase published source history. Use only verified links and authorized professional images. Never upload credentials or confidential client work.

Before public release, replace all sample concepts with genuine projects, supply accurate contact details and review the site on mobile.
