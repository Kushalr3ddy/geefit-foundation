# GeeFit Global Foundation — Fight Hunger (website)

Static, mobile-friendly landing site for **GeeFit Global Foundation (R)** and its
**Fight Hunger** initiative. Pre-launch brochure site — programmes are marked
"opening shortly".

## Structure

```
site/                     # everything under here is what GitHub Pages serves
  index.html              # Home
  about/index.html        # About / mission
  programmes/index.html   # Community Kitchen, Food Supply Chain, Relief, Volunteers
  get-involved/index.html # Volunteer / partner / stay in touch
  contact/index.html      # Contact details + form
  assets/
    styles.css            # green / cream / orange theme (poster 2)
    script.js             # mobile nav, stat count-up, scroll reveal, stub forms
    brand/                # logo mark + icons
  site.webmanifest
.github/workflows/static.yml   # deploys ./site to GitHub Pages on push to main
```

Scaffolding/design-system conventions follow the sibling repo
`Mikhil31/geefit` (the separate GeeFit Expo project).

## Deploy

Push to `main`; the Pages workflow publishes `./site`. In the repo:
**Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Notes / to confirm

- Forms are front-end stubs (no backend yet).
- A few values are placeholders: registration number, full postal address.
- Contact: geefitglobalfoundation@gmail.com · +91 94825 29566
- Kannada tagline on the home page is transcribed from the poster — verify.
