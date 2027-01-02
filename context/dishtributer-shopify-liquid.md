# Implementing the Dishtributer API in a Shopify theme (Liquid)

Instructions for adding Dishtributer table reservations and review collection to another restaurant's Shopify theme. They are derived from the working El Padre integration (React/Vite) and describe the same behaviour in Liquid plus vanilla JavaScript.

Reference implementation in the El Padre repo:

| Concern | File |
| --- | --- |
| Base URL, key, headers | `src/config/dishtributer.ts` |
| Reservation form, slot generation, booking POST | `src/components/BookingForm.tsx` |
| Review gate, feedback POST | `src/pages/reviews.tsx` |

## 1. Before writing code

Two things must come from Dishtributer for the new restaurant. Nothing works without them.

1. **The venue's own API key** (format `dt_…`). Do not reuse El Padre's key: the key identifies the venue, so bookings would land in El Padre's dashboard.
2. **Every storefront origin allow-listed for that key.** The API rejects any request whose `Origin` is not registered for the key (`403 Forbidden: Origin not allowed`), and rejects requests with no `Origin`/`Referer` at all. For a Shopify store, ask for all of these:
   - `https://<store>.myshopify.com`
   - the custom domain, both `https://example.com` and `https://www.example.com`
   - `http://127.0.0.1:9292` if you develop with `shopify theme dev`
   - shared preview links (`https://<hash>.shopifypreview.com`) change per link, so they will normally fail; test on the myshopify domain with `?preview_theme_id=` instead

Because of the origin check, the API can only be called from the browser. Liquid runs on Shopify's servers and cannot make HTTP requests, so Liquid's job is limited to rendering markup, settings and translations; all API calls happen in a theme JavaScript asset.

The key is public by design (it ships in client-side code and is protected by the origin allow-list), so storing it in a theme setting is fine.

## 2. API reference

Base URL: `https://dash.dishtributer.com/api`

Headers on every request:

```
Content-Type: application/json
x-api-key: <venue key>
```

CORS preflight allows `content-type` and `x-api-key`. Errors are JSON `{ "error": "<message>" }` with a non-2xx status: `401` for an invalid key, `403` for a rejected origin.

### GET `/public/config`

Returns the venue's booking services and review links. Verified response shape:

```json
{
  "bookingConfig": {
    "autoConfirmEnabled": true,
    "autoConfirmMinGuests": 2,
    "autoConfirmMaxGuests": 4,
    "autoConfirmMinDaysInAdvance": 4,
    "services": [
      {
        "id": "<uuid>",
        "name": "Brunch",
        "intervalMinutes": 15,
        "default": { "startTime": "08:00", "endTime": "11:30" },
        "overrides": { "tuesday": null, "wednesday": null }
      },
      {
        "id": "<uuid>",
        "name": "Dîner",
        "intervalMinutes": 30,
        "default": { "startTime": "18:30", "endTime": "22:30" }
      }
    ]
  },
  "reviewsConfig": {
    "googleReviewUrl": "https://…",
    "tripAdvisorReviewUrl": "https://…"
  }
}
```

- `overrides` is optional. Keys are lowercase English weekday names. A time range replaces `default` for that weekday; `null` means the service is closed that weekday.
- `tripAdvisorReviewUrl` may be absent.
- Service names and ids are set in the Dishtributer dashboard and can change. Never hardcode an id unless a rule truly needs to target one service, and then keep it in a theme setting.

### POST `/public/bookings`

```json
{
  "guestName": "Jane Doe",
  "bookingDate": "2026-12-24",
  "bookingTime": "19:00",
  "serviceId": "<uuid from config>",
  "adultsCount": 2,
  "childrenCount": 0,
  "phone": "+33612345678",
  "email": "jane@example.com",
  "notes": "[Terrasse] Birthday",
  "enablePreOrder": false
}
```

- `bookingDate` is `YYYY-MM-DD`, `bookingTime` is 24-hour `HH:MM`. Counts are numbers, not strings.
- `bookingTime` and `serviceId` are omitted when the venue has no services configured or no slot is offered for the date.
- `phone` is sent in international format with the dial code.
- There is no seating field. El Padre prefixes the notes with `[Intérieur]` or `[Terrasse]` so staff see the preference in the dashboard.
- `enablePreOrder` is `true` only when the guest accepts the pre-order offer (see 4.4).
- Success is any 2xx. El Padre does not read the success body, so its shape is not documented here; do not depend on it without checking.

### POST `/public/reviews`

```json
{ "starCount": 3, "text": "Service was slow", "customerEmail": "jane@example.com" }
```

`customerEmail` is optional and omitted when empty. Success is any 2xx.

