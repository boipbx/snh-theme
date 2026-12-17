# Avatar photo upload: what is needed to connect it

The account page already has the whole front end. This is the part that needs a small backend.

## What works today (theme only)

- Profile → Change avatar: initials, icon avatars, sporty presets and a colour. Saved on the device
  (`localStorage` keys `snh_vector_avatar`, `snh_avatar_colour`).
- "Your photo": choose a photo and see a round preview. Nothing is sent or saved while the setting below is off.

## Switch

Theme editor → Customer account template → SNH Elite member app → Profile photo → **Show "Upload a photo"**
(`avatar_upload`, off by default). When on, choosing a photo posts it to the endpoint below.

## Upload endpoint

- `POST /apps/elite/avatar` (a Shopify **app proxy** on the SNH Elite app, so the request is signed by Shopify and
  carries `logged_in_customer_id`).
- Body: `multipart/form-data`, one field `avatar` (JPEG, PNG or WebP, 5 MB max; the theme checks the size first).
- The app must: verify the proxy signature, reject when `logged_in_customer_id` is empty, check type and size again,
  resize to 512 × 512 (centre crop) and strip EXIF.
- Response: `200 { "url": "https://cdn.shopify.com/…/avatar.jpg" }`. Any other status shows
  "Photo upload isn't available yet" in the theme.

## Storage

- Shopify Files, through the Admin API: `stagedUploadsCreate` → upload → `fileCreate`. One file per customer;
  delete the previous file (`fileDelete`) when a new one is saved.

## Where the URL is saved

- Customer metafield **`custom.avatar`**, type `file_reference` (a plain URL also works: the theme accepts both).
  Written with `metafieldsSet` on the customer.
- The metafield needs storefront read access (Settings → Custom data → Customers → Avatar → Storefront access: Read).
- The theme reads it in `sections/snh-account-app.liquid` (`customer.metafields.custom.avatar`) and shows it in
  every avatar slot; a saved photo always wins over the presets.

## Removing a photo (not built yet)

- `DELETE /apps/elite/avatar`: delete the file, clear the metafield. The theme would then need a "Remove photo" link.
