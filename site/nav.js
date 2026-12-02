// Shared navigation bar. Include with <script src="nav.js"></script> as the first element in <body>.
// Skipped when the page is opened by the renderer (?render).
(function () {
  if (new URLSearchParams(location.search).has("render")) return;
  const links = [
    ["index.html", "Home"],
    // ["constellation.html", "Constellation"],  // hidden for now, page still works
    ["circos.html", "Co-authorship"],
    ["treemap.html", "Papers by citations"],
    ["treemap.html?by=count", "Papers by count"],
    ["archive.html", "Archive"],
    ["methods.html", "Methods"],
  ];
  // Current page, including ?by=count so the two treemap links are told apart
  const by = new URLSearchParams(location.search).get("by");
  const here = (location.pathname.split("/").pop() || "index.html") + (by === "count" ? "?by=count" : "");
  const style = document.createElement("style");
  style.textContent = `
    #sitenav { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 20px; padding: 12px 24px;
      background: #160e22; border-bottom: 1px solid #3a2d52; font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 14px; text-align: left; }
    #sitenav .brand { color: #f4f1ff; font-weight: 600; text-decoration: none; margin-right: 12px; }
    #sitenav a.link { color: #b9b0d0; text-decoration: none; }
    #sitenav a.link:hover { color: #f4f1ff; }
    #sitenav a.link.here { color: #f4f1ff; border-bottom: 2px solid #f2b33d; }`;
  document.head.appendChild(style);
  const nav = document.createElement("nav");
  nav.id = "sitenav";
  nav.innerHTML = `<a class="brand" href="index.html">Thoracic Oncology Service Publications</a>` +
    links.slice(1).map(([href, label]) =>
      `<a class="link${href === here ? " here" : ""}" href="${href}">${label}</a>`).join("");
  document.body.prepend(nav);
})();