## 3. Theme structure

```
config/settings_schema.json            add a "Dishtributer" settings group
sections/dishtributer-booking.liquid   reservation form
sections/dishtributer-reviews.liquid   review gate
snippets/dishtributer-config.liquid    JSON config handed to the JS
assets/dishtributer.js                 shared fetch helper
assets/dishtributer-booking.js         form logic
assets/dishtributer-reviews.js         review logic
assets/dishtributer.css
templates/page.reservation.json        page template using the booking section
templates/page.reviews.json            page template using the reviews section
locales/*.json                         all visible strings
```

Then create two pages in the Shopify admin and assign them the `reservation` and `reviews` templates.

### 3.1 Theme settings

In `config/settings_schema.json`:

```json
{
  "name": "Dishtributer",
  "settings": [
    { "type": "text", "id": "dishtributer_api_key", "label": "API key" },
    { "type": "text", "id": "dishtributer_timezone", "label": "Restaurant timezone (IANA)", "default": "Europe/Paris" },
    { "type": "number", "id": "dishtributer_lead_minutes", "label": "Minimum notice (minutes)", "default": 60 },
    { "type": "number", "id": "dishtributer_large_group", "label": "Offer pre-order above this many adults", "default": 7 }
  ]
}
```

### 3.2 Config snippet

`snippets/dishtributer-config.liquid` passes settings and translated strings to JavaScript. Always use the `json` filter so values are escaped correctly.

```liquid
<script type="application/json" id="dishtributer-config">
  {
    "apiBase": "https://dash.dishtributer.com/api",
    "apiKey": {{ settings.dishtributer_api_key | json }},
    "timezone": {{ settings.dishtributer_timezone | json }},
    "leadMinutes": {{ settings.dishtributer_lead_minutes | json }},
    "largeGroupThreshold": {{ settings.dishtributer_large_group | json }},
    "locale": {{ request.locale.iso_code | json }},
    "strings": {
      "errorRequired": {{ 'dishtributer.booking.error_required' | t | json }},
      "errorEmail": {{ 'dishtributer.booking.error_email' | t | json }},
      "errorPhone": {{ 'dishtributer.booking.error_phone' | t | json }},
      "errorGeneric": {{ 'dishtributer.booking.error_generic' | t | json }},
      "timeNone": {{ 'dishtributer.booking.time_none' | t | json }}
    }
  }
</script>
```

### 3.3 Shared fetch helper

`assets/dishtributer.js`:

```js
window.Dishtributer = (() => {
  const config = JSON.parse(document.getElementById('dishtributer-config').textContent);
  const headers = { 'Content-Type': 'application/json', 'x-api-key': config.apiKey };

  async function request(path, body) {
    const res = await fetch(config.apiBase + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || config.strings.errorGeneric);
    }
    return res.json().catch(() => ({}));
  }

  return {
    config,
    getConfig: () => request('/public/config'),
    createBooking: (payload) => request('/public/bookings', payload),
    createReview: (payload) => request('/public/reviews', payload),
  };
})();
```

### 3.4 Section skeleton

`sections/dishtributer-booking.liquid`:

```liquid
{{ 'dishtributer.css' | asset_url | stylesheet_tag }}
{% render 'dishtributer-config' %}

<dishtributer-booking class="dishtributer-booking">
  <form data-step="form" novalidate>
    <input name="name" required placeholder="{{ 'dishtributer.booking.name_placeholder' | t }}">
    <input name="date" type="date" required>
    <input name="adults" type="number" inputmode="numeric" min="1" max="50" value="2">
    <input name="children" type="number" inputmode="numeric" min="0" max="50" value="0">

    <div data-slots>{{ 'dishtributer.booking.time_hint' | t }}</div>

    <fieldset>
      <label><input type="radio" name="seating" value="interieur"> {{ 'dishtributer.booking.seating_inside' | t }}</label>
      <label><input type="radio" name="seating" value="terrasse"> {{ 'dishtributer.booking.seating_terrace' | t }}</label>
    </fieldset>

    <input name="phone" type="tel" inputmode="tel" required>
    <input name="email" type="email" required>
    <textarea name="notes" rows="3"></textarea>

    <p data-error role="alert" hidden></p>
    <button type="submit">{{ 'dishtributer.booking.submit' | t }}</button>
  </form>

  <div data-step="preorder" hidden>…yes / no buttons…</div>
  <div data-step="success" hidden>…recap…</div>
</dishtributer-booking>

<script src="{{ 'dishtributer.js' | asset_url }}" defer></script>
<script src="{{ 'dishtributer-booking.js' | asset_url }}" defer></script>

{% schema %}
{
  "name": "Dishtributer booking",
  "settings": [],
  "blocks": [
    {
      "type": "closed_date",
      "name": "Closed date",
      "settings": [
        { "type": "text", "id": "date", "label": "Date (YYYY-MM-DD)" },
        { "type": "text", "id": "notice", "label": "Message" }
      ]
    },
    {
      "type": "special_date",
      "name": "Fixed seatings",
      "settings": [
        { "type": "text", "id": "date", "label": "Date (YYYY-MM-DD)" },
        { "type": "text", "id": "service_id", "label": "Service id the seatings replace" },
        { "type": "text", "id": "times", "label": "Seatings, comma separated (18:00,19:30,21:00)" },
        { "type": "number", "id": "seating_minutes", "label": "Seating length in minutes (optional)" },
        { "type": "text", "id": "notice", "label": "Message" }
      ]
    }
  ],
  "presets": [{ "name": "Dishtributer booking" }]
}
{% endschema %}
```

