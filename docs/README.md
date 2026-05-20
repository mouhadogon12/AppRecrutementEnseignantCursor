# Documentation du mini-mémoire

## Fichiers

| Fichier | Description |
|---------|-------------|
| `MEMOIRE_MASTER1_AUTOMATISATION_RECRUTEMENT_EC.md` | **Rapport complet** (~50 pages équivalent Word) |
| `PAGE_DE_GARDE.html` | Page de garde conforme au modèle UASZ (impression PDF) |
| `logo-uasz.png` | Logo pour la page de garde |

## Générer un PDF

### Page de garde
1. Ouvrir `PAGE_DE_GARDE.html` dans Chrome ou Edge.
2. `Ctrl+P` → Destination : **Enregistrer au format PDF**.
3. Marges : par défaut, format A4.

### Corps du mémoire
- **Word** : ouvrir le fichier `.md` avec Pandoc ou copier dans Word.
- **Pandoc** (si installé) :

```bash
cd docs
pandoc MEMOIRE_MASTER1_AUTOMATISATION_RECRUTEMENT_EC.md -o MEMOIRE.pdf --toc -V lang=fr
```

- **VS Code / Cursor** : extension « Markdown PDF ».

## Personnalisation

Compléter avant soutenance :
- Noms des membres du jury sur la page de garde
- Captures d’écran (Annexe D)
- Signature / date sur la dédicace si requis
