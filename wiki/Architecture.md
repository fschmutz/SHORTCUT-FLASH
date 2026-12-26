# Architecture

Static GitHub Pages depuis la **racine** (pas `docs/`). L’URL du jeu est `/`. Ne pas déplacer Pages vers `docs/`.

```
index.html        écrans, CSP
css/              borne arcade (indigo / lime / banana)
js/app.js         campagne, clavier
js/store.js       ce qui reste sur l’appareil (localStorage), jamais le prénom
js/missions.js    12 missions + pools
js/challenges.js  générateurs (node --test)
js/keys.js        cartes OS + matcher keydown + detectHands
js/fx.js          feu d’artifice
js/reload.js      bouton « recharger » : dernière version, via le service worker
js/i18n.js        FR / EN (chrome)
sw.js             cache hors ligne racc-<version>, n’efface que les racc-*
wiki/             source → wiki GitHub (workflow wiki)
test/             node --test
```

Le wiki GitHub est un dépôt à part (`SHORTCUT-FLASH.wiki.git`). On édite `wiki/*.md` ici, jamais dans l’UI du wiki. La publication est faite uniquement par la CI : le workflow `.github/workflows/wiki.yml` lance `scripts/wiki-sync.sh` à chaque push sur la branche par défaut qui touche `wiki/`, `scripts/wiki-sync.sh` ou le workflow, ou à un lancement manuel du workflow dans Actions. Il ne publie que si la variable de dépôt `WIKI_SYNC` vaut `true` ; sinon, il laisse un avertissement dans Actions. Personne ne pousse le wiki à la main.