The blocks are optional. At El Padre these date rules are hardcoded constants (`CLOSED_DATES`, `SPECIAL_DATES`, `TERRACE_ONLY_EVENINGS`) and need a deploy to change. As section blocks, the restaurant can edit them in the theme editor. Render them into the config JSON by looping over `section.blocks`. Leave them out entirely if the new restaurant has no such rules.

## 4. Booking form logic

Write `assets/dishtributer-booking.js` as a custom element (`customElements.define('dishtributer-booking', …)`), with no framework and no build step.

### 4.1 Load the config once

Call `Dishtributer.getConfig()` when the element connects and keep `bookingConfig.services`. If the call fails, do not block the form: hide the time picker and let the guest submit without `bookingTime` and `serviceId`.

### 4.2 Generate time slots

Slots are computed in the browser from the config; there is no availability endpoint. Recompute whenever the date changes, and clear any selected slot.

```js
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const toMinutes = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const pad = (n) => String(n).padStart(2, '0');

// dateStr: "YYYY-MM-DD". nowMinutes: minutes since midnight at the restaurant,
// or null when dateStr is not today.
function buildSlots(service, dateStr, nowMinutes, leadMinutes) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(y, mo - 1, d).getDay()];

  let range = service.default;
  if (service.overrides && weekday in service.overrides) range = service.overrides[weekday];
  if (!range || service.intervalMinutes < 1) return [];   // null override = closed

  const slots = [];
  const last = toMinutes(range.endTime) - service.intervalMinutes;
  for (let m = toMinutes(range.startTime); m <= last; m += service.intervalMinutes) {
    if (nowMinutes !== null && m < nowMinutes) continue;   // past: hide
    slots.push({
      time: `${pad(Math.floor(m / 60))}:${pad(m % 60)}`,
      disabled: nowMinutes !== null && m < nowMinutes + leadMinutes,   // too soon: show disabled
    });
  }
  return slots;
}
```

Rules, all taken from the El Padre form:

- The last bookable slot is one interval before `endTime`. A 08:00–11:30 service with a 15-minute interval ends at 11:15.
- A weekday override wins over `default`; `null` means closed that day.
- Slots already past are hidden. Slots inside the notice period are shown but disabled.
- Render one group per service, headed by `service.name`, and skip services with no slots. If no service has slots for the date, show the "no availability" message.
- A time is mandatory only when at least one slot is offered for the chosen date.
- El Padre uses 60 minutes of notice, reduced to 15 for any service whose name contains "brunch". Use the single theme setting unless the new restaurant asks for per-service notice.

Compute "today" and "now" in the restaurant's timezone, not the visitor's, so a guest booking from abroad sees the right slots:

```js
function restaurantNow(timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}
```

Set the date input's `min` to `restaurantNow(tz).date`. Pass `minutes` to `buildSlots` only when the chosen date equals that date.

### 4.3 Validate

Before sending, check in this order and show one translated message in `[data-error]`:

