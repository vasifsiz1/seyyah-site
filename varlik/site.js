/* Road is Life: sayfalardaki küçük canlı parçalar. Sayfa betiksiz de eksiksiz okunur; bunlar yalnızca süs ve kolaylık. */
(function () {
  "use strict";
  var language = document.documentElement.lang;
  var en = language === "en";
  var it = language === "it";
  var fr = language === "fr";
  var locale = { en: "en-GB", it: "it-IT", fr: "fr-FR", tr: "tr-TR" }[language] || language;

  /* Geri tuşu: siteden gelindiyse tarayıcı geçmişinde bir adım geri, yoksa bağlantıdaki üst sayfa */
  document.querySelectorAll("[data-geri]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      try {
        if (!document.referrer || history.length < 2) return;
        var previous = new URL(document.referrer);
        if (previous.origin !== location.origin || language !== "tr" && !previous.pathname.startsWith(location.pathname.split("/" + language + "/")[0] + "/" + language + "/")) return;
        e.preventDefault(); history.back();
      } catch (x) {}
    });
  });

  /* Canlı saat ve gün batımı: <span data-saat="Europe/Rome" data-enlem="41.9" data-boylam="12.5"> */
  function gunBatimi(d, lat, lng) {
    var rad = Math.PI / 180, n = Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5);
    var g = 2 * Math.PI / 365 * (n - 1);
    var eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)) / rad;
    var dk = 720 - 4 * (lng - ha) - eqt;
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + dk * 6e4);
  }
  var saatler = document.querySelectorAll("[data-saat]");
  function tik() {
    var now = new Date();
    saatler.forEach(function (el) {
      var tz = el.getAttribute("data-saat");
      try {
        var f = new Intl.DateTimeFormat(locale, { timeZone: tz, hour: "2-digit", minute: "2-digit" });
        var s = el.querySelector("[data-simdi]"); if (s) s.textContent = f.format(now);
        var b = el.querySelector("[data-batim]"); var la = +el.getAttribute("data-enlem"), lo = +el.getAttribute("data-boylam");
        if (b && la) b.textContent = f.format(gunBatimi(now, la, lo));
        var v = el.querySelector("[data-hal]");
        if (v) {
          var h = +new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", hourCycle: "h23" }).format(now);
          var hl = el.getAttribute("data-hal-liste"), hal = hl ? JSON.parse(hl) : fr
            ? [[2, "La ville dort, les fontaines sont à vous"], [7, "Un cappuccino et un cornetto au comptoir"], [10, "Les musées sont ouverts. Profitez-en avant la foule"], [13, "C’est l’heure du déjeuner"], [15, "Le moment idéal pour une glace"], [18, "Place à l’aperitivo, avec un spritz et quelques bouchées"], [20, "Les trattorias se remplissent"], [23, "Pour certains, la soirée commence à peine"]]
            : it
            ? [[2, "La città dorme e le fontane sono tutte per te"], [7, "Cappuccino e cornetto al banco"], [10, "I musei sono aperti. Approfittane prima che si formi la fila"], [13, "È ora di pranzo"], [15, "È un buon momento per un gelato"], [18, "Ora dell’aperitivo, tra spritz e stuzzichini"], [20, "Le trattorie si stanno riempiendo"], [23, "Per qualcuno la serata è appena cominciata"]]
            : en
            ? [[2, "The city's quiet and the fountains are yours"], [7, "Time for a cappuccino and cornetto at the bar"], [10, "Museums are open. Get there before the queues build"], [13, "Pranzo, or lunch time"], [15, "Cool off with a gelato"], [18, "Aperitivo time, with a spritz and a snack"], [20, "The trattorias are filling up"], [23, "Night owls are still out"]]
            : [[2, "Şehir uyuyor; çeşmeler sana kalıyor"], [7, "Barlarda ayakta cornetto ve cappuccino saati"], [10, "Müzeler açık; sıra uzamadan gir"], [13, "Pranzo: öğle yemeği saati"], [15, "Sıcak saatler; gelato molası zamanı"], [18, "Aperitivo saati: spritz ve atıştırmalık"], [20, "Trattorialar doluyor; masan hazır mı?"], [23, "Gece kuşları hâlâ sokakta"]];
          var t = hal[hal.length - 1][1]; for (var i = 0; i < hal.length; i++) if (h >= hal[i][0]) t = hal[i][1];
          if (h < 2) t = hal[hal.length - 1][1];
          v.textContent = t;
        }
      } catch (e) {}
    });
  }
  if (saatler.length) { tik(); setInterval(tik, 30000); }

  /* Rotama ekle: planlayıcıyla aynı kayıt (localStorage "seyyah-<şehir>-v1"; şehir ve varsayılan bölge düğmede).
     data-kisa: kartlardaki küçük + düğmesi. Planlayıcının örnek rotası (sample) eklenmiş sayılmaz. Menüdeki Rotam sayısı: [data-rotam-say] (22 Kas 2026) */
  var KEY = "";
  function oku(k) { try { var s = JSON.parse(localStorage.getItem(k || KEY)); if (s && Array.isArray(s.plan)) return s; } catch (e) {} return null; }
  function yaz(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function rotamSay() {
    document.querySelectorAll("[data-rotam-say]").forEach(function (e) {
      var s = oku("seyyah-" + e.getAttribute("data-rotam-say") + "-v1"), n = s && !s.sample ? s.plan.length : 0;
      e.textContent = n; e.hidden = !n;
    });
  }
  var rotaB = [].slice.call(document.querySelectorAll("[data-rota]")), rotaMsg = document.querySelector("[data-rota-mesaj]");
  function rotaGoster() {
    var s = oku();
    rotaB.forEach(function (b) {
      var on = !!(s && !s.sample && s.plan.indexOf(b.getAttribute("data-rota")) > -1);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (b.hasAttribute("data-kisa")) {
        b.textContent = on ? "✓" : "+";
        b.title = fr ? (on ? "Dans votre itinéraire" : "Ajouter à l’itinéraire") : it ? (on ? "Nell’itinerario" : "Aggiungi all’itinerario") : en ? (on ? "In your itinerary" : "Add to itinerary") : (on ? "Rotanda" : "Rotama ekle");
        var label = fr ? (on ? "Retirer de l’itinéraire : " : "Ajouter à l’itinéraire : ") : it ? (on ? "Rimuovi dall’itinerario: " : "Aggiungi all’itinerario: ")
          : en ? (on ? "Remove from itinerary. " : "Add to itinerary. ") : (on ? "Rotandan çıkar: " : "Rotama ekle: ");
        b.setAttribute("aria-label", label + b.getAttribute("data-ad"));
      } else b.textContent = fr ? (on ? "Dans mon itinéraire ✓" : "+ Ajouter à mon itinéraire") : it ? (on ? "Nell’itinerario ✓" : "+ Aggiungi all’itinerario") : en ? (on ? "In your itinerary ✓" : "+ Add to itinerary") : (on ? "Rotanda ✓" : "+ Rotama ekle");
    });
    rotamSay();
  }
  rotaB.forEach(function (b) {
    KEY = "seyyah-" + b.getAttribute("data-sehir") + "-v1";
    var id = b.getAttribute("data-rota"), us = b.getAttribute("data-us");
    b.hidden = false;
    b.addEventListener("click", function () {
      var s = oku() || { plan: [], visited: [], base: us, sample: false, bag: [] };
      if (s.sample) { s.plan = []; s.sample = false; }
      var i = s.plan.indexOf(id);
      if (i > -1) s.plan.splice(i, 1); else s.plan.push(id);
      var ok = yaz(s); rotaGoster();
      if (rotaMsg) {
        if (fr) rotaMsg.textContent = !ok ? "Votre navigateur n’a pas pu enregistrer la modification." : i > -1 ? "Retiré de votre itinéraire." : "Ajouté à votre itinéraire.";
        else if (it) rotaMsg.textContent = !ok ? "Il browser non ha salvato la modifica." : i > -1 ? "Rimosso dal tuo itinerario." : "Aggiunto al tuo itinerario.";
        else if (en) rotaMsg.textContent = !ok ? "Your browser could not save the change." : i > -1 ? "Removed from your itinerary." : `Added to your itinerary. ${s.plan.length} ${s.plan.length === 1 ? 'place' : 'places'} saved.`;
        else rotaMsg.textContent = !ok ? "Tarayıcın kayda izin vermiyor." : (i > -1 ? "Rotandan çıkarıldı." : "Rotana eklendi. Rotanda " + s.plan.length + " yer var.");
      }
    });
  });
  rotaGoster();
  // Planlayıcıdan geri tuşuyla dönünce (sayfa önbellekten gelir) düğmeler ve sayı güncellensin
  window.addEventListener("pageshow", function (e) { if (e.persisted) rotaGoster(); });

  /* Gezilecek yerler süzgeci: tür çipleri tek seçim, hızlı süzgeçler birlikte. Adres çapası (#muze, #gizli, eski #tarihi...) çipi seçer. */
  var suz = document.querySelector("[data-suzgec]");
  if (suz) {
    var ykler = [].slice.call(document.querySelectorAll("[data-yk]")), suzSay = suz.querySelector("[data-suz-say]"), suzBos = document.querySelector("[data-suz-bos]");
    var katEk = [].slice.call(document.querySelectorAll("[data-kat-ek]")), kat = "hepsi", hiz = {};
    var ESKI_KAT = { tarihi: "tarih", mimari: "tarih", sanat: "muze", meydan: "semt", mahalle: "semt", foto: "manzara", doga: "manzara" };
    var suzUygula = function () {
      var n = 0;
      ykler.forEach(function (k) {
        var t = k.getAttribute("data-tk"), ok = (kat === "hepsi" || (" " + k.getAttribute("data-k") + " ").indexOf(" " + kat + " ") > -1) &&
          (!hiz.free || t === "free") && (!hiz.sart || t === "sart") && (!hiz.kisa || +k.getAttribute("data-h") <= 1);
        k.hidden = !ok; if (ok) n++;
      });
      katEk.forEach(function (e) { e.hidden = e.getAttribute("data-kat-ek") !== kat; });
      if (suzSay) suzSay.textContent = fr ? `${n} ${n > 1 ? 'lieux' : 'lieu'}` : it ? `${n} ${n === 1 ? 'luogo' : 'luoghi'}` : en ? `${n} ${n === 1 ? 'place' : 'places'}` : n + " yer";
      if (suzBos) suzBos.hidden = n > 0;
    };
    var katSec = function (k) {
      var b = suz.querySelector('[data-kat="' + k + '"]'); if (!b) return false;
      kat = k; suz.querySelectorAll("[data-kat]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      return true;
    };
    suz.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-kat")) { katSec(b.getAttribute("data-kat")); try { history.replaceState(null, "", kat === "hepsi" ? location.pathname : "#" + kat); } catch (x) {} }
      else if (b.hasAttribute("data-hiz")) { var h = b.getAttribute("data-hiz"); hiz[h] = !hiz[h]; b.setAttribute("aria-pressed", hiz[h] ? "true" : "false"); }
      try { sessionStorage.setItem(SUZ_K, JSON.stringify({ kat: kat, hiz: hiz })); } catch (x) {}
      suzUygula();
    });
    // Seçilen süzgeçler sekme boyunca saklanır: bir yere girip geri dönünce (16 Ara) aynı liste gelir
    var SUZ_K = "seyyah-suzgec:" + location.pathname;
    var hs = ""; try { hs = decodeURIComponent(location.hash.slice(1)); } catch (x) {}
    if (hs) katSec(ESKI_KAT[hs] || hs);
    else { try { var sk = JSON.parse(sessionStorage.getItem(SUZ_K) || "null"); if (sk) { if (sk.kat) katSec(sk.kat); hiz = sk.hiz || {}; suz.querySelectorAll("[data-hiz]").forEach(function (x) { x.setAttribute("aria-pressed", hiz[x.getAttribute("data-hiz")] ? "true" : "false"); }); } } catch (x) {} }
    suzUygula();
  }

  /* Ana sayfa pasaport kartı: uyruk ve pasaport türü vize damgasını, varış "dosyasını aç" düğmesini değiştirir */
  var tercihler = window.seyyahTercih;
  var vizePasaportlari = window.seyyahVizePasaportlari || {};
  var anaDilVerisi = document.getElementById("ana-dil-veri");
  var anaDil = anaDilVerisi ? JSON.parse(anaDilVerisi.textContent) : null;
  function rozetMetni(metin, durum) { return anaDil ? anaDil.rozet[metin] || anaDil.stati?.[durum] || anaDil.metin.check || "Check the rules for your passport" : metin; }
  function yabanciVizeProfili(pasaport) { return pasaport !== "TR" && Object.hasOwn(vizePasaportlari, pasaport); }
  var pas = document.querySelector("[data-pasaport]"), pv = document.getElementById("pasaport-veri");
  if (pas && pv && tercihler) {
    var VZ = JSON.parse(pv.textContent), uy = pas.elements.uyruk, tr = pas.elements.tur, vr = pas.elements.varis, ul = pas.elements.ulke;
    var dg = pas.querySelector(".damga"), mt = pas.querySelector("[data-pas-metin]"), git = pas.querySelector("[data-pas-git]"), vz = pas.querySelector("[data-pas-vize]"), vzIlk = vz ? vz.getAttribute("href") : "";
    var alanlar = pas.querySelector(".pfields"), sehirAlan = pas.querySelectorAll(".pf-sehir");
    var sakin = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var secim = tercihler.oku();
    if (Array.from(uy.options).some(function (o) { return o.value === secim.pasaport; })) uy.value = secim.pasaport;
    if (["bordo", "yesil", "gri", "siyah"].includes(secim.tur)) tr.value = secim.tur;
    var tercihAlan = pas.querySelector("[data-seyahat-tercih]"); if (tercihAlan) tercihler.bagla(tercihAlan);
    var pasGuncelle = function (anim) {
      var turkiye = uy.value === "TR";
      tr.disabled = !turkiye;
      tr.closest(".pf-tur").hidden = !turkiye;
      alanlar.classList.toggle("turkiye-pasaport", turkiye);
      var u = ul.value, acik = null, oc = ul.options[ul.selectedIndex];
      var rota = tercihler.vizeRota(u), vh = oc.getAttribute("data-vize");
      var v = u === "italya" ? VZ[turkiye ? tr.value : uy.value] : null;
      if (rota && uy.value && (u !== "italya" || (uy.value !== "GB" && yabanciVizeProfili(uy.value)))) {
        var sonuc = rotaSonuc(rota, uy.value, tr.value);
        v = { s1: anaDil ? oc.text : rota.ad, s2: rozetMetni(sonuc.kisa, sonuc.renk), s3: anaDil ? anaDil.metin.tourism : "Turistik seyahat", h: anaDil ? anaDil.metin.entry : "Giriş koşullarını ve resmî kaynakları vize rehberinde bulabilirsin." };
      }
      pas.querySelector(".pas-sonuc").hidden = !v;
      if (v) { dg.children[0].textContent = v.s1; dg.children[1].textContent = v.s2; dg.children[2].textContent = v.s3; mt.textContent = v.h; }
      // Önce ülke, sonra şehir: seçilen ülkenin şehir alanı ülkenin yanında açılır
      for (var i = 0; i < sehirAlan.length; i++) { var a = sehirAlan[i].getAttribute("data-ulke") === u; sehirAlan[i].hidden = !a; if (a) acik = sehirAlan[i].querySelector("select"); }
      alanlar.classList.toggle("sehirli", !!acik);
      git.classList.toggle("pasif", !acik && !vh);
      var o = acik && acik.options[acik.selectedIndex], ulkeAd = oc.text.split(" · ")[0];
      function vizeBaglantisi(a, yol, etiket) {
        var href = tercihler.vizeYolu(yol, uy.value, tr.value);
        if (anaDil) {
          a.href = (window.seyyahLocalizedLink || window.seyyahEnglishLink)(href).href;
          a.hreflang = language;
          a.textContent = etiket;
        } else {
          a.href = href;
          a.textContent = etiket;
        }
      }
      if (!acik && vh) vizeBaglantisi(git, vh, anaDil ? anaDil.metin.openVisa : "Vize rehberini aç");
      else if (!acik) { git.href = "#"; git.textContent = anaDil ? anaDil.metin.chooseCountry : "Önce ülkeni seç"; }
      else if (o.hasAttribute("data-ana")) { git.href = o.value; git.textContent = anaDil ? anaDil.metin.country.replace("{name}", ulkeAd) : ulkeAd + " sayfasına git"; }
      else if (u === "italya" || acik.closest("[data-hazir]")) { git.href = o.value; git.textContent = anaDil ? anaDil.metin.open.replace("{name}", o.text) : o.text + " dosyasını aç"; }
      else { git.href = acik.value; git.textContent = anaDil ? anaDil.metin.open.replace("{name}", o.text) : ulkeAd + " dosyasına göz at"; }
      if (anaDil && (!vh || acik)) git.removeAttribute("hreflang");
      // ikinci düğme seçilen ülkenin vize sayfasına gider; ülke seçilmediyse ilk bağlantı kalır; vize sayfası olmayan ülkede gizlenir
      if (vz) {
        vz.hidden = !u || (!vh || !acik || (yabanciVizeProfili(uy.value) && !rota));
        vizeBaglantisi(vz, vh || vzIlk, anaDil ? (!u ? anaDil.metin.visas : anaDil.metin.visaDetails) : (!u ? "Vize rehberleri" : "Vize ayrıntıları"));
      }
      if (anim && !sakin) { dg.classList.remove("vur"); void dg.offsetWidth; dg.classList.add("vur"); }
    };
    // damga yalnız uyruk ya da pasaport türü değişince yeniden basılır; varış (küreden de gelir) yalnız düğmeyi değiştirir
    // küreden İtalya şehri seçilince ülke de İtalya olur
    pas.addEventListener("change", function (e) {
      if (e.target === vr) ul.value = "italya";
      var pasaportDegisti = e.target === uy || e.target === tr;
      if (pasaportDegisti) {
        tercihler.kaydet({ pasaport: uy.value, tur: tr.value });
        tercihler.vizeBaglantilari();
      }
      pasGuncelle(pasaportDegisti);
    });
    pas.addEventListener("submit", function (e) { e.preventDefault(); if (!git.classList.contains("pasif")) location.href = git.href; else if (ul) ul.focus(); });
    git.addEventListener("click", function (e) { if (git.classList.contains("pasif")) { e.preventDefault(); if (ul) ul.focus(); } });
    pasGuncelle(false);
  }

  function rotaSonuc(rota, pasaport, tur) {
    if (yabanciVizeProfili(pasaport) && rota[pasaport]) return rota[pasaport];
    if (pasaport === "TR") {
      if (tur === "bordo" || rota.ozelTR) return rota.TR;
      if (rota.ozel && Object.hasOwn(rota.ozel, tur)) return rota.ozel[tur];
    }
    return { kisa: "Pasaport koşullarını kontrol et", renk: "bilinmez" };
  }

  if (tercihler) tercihler.vizeBaglantilari();
  var vizeDizin = document.querySelector("[data-vize-dizin-pasaport]");
  if (vizeDizin && tercihler) {
    var dizinPas = document.getElementById("vize-dizin-pas"), dizinTur = document.getElementById("vize-dizin-tur");
    var dizinTercih = tercihler.oku();
    if (Array.from(dizinPas.options).some(function (o) { return o.value === dizinTercih.pasaport; })) dizinPas.value = dizinTercih.pasaport;
    if (["bordo", "yesil", "gri", "siyah"].includes(dizinTercih.tur)) dizinTur.value = dizinTercih.tur;
    var dizinAlan = function () {
      var turkiye = dizinPas.value === "TR";
      dizinTur.disabled = !turkiye;
      dizinTur.closest(".pf-tur").hidden = !turkiye;
      vizeDizin.classList.toggle("turkiye-pasaport", turkiye);
    };
    vizeDizin.addEventListener("change", function () {
      tercihler.kaydet({ pasaport: dizinPas.value, tur: dizinTur.value });
      dizinAlan();
      tercihler.vizeBaglantilari();
    });
    dizinAlan();
  }
  document.querySelectorAll("[data-vize-pasaport-degistir]").forEach(function (sec) {
    sec.addEventListener("change", function () {
      var tercih = sec.selectedOptions[0];
      var kod = tercih.getAttribute("data-pasaport-kod");
      if (tercihler) tercihler.kaydet({ pasaport: kod, tur: "bordo" });
      location.href = tercih.value;
    });
  });
  if (pas || vizeDizin || document.querySelector("[data-vize-ikamet],[data-vize-rota]")) {
    window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
  }

  var vizeIkamet = document.querySelector("[data-vize-ikamet]");
  if (vizeIkamet && tercihler) {
    var vizePasaport = new URLSearchParams(location.search).get("pasaport");
    var vizeProfiller = vizeIkamet.querySelectorAll("[data-vize-profil]");
    var vizeProfil = Array.prototype.find.call(vizeProfiller, function (p) { return p.getAttribute("data-vize-profil") === vizePasaport; });
    if (vizeProfil) {
      vizeProfil.hidden = false;
      vizeIkamet.querySelector("[data-vize-basvuru-sec]").hidden = true;
    }
    tercihler.bagla(vizeIkamet, function (ikamet) {
      document.querySelectorAll("[data-vize-ikamet-panel]").forEach(function (p) {
        p.hidden = !!vizeProfil || p.getAttribute("data-vize-ikamet-panel") !== (["TR", "GB"].includes(ikamet) ? ikamet : "XX");
      });
    });
  }

  var rotaSayfa = document.querySelector("[data-vize-rota]");
  if (rotaSayfa && tercihler) {
    var tercihProfili = new URLSearchParams(location.search).get("pasaport");
    var profilAdlari = fr
      ? { yesil: "Passeport spécial", gri: "Passeport de service", siyah: "Passeport diplomatique", EU: "Passeport de l’Union européenne", AZ: "Passeport azerbaïdjanais", XX: "Autres passeports" }
      : it
      ? { yesil: "Passaporto speciale", gri: "Passaporto di servizio", siyah: "Passaporto diplomatico", EU: "Passaporto dell’Unione europea", AZ: "Passaporto azero", XX: "Altri passaporti" }
      : en
      ? { yesil: "Special passport", gri: "Service passport", siyah: "Diplomatic passport", EU: "European Union passport", AZ: "Azerbaijani passport", XX: "Other passports" }
      : { yesil: "Yeşil (hususi) pasaport", gri: "Gri (hizmet) pasaportu", siyah: "Siyah (diplomatik) pasaport", EU: "Avrupa Birliği ülkesi pasaportu", AZ: "Azerbaycan pasaportu", XX: "Diğer pasaportlar" };
    var rotaVeri = tercihler.vizeRota(rotaSayfa.getAttribute("data-vize-rota"));
    var rotaBasvuru = rotaSayfa.querySelector("[data-rota-basvuru]");
    if (rotaVeri && rotaSayfa.getAttribute("data-vize-rota-pasaport") === "TR" && Object.hasOwn(profilAdlari, tercihProfili)) {
      var ozelKart = rotaSayfa.querySelector('[data-vize-rota-ozel="' + tercihProfili + '"]');
      if (ozelKart) {
        rotaSayfa.querySelector("[data-vize-rota-standart]").hidden = true;
        ozelKart.hidden = false;
        if (rotaBasvuru) rotaBasvuru.hidden = ozelKart.getAttribute("data-vize-rota-renk") !== "vize";
      } else if (rotaVeri.ozelTR && ["yesil", "gri", "siyah"].includes(tercihProfili)) {
        var heading = rotaSayfa.querySelector("[data-vize-rota-detay] h2");
        heading.textContent = profilAdlari[tercihProfili] + " · " + (language === "tr" ? rotaVeri.TR.kisa : heading.textContent);
      } else {
        rotaSayfa.querySelector("[data-vize-rota-detay]").hidden = true;
        rotaSayfa.querySelector("[data-vize-rota-alternatif]").hidden = false;
        rotaSayfa.querySelector("[data-vize-profil-baslik]").textContent = profilAdlari[tercihProfili];
        var aktif = rotaSayfa.querySelector("[aria-current=page]");
        if (aktif) aktif.removeAttribute("aria-current");
      }
    }
    var ikametSec = rotaBasvuru && rotaBasvuru.querySelector("[data-tercih-ikamet]");
    if (ikametSec) tercihler.bagla(rotaBasvuru, function (ikamet) {
      var yer = ikametSec.selectedOptions[0];
      var etiket = ikamet && ikamet !== "XX" ? yer.textContent : "";
      var plan = rotaBasvuru.getAttribute("data-rota-basvuru");
      var mesaj = (fr ? {
        schengen: "Adressez-vous au consulat de votre destination principale ou à son centre agréé dans votre pays de résidence légale.",
        abd: "Suivez les consignes d’entretien de l’ambassade ou du consulat des États-Unis dans le pays dont vous avez la nationalité ou dans votre pays de résidence légale.",
        kanada: "Déposez votre demande de visa de visiteur en ligne. Si des données biométriques sont demandées, prenez rendez-vous auprès d’un centre agréé.",
        karadag: ikamet === "TR" ? "Le Monténégro indique des centres agréés à Ankara et à Istanbul pour les demandes déposées en Turquie." : "Consultez le site consulaire officiel du Monténégro pour trouver la représentation compétente.",
        ulke: "Commencez sur le portail officiel et suivez les instructions relatives aux pièces et au rendez-vous pour votre pays de résidence."
      } : it ? {
        schengen: "Cerca nel tuo Paese di residenza legale il consolato o il centro autorizzato per la destinazione principale del viaggio.",
        abd: "Segui le istruzioni per il colloquio dell’ambasciata o del consolato statunitense nel Paese di cittadinanza o di residenza legale.",
        kanada: "Richiedi il visto per visitatori online. Se devi fornire i dati biometrici, prenota un appuntamento in un centro autorizzato.",
        karadag: ikamet === "TR" ? "Per chi risiede in Turchia, il Montenegro indica centri autorizzati ad Ankara e Istanbul." : "Consulta il sito consolare ufficiale del Montenegro per individuare l’ufficio competente.",
        ulke: "Inizia dal portale ufficiale e segui le istruzioni sui documenti e sugli appuntamenti per il tuo Paese di residenza."
      } : en ? {
        schengen: "Find the consulate or authorised application centre for your main destination in your country of legal residence.",
        abd: "Follow the interview instructions from the US embassy or consulate in your country of citizenship or legal residence.",
        kanada: "Apply for a visitor visa online. If asked to give biometrics, book an appointment at an authorised centre in your country.",
        karadag: ikamet === "TR" ? "Montenegro lists authorised application centres in Ankara and Istanbul for applicants in Türkiye." : "Check Montenegro's official consular website to find the office that handles your application.",
        ulke: "Start with the official online application and follow the document and appointment instructions for your country of residence."
      } : {
        schengen: "Ana varış ülkenin konsolosluğunu veya yetkilendirdiği başvuru merkezini, yasal olarak ikamet ettiğin ülkede bul.",
        abd: "Mülakat için vatandaşı olduğun veya yasal olarak ikamet ettiğin ülkedeki ABD büyükelçiliği ya da konsolosluğunun randevu talimatlarını izle.",
        kanada: "Ziyaretçi vizesi başvurusu çevrim içi yapılır. Biyometri istenirse bulunduğun ülkedeki yetkili merkeze randevu al.",
        karadag: ikamet === "TR" ? "Karadağ, Türkiye’deki başvurular için Ankara ve İstanbul’daki yetkili başvuru merkezlerini listeliyor." : "Başvuracağın temsilciliği Karadağ’ın resmî konsolosluk sayfasından teyit et.",
        ulke: "Başvurunu resmî çevrim içi kanaldan başlat ve ikamet ülkene göre verilen belge teslimi ve randevu adımlarını izle."
      })[plan];
      if (mesaj) rotaBasvuru.querySelector("[data-rota-ikamet-metin]").textContent = (etiket ? (fr ? "Pays de résidence sélectionné : " : it ? "Paese di residenza selezionato: " : en ? "Your country of residence is " : "Seçtiğin ikamet ülkesi: ") + etiket + ". " : "") + mesaj;
      rotaBasvuru.querySelectorAll("[data-rota-yer]").forEach(function (p) {
        p.hidden = p.getAttribute("data-rota-yer") !== ikamet;
      });
      var ayrinti = rotaBasvuru.querySelector("[data-rota-turkiye-belgeleri]");
      if (ayrinti) ayrinti.hidden = ikamet !== "TR";
    });
  }

  /* Ana sayfa kapağı: arkadaki şehir fotoğrafları 7 sn'de bir değişir (sıradaki önceden yüklenir); varış seçilince o şehrin
     fotoğrafı kalır. Hareket azaltma ya da veri tasarrufu açıksa kendiliğinden değişmez. */
  var sl = document.querySelector("[data-slayt]");
  if (sl) {
    var kat = Array.prototype.slice.call(sl.querySelectorAll(".ana-foto")), yz = sl.querySelector(".ana-yazi span");
    var dar = window.matchMedia ? matchMedia("(max-width: 760px)") : null;
    var tasarruf = !!(navigator.connection && navigator.connection.saveData);
    var su = 0, sira = 0, kilit = false, temizle = 0;
    var yukle = function (el, bitti) {
      var a = el.getAttribute("data-img"), k = el.getAttribute("data-img-k");
      if (!a || el.getAttribute("data-hazir")) return bitti();
      var im = new Image();
      im.onload = im.onerror = function () {
        el.style.setProperty("--img", "url('" + a + "')");
        el.style.setProperty("--img-k", "url('" + k + "')");
        el.setAttribute("data-hazir", "1");
        bitti();
      };
      im.src = dar && dar.matches && k ? k : a;
    };
    var gec = function (i) {
      if (i === su || !kat[i]) return;
      var t = ++sira;
      yukle(kat[i], function () {
        if (t !== sira) return; // bu arada başka bir fotoğraf istendi
        var eski = kat[su], yeni = kat[i];
        kat.forEach(function (el) { if (el !== eski && el !== yeni) el.classList.remove("aktif", "onceki"); });
        eski.classList.remove("aktif"); eski.classList.add("onceki");
        yeni.classList.remove("onceki"); yeni.classList.add("aktif");
        su = i;
        if (yz) yz.textContent = yeni.getAttribute("data-yazi");
        clearTimeout(temizle);
        temizle = setTimeout(function () { eski.classList.remove("onceki"); }, 1600);
        if (!kilit && kat.length > 1) yukle(kat[(i + 1) % kat.length], function () {});
      });
    };
    if (!sakinMi() && !tasarruf && kat.length > 1) {
      setTimeout(function () { yukle(kat[1], function () {}); }, 2500);
      setInterval(function () { if (!kilit && !document.hidden) gec((su + 1) % kat.length); }, 7000);
    }
    var pf = document.querySelector("[data-pasaport]");
    if (pf) pf.addEventListener("change", function (e) {
      if (e.target.name !== "varis") return;
      var o = e.target.options[e.target.selectedIndex], id = o && o.getAttribute("data-id");
      for (var i = 0; i < kat.length; i++) if (kat[i].getAttribute("data-sehir") === id) { kilit = true; gec(i); break; }
    });
  }
  function sakinMi() { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  /* Fotoğraf büyütme: <button class="buyut" data-buyuk="büyük.jpg"><img alt="..."></button> → tam ekran, dokununca ya da Esc ile kapanır */
  var buyutler = document.querySelectorAll(".buyut");
  if (buyutler.length && window.HTMLDialogElement) {
    var dlg = document.createElement("dialog");
    dlg.className = "isik";
    dlg.innerHTML = `<button type="button" class="isik-kapat" aria-label="${fr ? 'Fermer' : it ? 'Chiudi' : en ? 'Close' : 'Kapat'}">×</button><img alt=""><p></p>`;
    document.body.appendChild(dlg);
    var dImg = dlg.querySelector("img"), dYazi = dlg.querySelector("p"), son = null;
    buyutler.forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.querySelector("img");
        son = b;
        dImg.src = b.getAttribute("data-buyuk");
        dImg.alt = k ? k.alt : "";
        dYazi.textContent = k ? k.alt : "";
        dlg.showModal();
      });
    });
    dlg.addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () { dImg.removeAttribute("src"); if (son) son.focus(); });
  }
