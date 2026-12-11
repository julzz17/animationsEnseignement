/*
 * Partage d'une animation « en lien seul »
 * ----------------------------------------
 * Inclus dans chaque page d'animation avec :
 *   <script src="../partage.js" defer></script>
 *
 * 1. Ajoute un bouton « Partager » à côté du bouton « ← Toutes les animations ».
 *    Il donne un lien du genre  …/voir/#Xq3k…  vers CETTE animation seulement.
 *    Le code après # ne contient ni le nom du fichier ni un mot qu'on peut retirer;
 *    sans lui, voir/ n'affiche qu'un message (aucun lien vers le sélectionneur).
 * 2. Quand l'animation est affichée par voir/ (dans un cadre), les boutons
 *    « Toutes les animations » et « Partager » sont retirés.
 * 3. Niveau unique : si l'élève est arrivé par un lien « un seul niveau » (bouton
 *    « Partager ce niveau » du sélectionneur), ce niveau est retenu pour l'onglet
 *    (sessionStorage). « Toutes les animations » ramène alors à la page de ce niveau
 *    seulement, et le bouton « Partager » est caché.
 *
 * Aussi inclus par index.html (sélectionneur), qui utilise window.Partage pour
 * son bouton « Partager ce niveau ».
 */
(function () {
  "use strict";

  // Même brouillage que dans voir/index.html : le chemin de la page devient un code
  // illisible, pour que le lien ne montre ni le nom du fichier ni un mot à retirer.
  var MELANGE = "seq-lune-eclipse";
  function coder(chemin) {
    var octets = new TextEncoder().encode(chemin), bin = "";
    for (var i = 0; i < octets.length; i++) {
      bin += String.fromCharCode(octets[i] ^ MELANGE.charCodeAt(i % MELANGE.length) ^ (i * 7 & 255));
    }
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  // Racine du site = dossier parent du dossier de niveau (ex. « 1re secondaire/ »).
  var racine = new URL("../", location.href);
  function lienDePartage() {
    var chemin = decodeURIComponent(location.pathname.slice(racine.pathname.length));
    return new URL("voir/#" + coder(chemin), racine).toString();
  }

  // Niveau unique retenu pour cet onglet : { code, id, nom } (voir index.html).
  var CLE_NIVEAU = "niveau-unique";
  function niveauVerrouille() {
    try { var v = JSON.parse(sessionStorage.getItem(CLE_NIVEAU)); return v && v.code ? v : null; } catch (e) { return null; }
  }

  // Ouverte par un lien de partage, l'animation est affichée dans voir/ (un cadre) :
  // on retire alors tout accès aux autres animations.
  var dansCadre;
  try { dansCadre = window.self !== window.top; } catch (e) { dansCadre = true; }

  function styles() {
    if (document.getElementById("partage-styles")) return;
    var s = document.createElement("style");
    s.id = "partage-styles";
    s.textContent = [
      ".barre-retour-partage{display:flex;align-items:center;gap:8px;flex-wrap:wrap;width:fit-content}",
      ".barre-retour-partage>.retour-selecteur{margin:0!important}",
      "button.partage-btn{cursor:pointer;-webkit-appearance:none;appearance:none}",
      ".partage-icone{width:.95em;height:1.15em;flex:none;margin-top:-.15em}",
      ".partage-fond{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgb(10 14 30 / 45%);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}",
      ".partage-boite{width:min(520px,100%);box-sizing:border-box;padding:22px 22px 18px;border-radius:22px;color:#14192b;background:rgb(255 255 255 / 88%);border:1px solid rgb(255 255 255 / 70%);-webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);box-shadow:0 20px 60px rgb(0 0 0 / 35%),inset 0 1px 0 rgb(255 255 255 / 80%);font:15px/1.45 -apple-system,BlinkMacSystemFont,\"SF Pro Display\",\"SF Pro Text\",Inter,system-ui,sans-serif;text-align:left}",
      ".partage-boite h2{margin:0 0 12px;font-size:19px;font-weight:700;color:#14192b}",
      ".partage-boite p{margin:0 0 14px;color:#3a4160}",
      ".partage-champ{display:block;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid rgb(20 25 43 / 18%);background:rgb(255 255 255 / 90%);color:#14192b;font:13px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}",
      ".partage-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:14px}",
      ".partage-actions button{cursor:pointer;padding:9px 16px;border-radius:999px;border:1px solid rgb(20 25 43 / 15%);background:rgb(255 255 255 / 80%);color:#14192b;font:600 14px/1.2 inherit}",
      ".partage-actions button.principal{background:#2f6bff;border-color:#2f6bff;color:#fff}",
      ".partage-actions button:focus-visible,.partage-champ:focus-visible{outline:3px solid #ffcf33;outline-offset:2px}",
      ".partage-option{display:flex;gap:10px;align-items:flex-start;margin-top:14px;padding:12px;border-radius:14px;background:rgb(47 107 255 / 8%);border:1px solid rgb(47 107 255 / 20%);cursor:pointer;color:#14192b}",
      ".partage-option input{width:20px;height:20px;margin:1px 0 0;flex:none;accent-color:#2f6bff;cursor:pointer}",
      ".partage-option small{display:block;margin-top:3px;font-size:12.5px;line-height:1.4;color:#5a6180}",
      "@media print{.barre-retour-partage,.partage-fond{display:none!important}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  // Icône dessinée à l'image de « square.and.arrow.up » (SF Symbols) : carré ouvert en haut et flèche vers le haut.
  // (Les SF Symbols ne peuvent pas être intégrés à une page web; ce dessin est le même partout.)
  var ICONE_PARTAGE =
    '<svg class="partage-icone" aria-hidden="true" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M7 9.5H5.5a2.2 2.2 0 0 0-2.2 2.2v8.1a2.2 2.2 0 0 0 2.2 2.2h9a2.2 2.2 0 0 0 2.2-2.2v-8.1a2.2 2.2 0 0 0-2.2-2.2H13"/>' +
    '<path d="M10 15.2V2.2M6.6 5.5 10 2.1l3.4 3.4"/></svg>';

  function lienNormal() {
    var u = new URL(location.href);
    u.search = ""; u.hash = "";
    return u.toString();
  }

  // config (facultatif) : { titre, texte, lien } pour partager autre chose que cette animation
  // (ex. un niveau complet depuis le sélectionneur). Sans config : la boîte habituelle avec « Lien seul ».
  function ouvrirBoite(declencheur, config) {
    styles();
    var seul = false;
    try { seul = localStorage.getItem("partage-lien-seul") === "1"; } catch (e) {}
    var lien = "";
    var fond = document.createElement("div");
    fond.className = "partage-fond";
    fond.innerHTML =
      '<div class="partage-boite" role="dialog" aria-modal="true" aria-labelledby="partage-titre">' +
      '<h2 id="partage-titre"></h2>' +
      (config && config.texte ? '<p class="partage-texte"></p>' : "") +
      '<input class="partage-champ" type="text" readonly aria-label="Lien de partage">' +
      (config ? "" :
      '<label class="partage-option"><input type="checkbox" class="partage-seul">' +
      "<span><strong>Lien seul</strong> : retirer l’accès aux autres animations" +
      '<small>La personne voit seulement cette animation, sans le bouton « Toutes les animations ». Fonctionne même si l’animation n’apparaît pas (encore) dans le sélecteur.</small></span></label>') +
      '<div class="partage-actions">' +
      (navigator.share ? '<button type="button" data-action="partager">Partager…</button>' : "") +
      '<button type="button" data-action="fermer">Fermer</button>' +
      '<button type="button" class="principal" data-action="copier">Copier le lien</button>' +
      "</div>" +
      "</div>";
    fond.querySelector("#partage-titre").textContent = config ? config.titre : "Partager cette animation";
    if (config && config.texte) fond.querySelector(".partage-texte").textContent = config.texte;
    var champ = fond.querySelector(".partage-champ");
    var caseSeul = fond.querySelector(".partage-seul");
    function maj() {
      lien = config ? config.lien : caseSeul.checked ? lienDePartage() : lienNormal();
      champ.value = lien;
    }
    if (caseSeul) {
      caseSeul.checked = seul;
      caseSeul.addEventListener("change", function () {
        try { localStorage.setItem("partage-lien-seul", caseSeul.checked ? "1" : "0"); } catch (e) {}
        maj();
        champ.select();
      });
    }
    maj();

    function fermer() {
      document.removeEventListener("keydown", touche, true);
      fond.remove();
      if (declencheur) declencheur.focus();
    }
    function touche(e) { if (e.key === "Escape") { e.stopPropagation(); fermer(); } }
    document.addEventListener("keydown", touche, true);

    fond.addEventListener("click", function (e) {
      if (e.target === fond) return fermer();
      var b = e.target.closest("button[data-action]");
      if (!b) return;
      var a = b.getAttribute("data-action");
      if (a === "fermer") fermer();
      else if (a === "partager") {
        navigator.share({ title: config ? config.titre : document.title, url: lien }).catch(function () {});
      } else if (a === "copier") {
        var ok = function () { b.textContent = "Lien copié ✓"; setTimeout(function () { b.textContent = "Copier le lien"; }, 1800); };
        var secours = function () { champ.select(); try { document.execCommand("copy"); ok(); } catch (err) {} };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(lien).then(ok, secours);
        else secours();
      }
    });
    document.body.appendChild(fond);
    champ.focus();
    champ.select();
  }

  function installer() {
    var retour = document.querySelector(".retour-selecteur");
    if (!retour) return;

    if (dansCadre) {
      var parent = retour.parentNode;
      retour.remove();
      // Si le bouton était seul dans sa rangée, on ne laisse pas de rangée vide.
      if (parent && parent !== document.body && !parent.textContent.trim() && !parent.children.length) parent.remove();
      return;
    }
    if (retour.hidden) return;

    // Arrivé par un lien « un seul niveau » : le retour mène à la page de ce niveau seulement,
    // et on ne propose pas de partager (l'élève n'a pas à fabriquer d'autres liens).
    var verrou = niveauVerrouille();
    if (verrou) {
      retour.href = new URL("index.html#" + verrou.code, racine).toString();
      if (verrou.nom) retour.title = "Retour aux animations de " + verrou.nom;
      return;
    }

    // Retour direct au niveau qu'on regardait dans le sélectionneur (ex. index.html#3e).
    // On n'utilise plus history.back() : si l'animation avait changé d'écran ou d'onglet,
    // « reculer » ramenait seulement à l'écran précédent de l'animation.
    var niveau = "";
    try { niveau = sessionStorage.getItem("niveau-courant") || ""; } catch (e) {}
    if (!/^[0-9a-z]+$/.test(niveau)) {
      var dossier = decodeURIComponent(location.pathname).match(/\/(\d+(?:re|e)) secondaire\/[^\/]*$/) || (/\/Chimie\/[^\/]*$/.test(decodeURIComponent(location.pathname)) ? [0, 'chimie'] : null);
      niveau = dossier ? dossier[1] : "";
    }
    retour.href = new URL("index.html" + (niveau ? "#" + niveau : ""), racine).toString();

    styles();
    var cs = getComputedStyle(retour);
    var barre = document.createElement("div");
    barre.className = "barre-retour-partage";
    barre.style.margin = cs.marginTop + " " + cs.marginRight + " " + cs.marginBottom + " " + cs.marginLeft;
    if (/^inline/.test(cs.display)) barre.style.display = "inline-flex";
    if (cs.gridColumnStart !== "auto" || cs.gridColumnEnd !== "auto") barre.style.gridColumn = cs.gridColumnStart + " / " + cs.gridColumnEnd;
    retour.parentNode.insertBefore(barre, retour);
    barre.appendChild(retour);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "retour-selecteur partage-btn";
    btn.title = "Obtenir un lien vers cette animation seulement";
    // Dans l'en-tête commun (commun/entete.css), « Partager » n'est qu'une icône.
    if (retour.closest(".ae-entete, .ae-icones")) {
      btn.innerHTML = ICONE_PARTAGE + '<span class="ae-cache">Partager</span>';
      btn.classList.add("icone-seule");
      btn.setAttribute("aria-label", "Partager");
    } else btn.innerHTML = ICONE_PARTAGE + " Partager";
    // Même allure que « Toutes les animations », même si la page a un style général pour <button>.
    ["minHeight", "height", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "fontFamily", "fontSize",
     "fontWeight", "lineHeight", "letterSpacing", "textTransform", "borderRadius", "borderTopWidth", "borderRightWidth",
     "borderBottomWidth", "borderLeftWidth", "borderStyle", "boxShadow", "color"].forEach(function (k) { btn.style[k] = cs[k]; });
    btn.addEventListener("click", function () { ouvrirBoite(btn); });
    barre.appendChild(btn);
  }

  // Pour le sélectionneur (index.html).
  window.Partage = { coder: coder, ouvrir: ouvrirBoite, icone: ICONE_PARTAGE, CLE_NIVEAU: CLE_NIVEAU };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installer);
  else installer();
})();