1. The date is not a closed date.
2. Name, date, adults, phone and email are filled.
3. Email matches `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
4. The phone number, with dial code, has 6 to 15 digits.
5. A slot is selected, if slots are offered.

For the phone field El Padre uses a country select (dial code) beside a national-number input and joins them on submit; see `src/config/countryDialCodes.ts`. A simpler acceptable version is one `tel` input that requires a leading `+`.

### 4.4 Submit

```js
async submit(enablePreOrder) {
  if (this.submitting) return;            // double-submit guard
  this.submitting = true;
  this.submitButton.disabled = true;

  const notes = this.field('notes').trim();
  const tag = { interieur: '[Intérieur]', terrasse: '[Terrasse]' }[this.seating];

  try {
    await Dishtributer.createBooking({
      guestName: this.field('name').trim(),
      bookingDate: this.field('date'),
      adultsCount: Number(this.field('adults')) || 0,
      childrenCount: Number(this.field('children')) || 0,
      notes: tag ? [tag, notes].filter(Boolean).join(' ') : notes,
      phone: this.fullPhone,
      email: this.field('email').trim(),
      ...(this.selectedTime && { bookingTime: this.selectedTime }),
      ...(this.selectedServiceId && { serviceId: this.selectedServiceId }),
      enablePreOrder,
    });
    this.showStep('success');
  } catch (err) {
    this.showError(err.message);
  } finally {
    this.submitting = false;
    this.submitButton.disabled = false;
  }
}
```

- When adults exceed the large-group threshold (more than 7 at El Padre), show the pre-order step first and call `submit(true)` or `submit(false)` from its two buttons. Otherwise call `submit(false)` directly.
- The guard against double submission matters: a second click creates a second booking.
- On success, replace the form with a recap (name, date, time, guests, seating, notes, phone). Do not redirect.
- The API's own error message is shown to the guest when present, otherwise the generic translated one.

### 4.5 Optional behaviours from El Padre

Port these only if the new restaurant wants them.

- **Deep link.** `?date=YYYY-MM-DD` preselects the date. Ignore values that are malformed, not real dates, or in the past.
- **Fixed seatings.** On a listed date, one service's generated slots are replaced by a fixed list of times. With `seating_minutes` set, the recap shows a start–end window and every other service stops before the first seating.
- **Slot-specific notices and forced seating.** A date or slot can force inside-only or terrace-only; the other seating button is disabled and the value is set automatically.
- **Modal.** El Padre also opens the form in a full-screen modal bound to the `#reservation` hash. In a theme, a `<dialog>` in `theme.liquid` that renders the same section markup gives the same result.

## 5. Reviews page

Flow implemented in `src/pages/reviews.tsx`:

1. On load, call `getConfig()` and read `reviewsConfig.googleReviewUrl` and `reviewsConfig.tripAdvisorReviewUrl`. Keep a fallback Google review URL in a section setting in case the call fails.
2. The guest picks 1 to 5 stars.
3. **5 stars:** show a short "redirecting" state, then after about 900 ms `window.location.assign()` to a public review site. El Padre sends 70% to TripAdvisor and 30% to Google when a TripAdvisor URL exists, otherwise always Google. Make the split a section setting.
4. **1 to 4 stars:** show a feedback form with a required text and an optional email, then `createReview({ starCount, text, customerEmail })`. Show a thank-you state on success. Use the same double-submit guard as the booking form.

The page must stay out of search engines and the sitemap. In Shopify:

- Set the page's `seo.hidden` metafield (namespace `seo`, key `hidden`, type integer) to `1`. This adds `noindex` and removes the page from `sitemap.xml`.
- As a second layer, in `layout/theme.liquid`:

```liquid
{% if template.suffix == 'reviews' %}
  <meta name="robots" content="noindex, nofollow">
{% endif %}
```

- Do not link the page from navigation. It is reached by QR code or direct link.

## 6. Translations

Put every visible string in `locales/<lang>.json` under a `dishtributer` namespace and use the `t` filter. Strings needed by JavaScript go through the config snippet (3.2). The key list in El Padre's `src/config/labels.json` (`booking_*` and `review_*`, with French, English and Spanish values) is a ready source for wording.

Service names come from the API in the language the restaurant typed them in the dashboard; they are not translated.

Format the recap date with `toLocaleDateString(config.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })`.

## 7. Testing checklist

Test bookings and reviews are real: they reach the restaurant's dashboard and may trigger emails. Tell the restaurant before testing and have them delete the test entries.

- [ ] `GET /public/config` returns 200 from the myshopify domain, the custom domain (with and without `www`), and the local dev origin. A 403 means that origin is not allow-listed.
- [ ] Slots match the dashboard hours for a normal weekday, a weekday with an override, and a closed weekday.
- [ ] For today, past slots are hidden and slots inside the notice period are disabled.
- [ ] With the device timezone changed, slots for today still follow the restaurant's time.
- [ ] A booking with a slot arrives in the dashboard with the right service, time, counts, phone format and seating tag in the notes.
- [ ] A group above the threshold sees the pre-order step and `enablePreOrder` arrives as chosen.
- [ ] Double-clicking submit creates one booking.
- [ ] With the config request blocked, the form still submits without a time.
- [ ] A 5-star rating redirects; a 1 to 4-star rating posts feedback and appears in the dashboard.
- [ ] The reviews page has `noindex` in its source and is absent from `/sitemap.xml`.
- [ ] Each theme language shows translated labels and error messages.