/* Ana sayfa ülke kartları: pasaport kartındaki uyruk + tür → her ülkenin vize rozeti; vizesizler öne geçer */
  var uk = document.querySelector("[data-ulkeler]"), pk = document.querySelector("[data-pasaport]");
  /* Vize rozeti kuralları ortak (16 Ara): Nereye gitsem? ve Karşılaştır da kayıtlı pasaportla aynı sonucu gösterir */
  var rozet = window.seyyahVizeRozet = function (grup, uy, tr) {
      if (uy === "GB" && grup === "it") return ["Turizmde vizesiz · 90/180 gün", "serbest"];
      if (grup === "mx") return uy === "TR" ? (tr === "yesil" || tr === "gri" ? ["Meksika vizesi gerekir", "vize"] : tr === "siyah" ? ["Vizesiz", "serbest"] : ["Ücretsiz e-izin (SAE)", "serbest"]) : uy === "EU" ? ["Vizesiz · 180 gün", "serbest"] : uy === "AZ" ? ["Meksika vizesi gerekir", "vize"] : uy ? ["Uyruğuna göre değişir", "bilinmez"] : ["Vize durumu için uyruğunu seç", "bilinmez"];
      if (grup === "gb") return uy === "TR" ? (tr === "siyah" ? ["Büyükelçilikten teyit et", "bilinmez"] : ["BK vizesi gerekir", "vize"]) : uy === "EU" ? ["ETA · 6 aya kadar", "serbest"] : uy === "AZ" ? ["BK vizesi gerekir", "vize"] : uy ? ["Uyruğuna göre değişir", "bilinmez"] : ["Vize durumu için uyruğunu seç", "bilinmez"];
      if (grup === "ie") return uy === "TR" ? (tr === "siyah" ? ["Büyükelçilikten teyit et", "bilinmez"] : ["İrlanda vizesi gerekir", "vize"]) : uy === "EU" ? ["Vize yok · AB vatandaşı", "serbest"] : uy === "AZ" ? ["İrlanda vizesi gerekir", "vize"] : uy ? ["Uyruğuna göre değişir", "bilinmez"] : ["Vize durumu için uyruğunu seç", "bilinmez"];
      if (grup === "kr") return uy === "TR" ? (tr === "siyah" ? ["Büyükelçilikten teyit et", "bilinmez"] : ["Vizesiz · 90 gün + K-ETA", "serbest"]) : uy === "EU" ? ["Vizesiz · 90 gün", "serbest"] : uy === "AZ" ? ["Kore vizesi gerekir", "vize"] : uy ? ["Uyruğuna göre değişir", "bilinmez"] : ["Vize durumu için uyruğunu seç", "bilinmez"];
      if (grup === "th") return uy === "TR" || uy === "EU" ? ["Vizesiz · 30 gün", "serbest"] : uy === "AZ" ? ["Kapıda vize", "vize"] : uy ? ["Uyruğuna göre değişir", "bilinmez"] : ["Vize durumu için uyruğunu seç", "bilinmez"];
      if (grup === "jp") return uy === "TR" || uy === "EU" ? ["Vizesiz · 90 gün", "serbest"] : uy === "AZ" ? ["Japonya vizesi gerekir", "vize"] : uy ? ["Uyruğuna göre değişir", "bilinmez"] : ["Vize durumu için uyruğunu seç", "bilinmez"];
      if (uy === "TR") return grup === "tr" ? ["Kendi ülken", "ev"] : tr === "bordo" ? ["Schengen vizesi gerekir", "vize"] : ["Vizesiz · 90 gün", "serbest"];
      if (uy === "EU") return grup === "tr" ? ["Çoğu AB uyruğuna vizesiz", "serbest"] : ["Vize yok · AB vatandaşı", "serbest"];
      if (uy === "AZ") return grup === "tr" ? ["Vizesiz · 90 gün", "serbest"] : ["Schengen vizesi gerekir", "vize"];
      return uy ? ["Uyruğuna göre değişir", "bilinmez"] : ["Vize durumu için uyruğunu seç", "bilinmez"];
    };
  if (uk && pk) {
    var kartlar = Array.prototype.slice.call(uk.querySelectorAll("[data-vize]"));
    var ukGuncelle = function () {
      var uy = pk.elements.uyruk.value, tr = pk.elements.tur.value;
      kartlar.forEach(function (k, i) {
        var rota = tercihler && tercihler.vizeRota(k.getAttribute("data-vize-ulke"));
        var sonuc = rota && uy && (k.getAttribute("data-vize-ulke") !== "italya" || (uy !== "GB" && yabanciVizeProfili(uy))) ? rotaSonuc(rota, uy, tr) : null;
        var r = sonuc ? [sonuc.kisa, sonuc.renk] : rozet(k.getAttribute("data-vize"), uy, tr), e = k.querySelector("[data-vize-rozet]");
        e.textContent = rozetMetni(r[0], r[1]); e.className = "etiket vz-" + r[1];
        k.style.order = r[1] === "vize" || r[1] === "bilinmez" ? 1000 + i : i; // vizeliler her zaman vizesizlerin ardından
      });
    };
    pk.addEventListener("change", ukGuncelle);
    ukGuncelle();
  }

  /* Üst menü Ülkeler paneli: dışarı tıklanınca ya da Esc ile kapanır */
  var ums = document.querySelectorAll(".ust-ulke,.ust-mob");
  if (ums.length) {
    document.addEventListener("click", function (e) { ums.forEach(function (um) { if (um.open && !um.contains(e.target)) um.open = false; }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") ums.forEach(function (um) { if (um.open) { um.open = false; um.querySelector("summary").focus(); } }); });
    ums.forEach(function (um) { um.addEventListener("toggle", function () { if (um.open) ums.forEach(function (o) { if (o !== um) o.open = false; }); }); });
  }

  /* Şehirler arası: nereden–nereye seçilince güzergah kartı ve bilet bağlantıları */
  var hk = document.querySelector("[data-hat-ara]");
  if (hk) {
    var H = JSON.parse(hk.querySelector("[data-hat-veri]").textContent);
    var nd = hk.querySelector("[name=nereden]"), ny = hk.querySelector("[name=nereye]"), so = hk.querySelector("[data-hat-sonuc]");
    var srt = function (x) { return x.sort(function (p, q) { return p.localeCompare(q, locale); }); };
    var doldur = function (sel, adlar) {
      sel.length = 1;
      adlar.forEach(function (a) { sel.add(new Option(a, a)); });
      sel.disabled = !adlar.length;
    };
    var el = function (etiket, metin, sinif) { var e = document.createElement(etiket); if (metin) e.textContent = metin; if (sinif) e.className = sinif; return e; };
    var tumu = {};
    H.forEach(function (h) { tumu[h.a] = 1; tumu[h.b] = 1; });
    doldur(nd, srt(Object.keys(tumu)));
    doldur(ny, []);
    var goster = function () {
      var x = nd.value, y = ny.value, h = null, ters = false;
      H.forEach(function (r) { if (r.a === x && r.b === y) h = r; else if (r.a === y && r.b === x) { h = r; ters = true; } });
      so.hidden = !h;
      so.textContent = "";
      if (!h) return;
      var k = el("div", "", "hat-kart");
      k.appendChild(el("h3", x + " – " + y));
      k.appendChild(el("p", h.t, "hat-tur"));
      var dl = el("dl");
      [[fr ? "Durée" : it ? "Durata" : en ? "Duration" : "Süre", h.s], [hk.getAttribute("data-gar") || (fr ? "Gares" : it ? "Stazioni" : en ? "Stations" : "Garlar"), ters ? h.g.split(" → ").join(" ↔ ") : h.g], [fr ? "Billets" : it ? "Biglietti" : en ? "Tickets" : "Bilet", h.f]].forEach(function (s) { dl.appendChild(el("dt", s[0])); dl.appendChild(el("dd", s[1])); });
      k.appendChild(dl);
      k.appendChild(el("p", h.n, "hat-not"));
      var d = el("div", "", "dugmeler");
      h.l.forEach(function (l, i) { var a = el("a", l[0] + " →", i ? "btn ikinci" : "btn"); a.href = l[1]; a.target = "_blank"; a.rel = "noopener"; d.appendChild(a); });
      k.appendChild(d);
      if (h.l.length) k.appendChild(el("p", hk.getAttribute("data-not"), "dip"));
      so.appendChild(k);
    };
    nd.addEventListener("change", function () {
      var x = nd.value, b = {};
      H.forEach(function (r) { if (r.a === x) b[r.b] = 1; if (r.b === x) b[r.a] = 1; });
      doldur(ny, x ? srt(Object.keys(b)) : []);
      goster();
    });
    ny.addEventListener("change", goster);
  }

  /* Mekân notu formu: "Listede yok, başka bir yer" seçilince yeni mekânın alanları açılır */
  document.querySelectorAll(".not-form select[name=mekan]").forEach(function (sec) {
    function guncelle() { sec.form.querySelectorAll("[data-yeni]").forEach(function (el) { el.hidden = sec.value !== "_yeni"; }); }
    sec.addEventListener("change", guncelle);
    guncelle();
  });
})();

/* Rota planla sayfası: bu tarayıcıdaki kayıtlı rotalar (16 Ara). Örnek rota ve boş rota sayılmaz. */
(function () {
  var k = document.querySelector("[data-kayitli]"); if (!k) return;
  var V = JSON.parse(k.querySelector("[data-kayitli-veri]").textContent), out = [];
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var ad = localStorage.key(i), m = ad && ad.match(/^seyyah-(.+)-v1$/); if (!m || !V[m[1]]) continue;
      var s = JSON.parse(localStorage.getItem(ad) || "null"); if (!s || s.sample || !Array.isArray(s.plan) || !s.plan.length) continue;
      out.push([V[m[1]][0], V[m[1]][1], s.plan.length]);
    }
  } catch (e) {}
  if (!out.length) return;
  out.sort(function (a, b) { return b[2] - a[2]; });
  k.querySelector("[data-kayitli-liste]").innerHTML = out.map(function (r) { var a = document.createElement("a"); a.href = r[1] + "#rotam"; a.textContent = r[0] + " · " + r[2] + " yer"; return a.outerHTML; }).join("");
  k.hidden = false;
})();

