# serasera-landing

Copie de la page d’accueil de Serasera (React, TypeScript, Tailwind CSS 4), **sans backend** :
les publications sont une copie de celles du serasera local (le 03/12/2026),
les e-mails qui semblaient réels étant remplacés par `contact@example.com`.

## Lancer

```bash
npm install
npm run dev      # http://localhost:5180 (port suivant si déjà pris : voir le terminal)
npm run check    # vérification TypeScript
npm run build    # version de production dans dist/
```

## Où modifier

| Quoi | Fichier |
|---|---|
| Publications de démo en tête du fil | `src/mocks/demo-posts.ts` (logos : `public/logos/`) |
| Fenêtre « démo » des boutons Postuler (FR / MG) | `src/components/DemoApplyDialog.tsx` |
| Publications, chiffres, sondage, commentaires | `src/mocks/local-snapshot.json` (images : `public/media/`) |
| Compte fictif, notifications | `src/mocks/data.ts` |
| Réponses du faux serveur (J’aime, suivre, connexion…) | `src/mocks/api.ts` |
| Page d’accueil | `src/pages/Home.tsx` |
| En-tête, cartes du fil, pied de page | `src/components/serasera.tsx` |
| Style Tailwind (couleurs, polices) | `src/index.css` |

## Fonctionnement

- `src/lib/trpc.ts` imite le client tRPC de l’application : les composants copiés l’appellent comme avant.
- Connexion simulée : n’importe quel e-mail et mot de passe donnent le compte « Hery Rakoto ».
- Les actions sont gardées en mémoire jusqu’au rechargement ; seule la connexion est mémorisée.
- Seule la page d’accueil existe : les autres liens affichent « Page non incluse dans la démonstration ».
- Une action sans réponse simulée affiche « Action non disponible dans la version de démonstration. »
- Pas de temps réel ni de connexion Google.
