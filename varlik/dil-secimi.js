(function () {
  "use strict";

  const key = "seyyah-language";
  const root = document.documentElement;
  const links = [...document.querySelectorAll("[data-dil-sec]")];

  for (const link of links) {
    const destination = link.href;
    function updateLink() {
      const target = new URL(destination);
      const targetKeys = new Set(target.searchParams.keys());
      for (const [name, value] of new URLSearchParams(location.search)) {
        if (!targetKeys.has(name)) target.searchParams.append(name, value);
      }
      if (location.hash && !target.hash) target.hash = location.hash;
      link.href = target.href;
    }
    updateLink();
    link.addEventListener("auxclick", updateLink);
    link.addEventListener("contextmenu", updateLink);
    link.addEventListener("click", () => {
      updateLink();
      try { localStorage.setItem(key, link.hreflang); } catch {}
    });
  }

  if (root.lang !== "tr") return;
  const available = new Set([...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((link) => link.hreflang));
  let preference;
  try { preference = localStorage.getItem(key); } catch {}
  if (!preference && root.hasAttribute("data-dil-ana")) {
    const browserLanguage = (navigator.languages?.length ? navigator.languages : [navigator.language])
      .map((locale) => locale?.toLowerCase().split("-")[0])
      .find((locale) => locale === root.lang || available.has(locale));
    if (browserLanguage === "it" || browserLanguage === "fr") preference = browserLanguage;
  }
  const link = links.find((item) => item.hreflang === preference && available.has(preference));
  if (link) location.replace(link.href);
}());