/* Ana sayfa araması (14 Ara): şehir/ülke adını yazınca öneri; Enter ilk sonuca gider. Türkçe harf ve aksan fark etmez. */
(function () {
  var f = document.querySelector("[data-ara]");
  if (!f) return;
  var g = f.querySelector("input"), l = f.querySelector(".ara-liste"), bos = f.querySelector(".ara-bos");
  var veri = JSON.parse(f.querySelector("[data-ara-veri]").textContent);
  var sade = function (x) { return x.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").trim(); };
  veri.forEach(function (v) { v.s = [sade(v.a)].concat((v.e || []).map(sade)); });
  var sonuc = [], sec = -1;
  function ciz() {
    var q = sade(g.value);
    // Sıra: baştan eşleşen > kelime başı > içinde; sonra ülke, sonra popüler şehir (istan → İstanbul, İstanköy değil), sonra kısa ad
    sonuc = !q ? [] : veri.map(function (v) {
      var en = 9;
      v.s.forEach(function (s) { var p = s.indexOf(q); if (p >= 0) en = Math.min(en, p === 0 ? 0 : s.indexOf(" " + q) >= 0 ? 1 : 2); });
      return en === 9 ? null : [en, v];
    }).filter(Boolean).sort(function (a, b) { return a[0] - b[0] || (a[1].t === "Ülke" ? -1 : 0) - (b[1].t === "Ülke" ? -1 : 0) || (a[1].p != null ? a[1].p : 999) - (b[1].p != null ? b[1].p : 999) || a[1].a.length - b[1].a.length; }).slice(0, 8).map(function (x) { return x[1]; });
    sec = sonuc.length ? 0 : -1;
    l.innerHTML = sonuc.map(function (v, i) {
      var a = document.createElement("a"); a.href = v.u; a.textContent = v.a;
      var s = document.createElement("small"); s.textContent = v.t; a.appendChild(s);
      return '<li role="option" id="ara-o' + i + '" aria-selected="' + (i === sec) + '">' + a.outerHTML + "</li>";
    }).join("");
    l.hidden = !sonuc.length;
    bos.hidden = !q || sonuc.length > 0;
    g.setAttribute("aria-expanded", String(!l.hidden));
    isaretle();
  }
  function isaretle() {
    [].forEach.call(l.children, function (li, i) { li.setAttribute("aria-selected", String(i === sec)); });
    if (sec >= 0) g.setAttribute("aria-activedescendant", "ara-o" + sec); else g.removeAttribute("aria-activedescendant");
  }
  g.addEventListener("input", ciz);
  g.addEventListener("keydown", function (e) {
    if (!sonuc.length) return;
    if (e.key === "ArrowDown") { sec = (sec + 1) % sonuc.length; isaretle(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sec = (sec - 1 + sonuc.length) % sonuc.length; isaretle(); e.preventDefault(); }
    else if (e.key === "Escape") { l.hidden = true; g.setAttribute("aria-expanded", "false"); }
  });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!sonuc.length) ciz();
    if (sonuc.length) location.href = sonuc[Math.max(sec, 0)].u;
  });
  document.addEventListener("click", function (e) { if (!f.contains(e.target)) { l.hidden = true; g.setAttribute("aria-expanded", "false"); } });
})();

