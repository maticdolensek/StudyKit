# StudyKit
Static student toolkit (HTML, CSS, JavaScript). No build step, accounts or backend.

## 1. Download and save
1. Download `studykit.zip` from the chat.
2. Unzip it. Windows: right-click > Extract All. Mac: double-click. iPhone: tap it in the Files app.
3. Keep this structure (files are already named correctly):

       studykit/
         index.html  styles.css  script.js  manifest.json
         service-worker.js  sitemap.xml  robots.txt  README.md
         icons/ (icon-192.png, icon-512.png, apple-touch-icon.png)

Double-clicking index.html previews the tools. Installing and offline use need the published https site.
To test locally with Python: `python -m http.server`, then open http://localhost:8000

## 2. Publish free (GitHub + Cloudflare Pages)
1. Create a free account at github.com, then a new repository named `studykit`.
2. Choose "uploading an existing file". Drag in the CONTENTS of the studykit folder, including `icons`. index.html must be at the top level. Commit.
3. Create a free account at dash.cloudflare.com. Open Workers & Pages > Create application > Pages > import/connect a Git repository.
4. Authorize GitHub and pick `studykit`. Framework preset: None. Build command: `exit 0`. Output directory: `/`. Deploy.
5. Cloudflare moves its menus at times and now promotes Workers. Look for the Pages option.

### Required: set your real address
The files assume `https://studykit.pages.dev/`, which may not be yours. After deploying, copy your actual address and replace that text in `index.html` (canonical and Open Graph tags), `sitemap.xml` and `robots.txt`. Commit; the site redeploys.
Then add the site at Google Search Console and submit `sitemap.xml`.

## Updating
Edit on GitHub and commit. If you add files, list them in service-worker.js and change `studykit-v1` to `v2`.

## 3. Custom domain
1. Buy a domain from any registrar (this costs a yearly fee).
2. Cloudflare > your Pages project > Custom domains > Set up a domain.
3. For a root domain (example.com), add the domain to Cloudflare and switch to the nameservers it shows you. For a subdomain (www), add the CNAME record it shows.
4. Wait for it to show Active (HTTPS is automatic), then update the address in the three files above.
Saved plans do not move to a new address, because browser storage is per site. Buy the domain early if you can.

## 4. Install as an app
- iPhone/iPad: open the site in Safari > Share > Add to Home Screen > Add.
- Android: open in Chrome > ⋮ menu > Add to Home screen or Install app.
Open it once while online before using it offline.

## 5. Advertising
Income is not guaranteed. It depends on traffic, and a new site may earn little or nothing for months.
1. Get your own domain and publish useful original content (for example, study guides and how GPA works in different countries, each on its own page).
2. Build traffic: share with classmates, teachers and student communities.
3. Apply to Google AdSense (applicants must be 18+; a parent or guardian can hold the account otherwise). Approval is not automatic.
4. After approval, add their script to index.html and the `ads.txt` file they give you. Place ads below results, never next to buttons.
5. Before showing ads: expand the Privacy section (ads use cookies), add a contact address, and use a Google-certified consent banner for visitors in the EEA, UK and Switzerland. Many students are children, so check child-privacy rules and ad settings (such as COPPA and GDPR).
6. Never click your own ads or ask others to.
