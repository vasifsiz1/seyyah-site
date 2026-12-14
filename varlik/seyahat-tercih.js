(function () {
  "use strict";
  var key = "seyyah-seyahat-tercihleri";
  var en = document.documentElement.lang === "en";
  var it = document.documentElement.lang === "it";
  var fr = document.documentElement.lang === "fr";
  var tercih = {};
  try { tercih = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) {}
  var sehirler = {
    istanbul: { id: "istanbul", ad: en || it || fr ? "Istanbul" : "İstanbul", ulke: "TR", la: 41.01, lo: 28.98 },
    ankara: { ad: "Ankara", ulke: "TR", la: 39.93, lo: 32.86 },
    izmir: { ad: it ? "Smirne" : en || fr ? "Izmir" : "İzmir", ulke: "TR", la: 38.42, lo: 27.14 },
    antalya: { ad: "Antalya", ulke: "TR", la: 36.90, lo: 30.70 },
    londra: { ad: en ? "London" : "Londra", ulke: "GB", la: 51.51, lo: -0.13 },
    manchester: { ad: "Manchester", ulke: "GB", la: 53.48, lo: -2.24 },
    edinburgh: { ad: "Edinburgh", ulke: "GB", la: 55.95, lo: -3.19 },
    baku: { ad: fr ? "Bakou" : en ? "Baku" : "Bakü", ulke: "AZ", la: 40.41, lo: 49.87 }
  };

  function kalkisSehri() {
    if (!en && !it && !fr) return null; // Türkçe sitede seyahat tercihleri kapalı (14 Ara)
    if (tercih.kalkis) {
      var ad = tercih.kalkis.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (ad === "london" || ad === "londres") ad = "londra";
      return Object.hasOwn(sehirler, ad) ? sehirler[ad] : { ad: tercih.kalkis };
    }
    return tercih.ikamet === "TR" ? sehirler.istanbul : tercih.ikamet === "GB" ? sehirler.londra : null;
  }

  function kaydet(alanlar) {
    tercih = Object.assign({}, tercih, alanlar);
    try { localStorage.setItem(key, JSON.stringify(tercih)); } catch (e) {}
  }

  function vizeRota(id) { return (window.seyyahVizeRotalari || {})[id]; }

  function vizeYolu(href, pasaport, tur) {
    var url = new URL(href, location.href);
    var eslesme = url.pathname.match(/\/([a-z-]+)\/vize\/$/);
    var rota = eslesme && vizeRota(eslesme[1]);
    if (url.origin !== location.origin || !rota) return url.href;
    var pasaportlar = window.seyyahVizePasaportlari || {};
    if (pasaport !== "TR" && Object.hasOwn(pasaportlar, pasaport)) {
      url.pathname += pasaportlar[pasaport].yol + "/";
      url.hash = "";
    } else {
      var profil = pasaport === "TR" ? tur : pasaport;
      var ozelProfil = ["yesil", "gri", "siyah", "EU", "AZ", "XX"].includes(profil);
      // bordo Türkiye pasaportu eski ayrıntılı rehberde kalır (14 Ara); yalnız özel pasaport türleri genel sayfaya gider
      if (rota.eski && ozelProfil) { url.pathname += "turkiye/"; url.hash = ""; }
      if (ozelProfil) {
        url.searchParams.set("pasaport", profil);
        url.hash = "";
      }
    }
    return url.href;
  }

  function vizeBaglantilari() {
    document.querySelectorAll('a[data-vize-asli],a[href*="/vize/"]:not([data-vize-dogrudan]):not([data-pas-vize]):not([data-dil-sec])').forEach(function (a) {
      var kaynak = a.getAttribute("data-vize-asli") || a.getAttribute("href");
      var href = vizeYolu(kaynak, tercih.pasaport, tercih.tur);
      var localized = window.seyyahLocalizedLink || window.seyyahEnglishLink;
      if (localized) href = localized(href).href;
      if (href !== a.href) {
        a.setAttribute("data-vize-asli", kaynak);
        a.href = href;
      }
    });
  }

  function bagla(alan, degisti) {
    var ikamet = alan.querySelector("[data-tercih-ikamet]");
    var kalkis = alan.querySelector("[data-tercih-kalkis]");
    ikamet.value = tercih.ikamet || "";
    if (ikamet.selectedIndex < 0) ikamet.value = "";
    if (kalkis) kalkis.value = tercih.kalkis || "";
    function ipucu() {
      if (kalkis) kalkis.placeholder = fr ? "Votre ville de départ" : it ? "Città di partenza" : en ? "Your departure city" : ikamet.value === "GB" ? "Örn. Londra" : ikamet.value === "TR" ? "Örn. İstanbul" : "Kalkış şehrin";
    }
    ipucu();
    if (kalkis) {
      kalkis.addEventListener("input", function () { kaydet({ kalkis: kalkis.value.trim() }); });
      kalkis.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); kalkis.blur(); }
      });
    }
    alan.addEventListener("change", function (e) {
      if (e.target === ikamet) { kaydet({ ikamet: ikamet.value }); ipucu(); }
      else if (e.target === kalkis) kaydet({ kalkis: kalkis.value.trim() });
      else return;
      if (degisti) degisti(ikamet.value);
    });
    if (degisti) degisti(ikamet.value);
  }

  window.seyyahTercih = { oku: function () { return tercih; }, kaydet: kaydet, vizeYolu: vizeYolu, vizeRota: vizeRota, vizeBaglantilari: vizeBaglantilari, bagla: bagla, kalkisSehri: kalkisSehri };
})();
