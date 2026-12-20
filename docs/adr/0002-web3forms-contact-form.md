# Send the Contact form through Web3Forms

The Contact form posts straight from the browser to Web3Forms, which emails the message to Lochana. That is the site's
one runtime request to a third party, and it happens only when someone sends a message; even the font is self-hosted.

The Web3Forms access key belongs in the source, not in a build secret. Web3Forms designs it to be public, as every
visitor's browser sends it, so treating it as a secret would add a build-time variable and protect nothing. Until
Lochana's own key is supplied it is a Placeholder, so a production build fails rather than ship a form that cannot
send.

## Considered Options

- **Contact links only:** rejected; a form lowers the effort of a first message.
- **A Netlify Function that sends the mail:** rejected for now; the site is static files only, and a function brings
  server code, a mail provider and its secrets to maintain.
- **Netlify Forms:** rejected for now; it ties the form to the host and stores messages in the Netlify dashboard
  rather than delivering them to an inbox by default.
- **hCaptcha on the form:** rejected; a third-party script and cookies, extra friction for visitors, and a risk to the
  smoke test's no-console-errors and axe checks. Web3Forms' honeypot field is the only spam guard until spam shows up.

## Consequences

- Anyone can copy the access key and send mail to Lochana's inbox; restricting the key to the site's domain in the
  Web3Forms dashboard limits this.
- Tests must never submit to Web3Forms; they intercept the request instead.
