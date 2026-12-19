# Moover Shuttle Services: website redesign preview

Static one-page site. No framework, no trackers, no external requests.

- Look: taken from the Moover bus (cow spots, amber stripe, badge colours).
- Motion: GSAP, ScrollTrigger and Lenis, self-hosted. Visitors who prefer reduced motion get a still page.
- Trip planner: writes the full WhatsApp booking message and applies the booking rules (hours, Sundays, 13 seats).

Edit `index.template.html`, then run `python _dev/build.py`.

Preview only: `noindex` is set and `robots.txt` blocks crawling. Remove both before going live on moover.co.za.