/* Telefonda tablolar kart olur (14 Ara): başlık hücresi her satırda etiket olarak yazılır. Yalnız .tablo/.tbl içindeki, başlıklı ve en az 3 sütunlu tablolar. */
(function () {
  function etiketle() {
    document.querySelectorAll(".tablo > table:not([class]), .tbl > table:not([class])").forEach(function (t) {
      var th = t.tHead && t.tHead.rows[0];
      if (!th || th.cells.length < 3) return;
      var ad = [].map.call(th.cells, function (c) { return c.textContent.trim(); });
      t.classList.add("kartla");
      [].forEach.call(t.tBodies, function (b) { [].forEach.call(b.rows, function (r) { [].forEach.call(r.cells, function (c, i) { if (ad[i] && !c.hasAttribute("data-et")) c.setAttribute("data-et", ad[i]); }); }); });
    });
  }
  etiketle();
  var bek; new MutationObserver(function () { clearTimeout(bek); bek = setTimeout(etiketle, 120); }).observe(document.body, { childList: true, subtree: true });
})();

/* Telefonda alt menü ve sayfa başına dön (14 Ara) */
(function () {
  document.querySelectorAll("[data-alt-ac]").forEach(function (b) {
    b.addEventListener("click", function () {
      var d = document.querySelector(b.getAttribute("data-alt-ac"));
      if (!d) return;
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(function () { d.open = true; var s = d.querySelector("summary"); if (s) s.focus({ preventScroll: true }); }, 0);
    });
  });
  if (location.hash === "#ara-g") { var g = document.getElementById("ara-g"); if (g) setTimeout(function () { g.focus(); g.scrollIntoView({ block: "center" }); }, 50); }
  var basa = document.querySelector(".basa");
  if (!basa) return;
  var ac = false;
  function bak() { var yeni = window.scrollY > window.innerHeight * 1.5; if (yeni !== ac) { ac = yeni; basa.hidden = !ac; } }
  window.addEventListener("scroll", bak, { passive: true }); bak();
  basa.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
})();

