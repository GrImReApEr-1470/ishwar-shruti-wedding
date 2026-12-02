# ishwar-shruti-wedding

Interactive wedding invitation with event details, a photo gallery, WhatsApp RSVP links,
private photo uploads, and a moderated digital guestbook.

## Project structure

- `index.html` - semantic document markup and wedding configuration
- `styles.css` - presentation and responsive layout
- `app.js` - interactions, galleries, uploads, guestbook, countdown, and personalization
- `assets/images/artwork/` - decorative WebP artwork used by the stylesheet
- `assets/images/gallery/` - pre-wedding WebP gallery photos

The wedding-specific values remain in the `wedding-config` JSON block in `index.html`.
Keeping presentation and behavior in separate files makes them easier to edit, cache, and
maintain without changing the invitation markup.

Keep the `assets/` directory alongside the HTML, CSS, and JavaScript files. The local
personalization export downloads an HTML file that references these project assets; place
the exported file in the project root to preview it with the same design and gallery.

## Preview

Open `index.html` directly for the local setup/export workflow, or serve the directory with
VS Code Live Server or another static web server.
