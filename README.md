# BYREX app

Static web app (no build step). Content lives in:

- `data.json` — analyses (`analyses`) and the week's economic news with gold predictions (`news`)
- `world.json` — world news cards (`cat`: politics, economy, energy, security, tech, kurdistan)
- `config.js` — app name, broker link, minimum deposit, monthly price

Hosted on Netlify from this repository; every push to `main` redeploys.
