// Kyklos passport page (demo).
// Reads ?id=KYK-XXXXXX, finds that garment in garments.json and draws the page.
// Nothing is stored or sent anywhere: no cookies, no localStorage, no analytics.

(function () {
  var app = document.getElementById("app");
  var dlg = document.getElementById("dlg");
  var garment = null;
  var claimed = false;

  var id = (new URLSearchParams(location.search).get("id") || "").trim().toUpperCase();

  fetch("../garments.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (data) {
      garment = (data.garments || []).find(function (g) { return String(g.id).toUpperCase() === id; });
      if (!garment) return notFound();
      document.title = garment.name + " · " + garment.brand + " · Kyklos passport";
      app.innerHTML = renderPassport(garment);
      wireButtons();
      window.scrollTo(0, 0);
    })
    .catch(function () { notFound(true); });

  // ---------- helpers ----------
  function fmtDate(iso) {
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return esc(iso);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function section(num, label, title, body, extraClass) {
    return '<section class="card ' + (extraClass || "") + '">' +
      '<p class="eyebrow">' + num + " · " + label + "</p>" +
      (title ? "<h2>" + title + "</h2>" : "") + body + "</section>";
  }
  function list(items) {
    return '<ul class="clean">' + (items || []).map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
  }
  function stats(items) {
    return '<div class="stats">' + (items || []).map(function (s) {
      return '<div class="stat"><div class="num">' + esc(s.value) + '</div><div class="lbl">' +
        esc(s.unit) + "<br>" + esc(s.label) + "</div></div>";
    }).join("") + "</div>";
  }
  var checkIcon = '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // ---------- the passport ----------
  function renderPassport(g) {
    var o = g.origin || {};
    var a = g.authenticity || {};
    var life = g.currentLife || (g.lifeStamps || []).length || 1;
    var nfc = String(a.method).toUpperCase() === "NFC";

    var photo = g.photo
      ? '<img src="../' + esc(g.photo) + '" alt="' + esc(g.name) + '">'
      : '<div class="ring-bg">' + kyklosRing({ ring: "#F3EEE6", dot: "none", stroke: 7 }) + '</div><span class="label">Product photo</span>';

    // 1. Product
    var hero =
      '<div class="topbar"><span class="brand-name">' + esc(g.brand) + '</span><span class="pill pill-denim">Life ' + esc(life) + "</span></div>" +
      '<div class="photo">' + photo + "</div>" +
      "<h1>" + esc(g.name) + "</h1>" +
      '<table class="facts">' +
      "<tr><td>Brand</td><td>" + esc(g.brand) + "</td></tr>" +
      "<tr><td>Colour</td><td>" + esc(g.colour) + "</td></tr>" +
      "<tr><td>Size</td><td>" + esc(g.size) + "</td></tr>" +
      "</table>" +
      '<span class="id-pill">Passport ID · ' + esc(g.id) + "</span>";

    // 2. Origin
    var origin = section("01", "Origin", "Made in " + esc(o.city ? o.city + ", " : "") + esc(o.country),
      '<div class="maker">' +
        (o.verifiedMaker ? '<div class="maker-badge">' + kyklosRing() + "<b>kyklos maker</b><small>VERIFIED</small></div>" : "") +
        "<div><div class=\"big\">" + esc(o.factory) + "</div>" +
        '<p class="muted">' + esc(o.city) + ", " + esc(o.country) + "</p>" +
        (o.verifiedMaker ? '<span class="pill pill-denim">Verified Kyklos Maker' + (o.makerSince ? " · " + esc(o.makerSince) : "") + "</span>" : "") +
        "</div></div>");

    // 3. Fibre
    var fibres = (g.fibres || []).map(function (f) {
      return '<div class="fibre"><div class="fibre-row"><span>' + esc(f.fibre) + "</span><span>" + esc(f.percent) + "%</span></div>" +
        '<div class="bar"><span style="width:' + Math.max(0, Math.min(100, Number(f.percent) || 0)) + '%"></span></div></div>';
    }).join("");
    var fibre = section("02", "Fibre", "What it’s made of",
      fibres + stats([
        { value: (g.recycledPercent || 0) + "%", unit: "recycled", label: "content" },
        { value: (g.organicPercent || 0) + "%", unit: "organic", label: "content" }
      ]));

    // 4. Care, repair, end of life
    var care = section("03", "Care, repair, recycle", "Keep it going",
      '<div class="sub"><h3>Care</h3>' + list(g.care) + "</div>" +
      '<div class="sub"><h3>Repair</h3>' + list(g.repair) + "</div>" +
      '<div class="sub"><h3>End of life</h3>' + list(g.endOfLife) + "</div>");

    // 5. Authenticity
    var genuine = section("04", "Proof it’s genuine", "",
      '<div class="genuine-row"><div class="check">' + checkIcon + "</div>" +
      '<div><div class="big">Genuine piece</div>' +
      '<p class="muted" style="margin:0">Serial ' + esc(a.serial) + " matches " + esc(g.brand) + "’s registry" +
      (a.checkedOn ? " · checked " + fmtDate(a.checkedOn) : "") + "</p></div></div>" +
      '<p style="margin-top:14px"><span class="pill pill-sand">' + (nfc ? "NFC secured" : "QR") + "</span></p>" +
      '<p class="muted" style="font-size:14px;margin:6px 0 0">' +
      (nfc ? "A secure NFC chip is sewn into the label. It can’t be cloned, so this piece can be proven genuine at every resale."
           : "A unique QR serial links this piece to its passport. Pieces above about €300 can also get a secure NFC tag.") + "</p>",
      "genuine");

    // 6. Claims: only claims with a document are shown
    var claimsList = (g.claims || []).filter(function (c) { return c.document && String(c.document).trim(); });
    var claims = section("05", "Claims", "What’s proven",
      claimsList.map(function (c) {
        var certified = String(c.type).toLowerCase() === "certified";
        return '<div class="claim"><div class="claim-text">' + esc(c.text) + "</div>" +
          (certified ? '<span class="pill pill-denim">Certified</span>' : '<span class="pill pill-outline">Declared by the brand</span>') +
          '<div class="claim-doc">Source: ' + esc(c.document) + "</div></div>";
      }).join("") +
      '<p class="legend"><b>Certified</b>: backed by a third-party certificate or test. <b>Declared by the brand</b>: backed by the brand’s or factory’s own document. No document, no claim.</p>');

    // 7. Durability & footprint
    var impact = section("06", "Durability and footprint", "Built to last",
      "<h3>Durability</h3>" + stats(g.durability) +
      '<h3 style="margin-top:20px">Environmental footprint</h3>' + stats(g.footprint) +
      '<p class="muted" style="font-size:14px;margin:12px 0 0">Footprint per garment, from fibre to store. Estimated (demo figures).</p>');

    // 8. Documents
    var docs = section("07", "Compliance documents", "The paperwork",
      (g.documents || []).map(function (d) {
        return '<a class="doc" href="' + esc(d.url || "#") + '"><span>' + esc(d.name) + "</span><span>→</span></a>";
      }).join(""));

    // 9. Life stamps
    var stamps = (g.lifeStamps || []).slice().sort(function (x, y) { return x.life - y.life; });
    var nextLife = stamps.length ? stamps[stamps.length - 1].life + 1 : 1;
    var lives = section("08", "Life stamps", "Its life so far",
      '<div class="stamps">' +
      stamps.map(function (s) {
        return '<div class="stamp"><div class="life">Life ' + esc(s.life) + "</div>" +
          '<div class="where">' + esc(s.event) + " · " + esc(s.place) + "</div>" +
          '<div class="where">' + fmtDate(s.date) + "</div></div>";
      }).join("") +
      '<div class="stamp next">Life ' + nextLife + " · your turn?</div></div>");

    // Actions + footer
    var actions =
      '<div class="actions">' +
      '<button class="btn btn-navy" id="btnClaim">Claim this piece</button>' +
      '<button class="btn btn-bordeaux" id="btnPass">Pass it on</button>' +
      "</div>";

    var access =
      '<div class="access"><b>Access level: Public view.</b> Business partner and regulator views exist but aren’t shown in this demo.</div>';

    return '<div class="hero">' + hero + "</div>" +
      '<div style="height:18px"></div>' +
      origin + fibre + care + genuine + claims + impact + docs + lives + actions + access + footer();
  }

  function footer() {
    return "<footer><div>Passport by " + kyklosLogo() + "</div>" +
      '<div class="accent" style="font-size:19px;margin-top:4px">Fashion, full circle.</div>' +
      '<span class="demo-tag">Demo · fictional data</span></footer>';
  }

  function notFound(loadError) {
    document.title = "Passport not found · Kyklos";
    app.innerHTML =
      '<div class="center">' +
      '<div class="big-ring">' + kyklosRing() + "</div>" +
      '<p class="eyebrow">Passport not found</p>' +
      "<h1>This piece is still <span class=\"accent\">finding its way.</span></h1>" +
      '<p class="muted" style="margin-top:16px">' +
      (loadError
        ? "We couldn’t load the passport data. Check your connection and try again."
        : "We couldn’t find a passport" + (id ? " for <b>" + esc(id) + "</b>" : "") + ". Check the code on the label and scan again.") +
      "</p>" +
      '<a class="btn btn-ghost" style="margin-top:26px" href="../">Back to Kyklos</a>' +
      "</div>" + footer();
  }

  // ---------- dialogs ----------
  function openDialog(html) {
    dlg.innerHTML = '<div class="dlg"><button class="close" aria-label="Close" data-close>×</button>' + html + "</div>";
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
  });

  function wireButtons() {
    document.getElementById("btnClaim").addEventListener("click", claimStep1);
    document.getElementById("btnPass").addEventListener("click", passStep1);
  }

  var demoNote = '<p class="note">Demo: nothing you enter is saved or sent. It disappears when you close this screen.</p>';

  // Claim: consent -> mock form -> confirmation
  function claimStep1() {
    if (claimed) return claimDone();
    openDialog(
      '<p class="eyebrow">Claim this piece</p><h2>Make it yours</h2>' +
      '<p class="muted">Claiming adds your life stamp to this ' + esc(garment.name.toLowerCase()) + " and unlocks owner-only care tips. You choose what to share.</p>" +
      '<label class="consent"><input type="checkbox" id="c1"><span><b>I own this piece.</b> Add my life stamp to its passport. (Needed to claim.)</span></label>' +
      '<label class="consent"><input type="checkbox" id="c2"><span>Share my name and email with <b>' + esc(garment.brand) + "</b> for care tips and repair offers. Optional, you can withdraw at any time.</span></label>" +
      '<label class="consent"><input type="checkbox" id="c3"><span>Tell me when a trade-in or resale offer fits this piece. Optional.</span></label>' +
      '<p class="muted" style="font-size:14px;margin-top:12px">Your data belongs to ' + esc(garment.brand) + ". Kyklos only processes it for them (GDPR).</p>" +
      '<button class="btn btn-navy" id="claimNext" disabled>Continue</button>');
    var c1 = document.getElementById("c1");
    var next = document.getElementById("claimNext");
    c1.addEventListener("change", function () { next.disabled = !c1.checked; });
    next.addEventListener("click", claimStep2);
  }

  function claimStep2() {
    openDialog(
      '<p class="eyebrow">Claim this piece · step 2</p><h2>Your life stamp</h2>' +
      '<form id="claimForm" autocomplete="off" novalidate>' +
      '<label class="field"><span>First name</span><input type="text" autocomplete="off" placeholder="e.g. Maria"></label>' +
      '<label class="field"><span>Email</span><input type="email" autocomplete="off" placeholder="name@example.com"></label>' +
      '<label class="field"><span>City for your stamp</span><input type="text" autocomplete="off" placeholder="e.g. Barcelona"></label>' +
      demoNote +
      '<button class="btn btn-navy" type="submit">Claim it</button></form>');
    document.getElementById("claimForm").addEventListener("submit", function (e) {
      e.preventDefault();
      e.target.reset();
      claimed = true;
      var b = document.getElementById("btnClaim");
      b.textContent = "Claimed ✓";
      claimDone();
    });
  }

  function claimDone() {
    var life = garment.currentLife || 1;
    openDialog(
      '<div class="done">' + kyklosRing() +
      '<p class="eyebrow">Claimed</p><h2>Life ' + esc(life) + " is yours.</h2>" +
      '<p class="muted">This ' + esc(garment.name.toLowerCase()) + " is now registered to you. " +
      '<span class="accent" style="font-size:20px">Every piece deserves a next life.</span></p>' +
      '<p class="note">Demo confirmation only. Nothing was stored or sent.</p>' +
      '<button class="btn btn-navy" data-close>Back to the passport</button></div>');
  }

  // Pass it on: two options -> mock confirmation
  function passStep1() {
    openDialog(
      '<p class="eyebrow">Pass it on</p><h2>Ready for its next owner?</h2>' +
      '<button class="choice" id="optTrade"><b>Trade in at a partner store</b><span class="muted">Bring it to a partner store and get store credit.</span></button>' +
      '<button class="choice" id="optList"><b>List on a resale site</b><span class="muted">One tap: the details are filled in from this passport.</span></button>');
    document.getElementById("optTrade").addEventListener("click", tradeIn);
    document.getElementById("optList").addEventListener("click", listResale);
  }

  function tradeIn() {
    openDialog(
      '<p class="eyebrow">Pass it on · trade in</p><h2>Choose a partner store</h2>' +
      '<label class="field"><span>Partner store (demo)</span><select id="store">' +
      "<option>Atelier Nefeli, Kolonaki, Athens</option>" +
      "<option>Partner department store, Thessaloniki</option>" +
      "<option>Partner concept store, Barcelona</option></select></label>" +
      '<div class="preview"><div><span>Piece</span><b>' + esc(garment.name) + "</b></div>" +
      "<div><span>Passport</span><b>" + esc(garment.id) + "</b></div>" +
      "<div><span>Genuine</span><b>Verified ✓</b></div></div>" +
      demoNote +
      '<button class="btn btn-bordeaux" id="tradeGo">Book trade-in</button>');
    document.getElementById("tradeGo").addEventListener("click", function () {
      var store = document.getElementById("store").value;
      passDone("Trade-in booked", "Bring the " + esc(garment.name.toLowerCase()) + " to <b>" + esc(store) +
        "</b>. They check the passport and give you store credit. The next owner adds the next life stamp.");
    });
  }

  function listResale() {
    var fibre = (garment.fibres || []).map(function (f) { return f.percent + "% " + f.fibre; }).join(", ");
    openDialog(
      '<p class="eyebrow">Pass it on · resale</p><h2>Your listing, ready</h2>' +
      '<p class="muted">Filled in from the passport. Only product data is shared, never your personal details.</p>' +
      '<div class="preview">' +
      "<div><span>Item</span><b>" + esc(garment.brand) + " " + esc(garment.name.toLowerCase()) + "</b></div>" +
      "<div><span>Colour · size</span><b>" + esc(garment.colour) + " · " + esc(garment.size) + "</b></div>" +
      "<div><span>Fibre</span><b>" + esc(fibre) + "</b></div>" +
      "<div><span>Made in</span><b>" + esc((garment.origin || {}).country) + "</b></div>" +
      "<div><span>Authenticity</span><b>Verified by Kyklos ✓</b></div></div>" +
      '<label class="field"><span>Resale site (demo)</span><select><option>Partner resale site A</option><option>Partner resale site B</option></select></label>' +
      demoNote +
      '<button class="btn btn-bordeaux" id="listGo">List it</button>');
    document.getElementById("listGo").addEventListener("click", function () {
      passDone("Listed", "Your " + esc(garment.name.toLowerCase()) +
        " is listed with its verified passport. When it sells, the new owner scans, claims it and adds the next life stamp.");
    });
  }

  function passDone(title, text) {
    openDialog(
      '<div class="done">' + kyklosRing() +
      '<p class="eyebrow">Pass it on</p><h2>' + title + "</h2>" +
      '<p class="muted">' + text + "</p>" +
      '<p class="note">Demo confirmation only. Nothing was booked, listed, stored or sent.</p>' +
      '<button class="btn btn-navy" data-close>Back to the passport</button></div>');
  }
})();