/* Kayıtlı pasaporta göre vize (16 Ara): Nereye gitsem? ve Karşılaştır ortak kullanır. VIZE: sayfanın bordo metinleri */
(function () {
  var VGRUP = { 'birlesik-krallik': 'gb', irlanda: 'ie', japonya: 'jp', tayland: 'th', meksika: 'mx', 'guney-kore': 'kr', italya: 'it', turkiye: 'tr' };
  var PASAD = { bordo: 'Bordo pasaportla', yesil: 'Yeşil pasaportla', gri: 'Gri pasaportla', siyah: 'Siyah pasaportla', EU: 'AB pasaportuyla', AZ: 'Azerbaycan pasaportuyla', GB: 'Birleşik Krallık pasaportuyla' };
  /* Kayıtlı pasaport (ana sayfadaki seçim, localStorage): bordo ya da seçimsizse sayfadaki ayrıntılı bordo bilgisi, değilse ortak rozet kuralı */
  window.seyyahVizeDurum = function (c, VIZE) {
    var t = (window.seyyahTercih && window.seyyahTercih.oku()) || {}, uy = t.pasaport, tr = t.tur || 'bordo';
    if (!uy || (uy === 'TR' && tr === 'bordo') || !window.seyyahVizeRozet) return { v: c.v, m: VIZE[c.v] + (c.vk ? ' ' + c.vk : ''), bas: 'Vize (bordo pasaport)' };
    var grup = VGRUP[c.uk] || 'schengen', r = window.seyyahVizeRozet(grup, uy, tr), ad = PASAD[uy === 'TR' ? tr : uy] || 'Seçtiğin pasaportla';
    var v = r[1] === 'vize' ? (grup === 'schengen' || grup === 'it' ? 'sch' : 'ayri') : r[1] === 'bilinmez' ? 'ayri' : /izin|ETA|SAE/.test(r[0]) ? 'izin' : 'yok';
    return { v: v, m: r[1] === 'ev' ? 'Kendi ülken, vize gerekmez.' : ad + ': ' + r[0] + '.', bas: 'Vize (' + ad.replace(/y?la$/, '').toLocaleLowerCase('tr') + ')' };
  };
})();

