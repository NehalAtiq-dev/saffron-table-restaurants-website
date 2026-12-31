# Saffron Table

Saffron Table is a responsive restaurant website concept for a premium dining experience in Gujranwala, Pakistan. It is built with semantic HTML, CSS and vanilla JavaScript; no build step or runtime packages are required. The existing black, burgundy and gold identity and local food photography are retained.

## Run locally

Serve the project folder over HTTP so the locally stored video can load correctly. For example, with Python installed:

```powershell
python -m http.server 8080
```

Then visit `http://localhost:8080`. VS Code Live Server or another static HTTP server works as well. Opening the HTML file directly may prevent browser video playback.

## Features

- Responsive sticky navigation, mobile menu and active section states
- Two-column desktop hero with responsive local food photography and a video modal
- Thirteen sample menu items across starters, burgers, pizza, pasta, main course, BBQ, desserts and drinks
- Category filters, featured/full menu controls and a frontend cart with quantity, removal and USD subtotal
- Restaurant story, highlights, experience, sample offers and four service features
- Six clearly labelled demo testimonials in an auto-advancing, pause-on-hover/focus, swipeable carousel
- Gallery lightbox with keyboard controls and focus return
- Validated reservation, contact and newsletter forms with honest frontend-only status messages
- Back-to-top control, visible keyboard focus, reduced-motion support and lazy-loaded below-fold images

## Demo limitations and supplied content

This is a static frontend demonstration. Cart changes are kept in page memory only: no orders or payments are submitted. Reservation details are validated but not sent, stored or booked. Contact and newsletter forms are likewise not connected to a service. The menu prices are illustrative USD amounts, and testimonials, contact details, opening hours and restaurant copy are sample content rather than verified business information. Social icons link to generic platform pages because no Saffron Table accounts were supplied.

The cooking clip at `assets/videos/restaurant-food.mp4` is Pexels stock video #3191902; see the [Pexels license](https://www.pexels.com/license/). Its local poster is stored alongside it. The clip is loaded only when the video modal is opened (`preload="none"`). Opening the modal requests playback; if a browser blocks autoplay, use the native video controls. Existing restaurant and food images remain organized in `assets/images/`.

## Performance and accessibility

Local JPEG images are resized/compressed; the image set, including the video poster, totals about 1.03 MB. The 4.33 MB MP4 is not preloaded. The hero image is prioritized and below-the-fold images use native lazy loading with intrinsic dimensions. The page uses lightweight CSS/JavaScript animations, disables motion when `prefers-reduced-motion` is enabled, and provides keyboard focus indicators and labelled controls. Google Fonts are requested with local system fallbacks. No formal slow-network benchmark has been run.

## Verification

The page was tested in a browser through a local HTTP server. Layout and horizontal overflow were checked at 360, 390, 768, 1024, 1280 and 1440 CSS pixels; all local images loaded. Tests covered navigation targets, mobile menu, every menu category, full-menu controls, offer filters, cart totals/quantity/removal/reservation handoff, video playback and modal controls, gallery navigation, testimonial arrows/autoplay/pause, valid and invalid forms, and back-to-top. The video decoded and played locally (12.2 seconds); native controls, volume, fullscreen, Escape and scroll locking were verified. No JavaScript errors were observed in those checks. Slow-network throttling was not benchmarked. Frontend tests do not verify real reservations, contact delivery, newsletter subscriptions, payments or order submission.
