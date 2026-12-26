# Contact and partnership forms

The website renders both forms in German, English and French. The CMS selects a form kind, heading and introduction. The browser only contacts Form.taxi when a validated live form is submitted. The optional newsletter and Startup-Karlsruhe checkboxes add preferences to the enquiry. They do not subscribe anyone automatically.

## Local review

Use Node 24, run `npm ci`, then run the following commands.

```sh
npm run build:ci
npm run preview -- --host 127.0.0.1
```

Open `/de/contact` and `/de/partner` on the printed URL. Repeat with `/en` and `/fr`. The CI build uses empty event and startup fixtures and clears both public form codes. Loopback hosts always simulate the submit event, including when a live build is previewed. No account is needed. Use fictitious data.

- Check native validation, the required declaration, optional preferences and the local test confirmation.
- Check keyboard navigation, the email alternative and the privacy link in each language.
- Check the network panel for requests to Tally, Sentry and Form.taxi during load, input and local submission.
- Run `node --test scripts/form-taxi.test.mjs` to check endpoint selection, the preview guard, the request and failure responses without making network calls.

## Before enabling delivery

1. Set up a PG account, agree the [processing agreement](https://docs.form.taxi/de/privacy) and review the privacy copy with the board. The provider handles IP address, user agent, time and approximate location on submission.
2. Create two forms, one for contact and one for partnerships. Verify their recipients, restrict sending to the intended domains and configure the `_gotcha` honeypot. Avoid external CAPTCHA or analytics unless separately reviewed.
3. Set the provider archive retention to 30 days and verify it in the panel. This is separate from the association's one-year mailbox policy and the deletion process for old Tally responses. Update the privacy wording to reflect the verified settings.
4. Configure the two public codes below in the build environment or as Docker build arguments. Use only the identifier after `/s/`, never a secret or a full URL. Rebuild to change these values.

| Build variable | Routes |
| --- | --- |
| `PUBLIC_FORM_TAXI_CONTACT` | `/{de,en,fr}/contact` |
| `PUBLIC_FORM_TAXI_PARTNER` | `/{de,en,fr}/partner` |

With neither code present, non-local hosts display an email fallback. An incomplete, identical or invalid pair fails the build. With JavaScript disabled the fields remain disabled and the email link is available.

## Staging verification

Before merging, use an approved non-loopback staging domain and synthetic submissions to verify delivery to each recipient, reply-to, language, spam settings and error handling. Check that the selected plan covers the expected submission volume. Remove the test records. Keep legacy deletion jobs until all older responses have expired.
