# Bulletin Scolaire — Projet XML / DTD / XSLT

Application web statique permettant de saisir, générer, valider et afficher un
bulletin de notes au format XML, avec transformation XSLT vers HTML, export PDF
et déploiement sur GitHub Pages.

---

## Structure du projet

```
Bulletin_XML_devoir/
├── index.html              # Mode INSERT — formulaire de saisie
├── preview.html            # Mode PREVIEW — affichage du bulletin transformé
├── README.md               # Ce fichier
│
├── data/                   # COUCHE DONNÉES
│   ├── bulletin.xml        # Exemple de bulletin
│   └── bulletin.dtd        # Grammaire de validation
│
├── transform/              # COUCHE TRANSFORMATION
│   └── bulletin.xsl        # XSLT — XML → HTML + calculs métier
│
├── styles/                 # COUCHE PRÉSENTATION
│   └── style.css           # Design global
│
└── scripts/                # COUCHE LOGIQUE
    └── script.js           # Saisie, génération XML, XSLT, PDF
```

---

## Fonctionnalités

| # | Fonctionnalité | Fichier principal |
|---|---|---|
| 1 | Saisie d'un étudiant + matières dynamiques | `index.html`, `scripts/script.js` |
| 2 | Génération d'un XML conforme à la DTD | `scripts/script.js` |
| 3 | Validation structurelle (DTD) | `data/bulletin.dtd`, `scripts/script.js` |
| 4 | Transformation XSLT → HTML (moyenne + mention) | `transform/bulletin.xsl` |
| 5 | Aperçu formaté du bulletin | `preview.html` |
| 6 | Export PDF via html2pdf.js | `scripts/script.js` |
| 7 | Téléchargement du XML brut | `scripts/script.js` |

### Barème des mentions

| Moyenne | Mention |
|---|---|
| < 10 | Échec |
| 10 – 12 | Passable |
| 12 – 14 | Assez Bien |
| 14 – 16 | Bien |
| ≥ 16 | Très Bien |

---

## Test local

Les navigateurs bloquent `fetch()` en protocole `file://`. Il faut donc servir
le dossier via un petit serveur HTTP local.

### Option 1 — Python (recommandé)

```bash
cd Bulletin_XML_devoir
python3 -m http.server 8000
```
Ouvrez ensuite : <http://localhost:8000/index.html>

### Option 2 — Node.js

```bash
npx serve .
```

### Option 3 — VS Code

Extension **Live Server** → clic droit sur `index.html` → *Open with Live Server*.

### Test du fichier `data/bulletin.xml` seul

Ouvrir `data/bulletin.xml` directement dans un navigateur affiche le rendu XSLT
(grâce à la directive `<?xml-stylesheet href="../transform/bulletin.xsl"?>`).
Certains navigateurs exigent cependant d'être servis via HTTP (voir ci-dessus).

---

## Déploiement sur GitHub Pages

1. Créez un dépôt GitHub, par exemple `bulletin`.
2. Ajoutez tous les fichiers :

   ```bash
   git init
   git add .
   git commit -m "Initial commit — bulletin XML/XSLT"
   git branch -M main
   git remote add origin https://github.com/<votre-username>/bulletin.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages**
   - Source : `Deploy from a branch`
   - Branch : `main` / dossier `/ (root)`
   - Enregistrez.
4. Après ~1 minute, votre bulletin est en ligne :

   ```
   https://<votre-username>.github.io/bulletin/
   ```

### Alternative : Netlify / Vercel

Glissez-déposez le dossier sur <https://app.netlify.com/drop> — le site est
en ligne en 10 secondes.

---

## Flux de données

```
[index.html]
    │ (saisie utilisateur)
    ▼
[script.js]  ──▶  génère XML (conforme bulletin.dtd)
    │
    │  sessionStorage
    ▼
[preview.html]
    │
    ▼
[script.js] + [bulletin.xsl]  ──▶  XSLTProcessor → HTML
    │
    ▼
 Aperçu formaté + bouton "Télécharger en PDF" (html2pdf.js)
```

---

## Points techniques

- **DTD** : définit `bulletin (etudiant, matieres)`, impose l'ordre des
  éléments et au moins une `matiere+`.
- **XSLT 1.0** : compatible avec le `XSLTProcessor` natif des navigateurs.
  Les sommes pondérées sont calculées par des templates récursifs
  (pas de `sum()` avec expression arithmétique en XSLT 1.0).
- **PDF** : la librairie `html2pdf.js` est chargée via CDN dans `preview.html`.
- **Storage** : le XML est transmis entre pages via `sessionStorage` (aucune
  donnée n'est envoyée à un serveur distant).

---

## Licence

Projet académique — libre d'utilisation à des fins pédagogiques.
# Bulletin_XML
