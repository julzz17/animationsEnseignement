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
- Garder le bloc `.retour-selecteur` et `<script src="../partage.js" defer></script>` (règles du projet).
