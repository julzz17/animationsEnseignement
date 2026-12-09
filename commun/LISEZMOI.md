# En-tête commun des animations

Toutes les animations utilisent le même menu supérieur. Il est inspiré des *Ondes mécaniques et le son* et reprend les contrôles de *La boucle thermohaline*.

## Fichiers

- `entete.css` : styles (Liquid Glass, mode clair et sombre)
- `entete.js` : petites fonctions (`AE.pause`, `AE.espace`, `AE.choisir`, `AE.legende`)

```html
<link rel="stylesheet" href="../commun/entete.css">
<script src="../commun/entete.js"></script>
```

## Hiérarchie

```
.ae-entete                      1. EN-TÊTE
├── .ae-titre                   à gauche
│   ├── a.retour-selecteur      « ← Toutes les animations » (partage.js ajoute « Partager » à côté)
│   ├── h1                      titre de l'animation
│   └── p.ae-libelle            une phrase qui dit de quoi parle l'animation
└── .ae-actions                 à droite
    ├── .ae-seg.ae-onglets      écrans numérotés : <button><span class="n">1</span>Nom</button>
    └── .ae-temps               ❚❚ Pause (.ae-btn.pause), vitesse (.ae-seg.petit), ↺ Recommencer (.ae-btn)
.ae-barre                       2. BARRE D'OPTIONS (facultative)
├── .ae-groupe                  <span class="ae-etiq">Colorer selon</span> + .ae-seg.petit (ou curseur)
└── .ae-legende                 3. LÉGENDE (facultative), remplie par AE.legende(el, {...})
```

## Règles

- La couleur d'accent se change par animation avec `--ae-accent1` et `--ae-accent2` (onglet choisi). Le bouton Pause reste orange, et vert quand l'animation est arrêtée.
- Le carré de l'animation doit être entièrement visible sous l'en-tête. Les textes (libellé, explications) peuvent être plus bas et demander de défiler.
- Garder le bloc `.retour-selecteur` et `<script src="../partage.js" defer></script>` (règles du projet).
