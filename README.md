# Kyklos passport demo

A demo of the Kyklos customer page for the 9 Dec pitch. Scan a garment's QR code and its Digital Product Passport opens in the browser. It's a static site: no app, no login, no backend, no cookies, no tracking. Fonts are stored in the site, so no outside services are called. All data is fictional.

- Live site: `https://jrbean6.github.io/kyklos-passport-demo/`
- A passport: `…/p/?id=KYK-F00A99`
- Print sheet: `…/qr-sheet.html`

## What's where

| File | What it is |
|---|---|
| `garments.json` | **All garment data. This is the only file you normally edit.** |
| `p/index.html` | The passport page (reads `?id=` from the link) |
| `index.html` | Simple home page |
| `qr-sheet.html` | Printable QR tags (made by the script, don't edit by hand) |
| `qr/` | One QR image per garment (made by the script) |
| `photos/` | Optional product photos |
| `tools/make_qr.py` | Makes the QR images and the print sheet |
| `style.css`, `kyklos.js`, `passport.js`, `fonts/` | Styles, scripts and fonts |

## Edit a garment

1. Open `garments.json` in any text editor (TextEdit in plain-text mode, or VS Code).
2. Change the text between the quotes. Keep the quotes, commas and brackets as they are.
3. Check it's still valid: paste it into jsonlint.com. One missing comma breaks every page.
4. Upload the changed file to GitHub (see "Publish changes" below).

Things to know:

- **Claims need a source.** Each claim has `"type"`: `"certified"` (third-party certificate or test) or `"declared"` (the brand's or factory's own document), and a `"document"` name. A claim with an empty `"document"` is not shown. No document, no claim.
- **Numbers** in `durability` and `footprint` are short text (`"value"`, `"unit"`, `"label"`). Three of each looks best.
- **Life stamps:** add one per owner. `"date"` is written `YYYY-MM-DD`. Set `"currentLife"` to the latest life number.
- **Authenticity:** `"method"` is `"QR"` or `"NFC"`. It sets the "QR" or "NFC secured" badge.
- **Photo:** put a JPG in `photos/` (portrait or square, under 500 KB) and set `"photo": "photos/linen-shirt.jpg"`. Leave it `""` to show the placeholder.

## Add a garment

1. Make a new hard-to-guess ID. In Terminal:
   ```
   python3 -c "import secrets; print('KYK-' + secrets.token_hex(3).upper())"
   ```
2. In `garments.json`, copy a whole garment block, from its `{` to its matching `},`, and paste it after the last garment. Put a comma between garments, but not after the last one.
3. Change the `"id"` to the new ID, then change the rest of the details.
4. Make the QR codes again (next section) and upload.

## Make or reprint QR codes

One-time setup, in Terminal:

```
python3 -m pip install --user qrcode pillow
```

Then, each time garments change:

```
cd path/to/kyklos-passport-demo
python3 tools/make_qr.py
```

The script reads `"siteUrl"` at the top of `garments.json` and writes one QR image per garment to `qr/`. It also rebuilds `qr-sheet.html`. To print, open `qr-sheet.html` (on the live site or from your computer). Then print with scale at **100% / Actual size** and "Background graphics" on. Each QR is 3 cm. Cut along the dashed lines.

Test before the pitch: scan a printed tag with your phone camera and with the iPad, on mobile data, not only wifi.

## Publish changes

The site is hosted free on GitHub Pages from the `kyklos-passport-demo` repository.

1. Open the repository on github.com, then **Add file → Upload files**.
2. Drag in the changed files. For changes in a folder, drag the whole folder, e.g. `qr`.
3. Click **Commit changes**.
4. Wait about 1–2 minutes, then reload the page. If you still see the old version, reload again. The phone may cache it for a few minutes.

The QR codes contain the site address, not the garment data. So you can edit a garment without reprinting its QR. Reprint only when you add a garment or the site address changes.

## Demo limits (on purpose)

- "Claim this piece" and "Pass it on" are mock screens. Nothing is stored or sent, and the form is cleared on submit.
- Only the public view exists. Business partner and regulator views are mentioned, not built.
- IDs are hard to guess but not secret. Anyone with the link can see a passport, as with a real public passport. Don't put real personal data in `garments.json`, because the repository is public.