/* Nereye gitsem? (15 Ara 2026): beş soru → beş şehir. Veri sayfadaki JSON'da (sayfalar.ts nereyeGitsem). */
(function () {
  var f = document.querySelector('[data-nereye]'), vEl = document.querySelector('script[data-nereye-veri]');
  if (!f || !vEl) return;
  var V = JSON.parse(vEl.textContent), out = document.getElementById('ng-sonuc');
  var AY = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  var IX = { tarih: 0, doga: 1, deniz: 2, gece: 3, yemek: 4, sanat: 5 };
  var oran = V.map(function (c) { return c.k.map(function (x) { return x / Math.max(c.n, 1); }); });
  var sira = [0,1,2,3,4,5].map(function (i) { return oran.map(function (o) { return o[i]; }).sort(function (a, b) { return a - b; }); });
  var siraA = [0,1,2,3,4,5].map(function (i) { return V.map(function (c) { return c.k[i]; }).sort(function (a, b) { return a - b; }); });
  function yuzdeA(i, x) { var s = siraA[i], n = 0; while (n < s.length && s[n] < x) n++; return n / Math.max(s.length - 1, 1); }
  function yuzde(i, x) { var s = sira[i], n = 0; while (n < s.length && s[n] < x) n++; return n / Math.max(s.length - 1, 1); }
  var ayIn = f.querySelector('input[name="ay"][value="' + ((new Date().getMonth() + 1) % 12) + '"]'); if (ayIn) ayIn.checked = true;
  function deger(ad) { var i = f.querySelector('input[name="' + ad + '"]:checked'); return i ? i.value : ''; }
  function vizeDurum(c) { return window.seyyahVizeDurum(c, VIZE); }
  var VIZE = { sch: 'Bordo pasaportla Schengen vizesi gerekir.', yok: 'Bordo pasaportlu Türk vatandaşlarına vize gerekmez.', izin: 'Bordo pasaportla vize gerekmez ama yola çıkmadan elektronik izin alınır.', ayri: 'Bordo pasaportla bu ülkenin kendi vizesi gerekir.' };
  var TUR = { tarih: ' tarihî yapı, müze ya da anıt', doga: ' doğa ve manzara noktası', gece: ' gece hayatı, alışveriş ve moda noktası', sanat: ' müze ya da sanat noktası' };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var KALKIS = { ist: ['İstanbul', 41.26, 28.74], esb: ['Ankara', 40.13, 32.99], adb: ['İzmir', 38.29, 27.16], ayt: ['Antalya', 36.9, 30.8] };
  function mesafe(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y)); }
  function saat(h) { return (Math.round(h * 2) / 2).toString().replace('.', ','); }
  function para(x) { return String(Math.round(x / 10) * 10).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  /* Sert eleme: deniz için sıcak ay ve plaj, uçuş toleransı, kısa gezide uzun yol, bütçeyi çok aşan yer. Kalanlar puanlanır. */
  function hesapla(q) {
    var izin = q.vize === 'yok' ? { yok: 1, izin: 1 } : q.vize === 'sch' ? { sch: 1, yok: 1, izin: 1 } : null;
    var K = KALKIS[q.kalkis] || KALKIS.ist, g = +q.gun, cap = +q.but || 0, tol = +q.ucus || 99;
    return V.map(function (c, i) {
      if (izin && !izin[vizeDurum(c).v]) return null;
      if (!c.ll) return null;
      var M = c.m[q.ay], hi = M[0], rain = M[1], cr = M[2];
      if (q.tur === 'deniz' && (hi < 24 || !c.k[2])) return null;
      var km = mesafe(K[1], K[2], c.ll[0], c.ll[1]), kara = km < 250;
      if (km < 60) return null;
      var h = kara ? 0 : km / 780 + .5, hRehber = false;
      // İstanbul kalkışında şehir rehberindeki uçuş süresi (aktarma ve tren dahil) tahminin yerine geçer: iki sayfa aynı şeyi söylesin
      if (!kara && K === KALKIS.ist && c.uc) { var um = c.uc.match(/(\d+)\s*sa(?:\s*(\d+)\s*dk)?/); if (um) { h = +um[1] + (um[2] ? +um[2] / 60 : 0); hRehber = true; } }
      if (h > tol + .25) return null;
      if ((g <= 2 && h > 4) || (g <= 4 && h > 8)) return null;
      var ucak = kara ? 0 : Math.round((60 + .09 * km) / 10) * 10;
      var E = c.b[0], O = c.b[1], tE = E * g + ucak, tO = O * g + ucak;
      if (cap && tE > cap * 1.15) return null;
      var but = !cap ? 1 : tO <= cap ? 1 : tE <= cap ? .7 : .25;
      var t = q.tur === 'deniz' ? (hi >= 28 ? 1 : hi >= 26 ? .85 : .6) : q.tur === 'doga' ? (hi < 8 ? .1 : hi < 14 ? .4 : hi < 18 ? .75 : hi <= 28 ? 1 : hi <= 32 ? .6 : .3) : (hi < 5 ? .3 : hi < 10 ? .6 : hi < 15 ? .8 : hi <= 28 ? 1 : hi <= 32 ? .6 : .3);
      var hava = Math.max(0, t - .3 * Math.min(rain, 15) / 15 - .05 * Math.max(0, cr - 3));
      var tur = q.tur === 'deniz' ? Math.min(c.k[2], 4) / 4 : .55 * yuzde(IX[q.tur], oran[i][IX[q.tur]]) + .45 * yuzdeA(IX[q.tur], c.k[IX[q.tur]]);
      /* İdeal gün editörün "Kaç gün?" tablosundan (temel alt–üst, rahat üst); tablo yoksa nötr */
      var kg = c.kg, gun = !kg ? .85 : g < kg[0] ? .6 : g > kg[2] + 2 ? .4 : g > kg[2] ? .7 : 1;
      var yol = 1 - Math.min(.6, 2 * h / (g * 10));
      var n = Math.max(c.n, 1), kim = q.kim === 'aile' ? Math.min(1, 3 * (c.k[6] || 0) / n) : q.kim === 'cift' ? Math.min(1, 8 * (c.k[7] || 0) / n) : q.kim === 'grup' ? yuzde(3, oran[i][3]) : -1;
      var sehirT = q.tur !== 'deniz' && q.tur !== 'doga';
      var p = (sehirT ? .45 * tur + .15 * hava : .3 * tur + .3 * hava) + .15 * but + .1 * gun + .15 * yol;
      p = kim < 0 ? p : (p + .1 * kim) / 1.1;
      return { c: c, p: p, hi: hi, rain: rain, cr: cr, kg: kg, g: g, h: h, hR: hRehber, km: km, kara: kara, ucak: ucak, tE: tE, tO: tO, cap: cap, K: K[0] };
    }).filter(Boolean).sort(function (a, b) { return b.p - a.p; });
  }
  function neden(x, q) {
    var c = x.c, r = [];
    if (q.tur === 'deniz') r.push(c.k[2] + ' plaj ve koy dosyada.');
    else if (q.tur === 'yemek') r.push(c.mk ? 'Yeme içme dosyasında ' + c.mk + ' mekân var.' : c.k[4] + ' yeme içme noktası var.');
    else r.push(c.n + ' yerin ' + c.k[IX[q.tur]] + ' tanesi' + TUR[q.tur] + '.');
    r.push(AY[q.ay] + ' ayında gündüz ≈ ' + x.hi + '°, ayda ≈ ' + x.rain + ' yağışlı gün' + (x.cr <= 2 ? ', kalabalık az' : x.cr >= 4 ? ', kalabalık yoğun' : '') + '.');
    r.push(x.kara ? x.K + '\'dan uçak gerekmez, karayoluyla ≈ ' + saat(x.km / 70) + ' saat.' : (x.hR ? 'İstanbul\'dan ' + x.c.uc.replace(/^≈\s*/, '≈ ') + ' yolculuk.' : x.K + '\'dan aktarmasız ≈ ' + saat(x.h) + ' saat uçuş (tahmin; aktarmalı ya da küçük havalimanlıysa daha uzun).'));
    var ort = !x.cap || x.tO <= x.cap;
    r.push('Uçak dahil kişi başı ≈ ' + para(ort ? x.tO : x.tE) + ' € (' + x.g + ' gün, ' + (ort ? 'orta' : 'ekonomik: hostel, sokak yemeği') + ' tempo' + (x.ucak ? '; gidiş-dönüş uçak kaba tahminle ≈ ' + para(x.ucak) + ' €' : '') + ').');
    if (q.kim === 'aile' && c.k[6]) r.push(c.k[6] + ' yer çocuklarla gezmeye uygun.');
    if (q.kim === 'cift' && c.k[7]) r.push(c.k[7] + ' yer çiftler için önerilir.');
    var kg = x.kg, ar = function (a, b) { return a === b ? a + ' gün' : a + '–' + b + ' gün'; };
    if (kg) {
      if (x.g < kg[0]) r.push('Öne çıkanlar için en az ' + ar(kg[0], kg[1]) + ' önerilir; ' + x.g + ' günde seçerek gezersin.');
      else if (x.g > kg[2]) r.push('Şehre ' + ar(kg[0], kg[2]) + ' yeter; kalan günleri yakın yerlerle birleştir.');
      else r.push('Öne çıkanlar ' + ar(kg[0], kg[1]) + ', rahat tempoda ' + kg[2] + ' güne kadar.');
    }
    r.push(vizeDurum(c).m);
    return r;
  }
  var ESIK = .55;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = { kalkis: deger('kalkis'), gun: deger('gun'), ay: +deger('ay'), but: deger('but'), vize: deger('vize'), ucus: deger('ucus'), kim: deger('kim'), tur: deger('tur') };
    var hepsi = hesapla(q).filter(function (x) { return x.p >= ESIK; }), iyi = [], ulke = {};
    for (var i = 0; i < hepsi.length && iyi.length < 5; i++) { var u = hepsi[i].c.ul; if ((ulke[u] || 0) >= 2) continue; ulke[u] = (ulke[u] || 0) + 1; iyi.push(hepsi[i]); }
    var sec = iyi.length >= 5 ? iyi : iyi.slice(0, Math.min(3, iyi.length));
    if (!sec.length) { out.innerHTML = '<p>Bu seçimlere iyi uyan bir yer bulamadık. Bütçeyi, uçuş süresini, ayı ya da tatil türünü değiştirmeyi dene' + (q.tur === 'deniz' ? '; ' + AY[q.ay] + ' ayında denize girilecek kadar sıcak, kısa uçuşlu yer az' : '') + '.</p>'; out.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    out.innerHTML = '<h2>' + (sec.length >= 5 ? 'Sana en uygun 5 yer' : sec.length === 3 ? 'Sana gerçekten uyan 3 yer' : 'Bu seçimlere tam uyan ' + sec.length + ' yer var') + '</h2>' + (sec.length < 5 ? '<p class="ng-az">Daha fazla yer göstermek için zayıf seçenek eklemedik.</p>' : '') + sec.map(function (x, n) {
      var c = x.c;
      return '<a class="ng-kart" href="' + c.u + '"><div class="ng-f' + (c.f ? '' : ' ng-bos') + '"' + (c.f ? ' style="background-image:url(\'' + c.f + '\')"' : '') + '><span class="ng-no">' + (n + 1) + '</span></div><div class="ng-ic"><h3>' + esc(c.a) + '<small>' + esc(c.ul) + '</small></h3><p class="ng-neden">' + esc(c.a) + ' sana neden uygun?</p><ul>' + neden(x, q).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul><span class="ng-ac">Dosyayı aç →</span></div></a>';
    }).join('');
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();

/* Şehir karşılaştır (15 Ara 2026): iki şehir yan yana. Veri sayfadaki JSON'da (sayfalar.ts karsilastir). Paylaşım: ?a=&b=&ay= */
(function () {
  var f = document.querySelector('[data-karsi]'), vEl = document.querySelector('script[data-karsi-veri]');
  if (!f || !vEl) return;
  var V = JSON.parse(vEl.textContent), out = document.getElementById('ks-sonuc');
  var AY = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  var VIZE = { sch: 'Schengen vizesi', yok: 'Vize gerekmez', izin: 'Vize yok, elektronik izin gerekebilir', ayri: 'Ayrı vize gerekir' };
  var KAL = ['', 'çok az', 'az', 'orta', 'yoğun', 'çok yoğun'];
  var TUR = [['Tarih, müze, mimari', 0], ['Doğa ve manzara', 1], ['Plaj ve koy', 2], ['Gece, alışveriş', 3], ['Yeme içme', 4], ['Sanat', 5]];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bul(u) { for (var i = 0; i < V.length; i++) if (V[i].u === u) return i; return -1; }
  function iyiAylar(c) { var r = []; c.m.forEach(function (x, i) { if (x[0] >= 17 && x[0] <= 28 && x[1] <= 8 && x[2] <= 4) r.push(AY[i]); /* 16 Ara: rahat sıcaklık, az yağış, en yoğun kalabalık değil (eski eşik Roma'da Mart–Kasım veriyordu, rehberle çelişiyordu) */ }); return r.length ? r.join(', ') : 'Belirgin bir dönem yok'; }
  function plan(c) { return c.g && c.g.length ? c.g.join(', ') + ' gün' : '–'; }
  var q = new URLSearchParams(location.search), sa = f.elements.a, sb = f.elements.b, say = f.elements.ay;
  var ia = bul(q.get('a') || ''), ib = bul(q.get('b') || '');
  if (ia < 0) ia = Math.max(0, V.findIndex(function (c) { return c.a === 'Roma'; }));
  if (ib < 0) ib = Math.max(0, V.findIndex(function (c) { return c.a === 'Paris'; }));
  sa.value = String(ia); sb.value = String(ib);
  var ay = q.has('ay') ? +q.get('ay') : new Date().getMonth(); say.value = String(ay >= 0 && ay < 12 ? ay : 0);
  function ciz() {
    var A = V[+sa.value], B = V[+sb.value], m = +say.value;
    var sat = function (ad, fa, fb, sinif) { return '<tr' + (sinif ? ' class="' + sinif + '"' : '') + '><th scope="row">' + ad + '</th><td>' + fa + '</td><td>' + fb + '</td></tr>'; };
    var kim = function (x, y, dusukIyi) { return x === y ? ['', ''] : (dusukIyi ? x < y : x > y) ? [' class="iyi"', ''] : ['', ' class="iyi"']; };
    var tdK = function (ad, xa, xb, ma, mb, dusukIyi) { var k = kim(xa, xb, dusukIyi); return '<tr><th scope="row">' + ad + '</th><td' + k[0] + '>' + ma + '</td><td' + k[1] + '>' + mb + '</td></tr>'; };
    var MA = A.m[m], MB = B.m[m];
    var h = '<table class="ks-tablo"><thead><tr><th></th>' + [A, B].map(function (c) {
      return '<th scope="col"><a href="' + c.u + '">' + (c.f ? '<span class="ks-foto" style="--img:url(\'' + c.f + '\')"></span>' : '') + '<b>' + esc(c.a) + '</b><small>' + esc(c.ul) + '</small></a></th>';
    }).join('') + '</tr></thead><tbody>';
    var vA = window.seyyahVizeDurum(A, VIZE), vB = window.seyyahVizeDurum(B, VIZE);
    h += sat(vA.bas, vA.m, vB.m);
    h += tdK('Günlük bütçe, ekonomik', A.b[0], B.b[0], '≈ ' + A.b[0] + ' €', '≈ ' + B.b[0] + ' €', true);
    h += tdK('Günlük bütçe, orta', A.b[1], B.b[1], '≈ ' + A.b[1] + ' €', '≈ ' + B.b[1] + ' €', true);
    h += sat(AY[m] + ' · gündüz sıcaklık', '≈ ' + MA[0] + '°', '≈ ' + MB[0] + '°');
    h += tdK(AY[m] + ' · yağışlı gün', MA[1], MB[1], '≈ ' + MA[1] + ' gün', '≈ ' + MB[1] + ' gün', true);
    h += tdK(AY[m] + ' · kalabalık', MA[2], MB[2], KAL[MA[2]] || '', KAL[MB[2]] || '', true);
    h += sat('Gitmek için iyi aylar', iyiAylar(A), iyiAylar(B), 'ks-uzun');
    h += sat('Hazır rota planı', plan(A), plan(B));
    h += tdK('Rehberdeki yer', A.n, B.n, A.n + ' yer', B.n + ' yer', false);
    h += tdK('Yeme içme mekânı', A.mk, B.mk, A.mk ? A.mk + ' mekân' : '–', B.mk ? B.mk + ' mekân' : '–', false);
    TUR.forEach(function (t) { var xa = A.k[t[1]], xb = B.k[t[1]]; h += tdK(t[0], xa, xb, xa ? xa + ' yer' : '–', xb ? xb + ' yer' : '–', false); });
    h += '</tbody></table><div class="dugmeler">' + [A, B].map(function (c) { return '<a class="btn ikinci" href="' + c.u + '">' + esc(c.a) + ' rehberi →</a>'; }).join('') + '</div>';
    out.innerHTML = h;
    var p = new URLSearchParams({ a: A.u, b: B.u, ay: String(m) });
    history.replaceState(null, '', location.pathname + '?' + p.toString());
  }
  f.addEventListener('change', ciz);
  ciz();
})();
