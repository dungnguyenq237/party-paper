# Advertising

Every page loads the AdSense script once for publisher `ca-pub-4289587558749574`, with the matching meta tag and `ads.txt`. Placement is decided by Auto ads in the AdSense account. The repository defines no ad units. `assets/ads.js` is a tested adapter for a manual unit; it stays off (`enabled: false`) and is not loaded.

- Pages for children set `requestNonPersonalizedAds` before the script.
- Ads and ad containers are hidden in print. The site works when ads are blocked.
- Tests stub the script. Never click live ads.

## For the account owner

These cannot be checked or changed from this repository:

1. Turn on a Google-certified consent message for the EEA, UK and Switzerland.
2. Decide on child-directed treatment. Many pages suit children; review Google's policy and tag the site or sections in AdSense.
3. In Auto ads, exclude areas around the workspace and play boards, and turn off vignettes if they interrupt a game.
4. Keep the privacy page in line with those choices.
