# En-tête commun des animations

Toutes les animations utilisent le même menu supérieur. Il est inspiré des *Ondes mécaniques et le son* et reprend les contrôles de *La boucle thermohaline*.

## Fichiers

- `entete.css` : styles (Liquid Glass, mode clair et sombre)
- `entete.js` : petites fonctions (`AE.pause`, `AE.espace`, `AE.choisir`, `AE.legende`) et icônes (`AE.icones`)

```html
<link rel="stylesheet" href="../commun/entete.css">
<script src="../commun/entete.js"></script>
```

## Hiérarchie

```
.ae-entete                      1. EN-TÊTE
├── .ae-titre
│   ├── a.retour-selecteur      « ← Toutes les animations » (partage.js ajoute l'icône Partager à côté)
│   ├── h1                      titre de l'animation
│   └── p.ae-libelle            une phrase qui dit de quoi parle l'animation
└── .ae-actions                 rangée pleine largeur
    ├── .ae-seg.ae-onglets      à gauche : écrans avec icône, <button><svg …/>Nom</button>
    ├── .ae-seg.ae-outils       (facultatif) boutons de l'écran (zoom, suivre…), alignés à droite, collés à la bulle de temps, sans étiquette
    └── .ae-temps               à droite : UNE bulle de boutons ronds .ae-rond
        ├── .ae-rond.pause      icône pause/lecture (AE.pause), toujours orange
        ├── .sep                petit diviseur
        ├── .ae-rond ×1, ×4     vitesse (aria-pressed)
        ├── .sep
        └── .ae-rond            data-ae-icone="recommencer" (icône seule)
.ae-barre                       2. BARRE D'OPTIONS (facultative)
└── .ae-groupe.avec-legende     une bulle
    ├── .ae-etiq + .ae-seg      « Colorer selon » et ses choix
    ├── .ae-div                 diviseur (vertical, ou horizontal sur petit écran)
    └── .ae-legende             3. LÉGENDE mince, remplie par AE.legende(el, {...})
                                (classe .sans-choix sur le groupe : seule la légende reste, avec son titre)
```

## Règles

- La couleur d'accent se change par animation avec `--ae-accent1` et `--ae-accent2` (onglet choisi). Le bouton Pause garde la même couleur (orange); seule l'icône change.
- Le carré de l'animation doit être entièrement visible sous l'en-tête. Les textes (libellé, explications) peuvent être plus bas et demander de défiler.
- Hauteur de la case de l'animation (Julien) :
  - rien en dessous : elle prend à peu près tout l'écran et laisse un petit espace en bas (≈ 16 px), comme *Les cônes et la longueur d'onde*;
  - du contenu en dessous : elle laisse voir le haut de ce contenu (≈ 90 px) pour montrer qu'on peut défiler, comme *Les cycles ovarien et menstruel* ou *Plasma, liquide interstitiel et lymphe*.
  - `AE.hauteur(case, {reserve: 90, min: 360, actif: () => …})` le calcule et le refait quand la fenêtre change.
- Garder le bloc `.retour-selecteur` et `<script src="../partage.js" defer></script>` (règles du projet).

## Règles de la barre d'outils (Julien, 2026-12-10)
- Tous les éléments de `.ae-actions` ont la même hauteur : 54 px (onglets, outils, bulle de temps).
- Les onglets sont à gauche; les outils (`.ae-outils`) sont alignés à droite, juste à côté de la bulle de temps; la bulle de temps est toujours la plus à droite.
- Les contrôles qui ne tiennent pas dans la barre vont dans la carte de contrôles (`.ctl`) en haut du menu de droite.

## Moteur particulaire (`particules.js`)

Molécules en boules et bâtonnets qui changent d'état selon la vraie courbe de chauffage (plateaux, énergie absorbée ou libérée dans l'environnement). Utilisé par *Les changements d'état* (1re sec.) et la loupe de l'eau qui bout. Mode d'emploi en tête du fichier : `Particules.creer(...)`, `sim.etape(dt)`, `sim.dessiner(...)`, ou `Particules.loupe(ctx, cx, cy, R, T, {vapeur})`.
