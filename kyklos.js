// Shared bits: the Kyklos ring symbol and the logo.
// The ring is open at the top right; the dot in the gap is "the next owner".

function kyklosRing(opts) {
  opts = opts || {};
  var ring = opts.ring || "#4C6F96";
  var dot = opts.dot || "#6E1F2B";
  var stroke = opts.stroke || 13;
  return '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<path d="M84.77 40.68 A36 36 0 1 1 56.25 14.55" fill="none" stroke="' + ring +
    '" stroke-width="' + stroke + '" stroke-linecap="round"/>' +
    (dot === "none" ? "" : '<circle cx="77" cy="20.5" r="7.5" fill="' + dot + '"/>') +
    "</svg>";
}

function kyklosLogo(extraClass) {
  return '<span class="logo ' + (extraClass || "") + '" aria-label="kyklos">kykl' +
    kyklosRing({ stroke: 16 }) + "s</span>";
}

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Fill any <span data-logo></span> on the page with the logo.
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-logo]").forEach(function (el) {
    el.outerHTML = kyklosLogo(el.getAttribute("data-logo"));
  });
});
