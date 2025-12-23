# Plan de Déploiement sur Vercel

## Prérequis

1. Un compte [Vercel](https://vercel.com) (gratuit)
2. [Node.js](https://nodejs.org) installé (pour Vercel CLI) - optionnel
3. Les fichiers du projet prêts à être déployés

## Option 1: Déploiement via GitHub (Recommandé)

### Étape 1: Créer un dépôt GitHub

```bash
cd /Users/kevindegila/Projects/datathon
git init
git add .
git commit -m "Initial commit - Datathon JaimeMaLangue Dashboard"
```

Puis créez un nouveau dépôt sur GitHub et poussez le code:

```bash
git remote add origin https://github.com/VOTRE_NOM/datathon-jaimeMaLangue.git
git branch -M main
git push -u origin main
```

### Étape 2: Connecter à Vercel

1. Allez sur [vercel.com](https://vercel.com) et connectez-vous
2. Cliquez sur **"Add New..."** → **"Project"**
3. Importez votre dépôt GitHub
4. Vercel détectera automatiquement qu'il s'agit d'un site statique
5. Cliquez sur **"Deploy"**

### Étape 3: Configuration (si nécessaire)

Aucune configuration spéciale n'est requise pour ce site statique. Vercel servira automatiquement `index.html` comme page d'accueil.

---

## Option 2: Déploiement via Vercel CLI

### Étape 1: Installer Vercel CLI

```bash
npm install -g vercel
```

### Étape 2: Se connecter à Vercel

```bash
vercel login
```

### Étape 3: Déployer

```bash
cd /Users/kevindegila/Projects/datathon
vercel
```

Suivez les instructions interactives:
- **Set up and deploy?** → Yes
- **Which scope?** → Votre compte
- **Link to existing project?** → No
- **Project name?** → datathon-jaimeMaLangue
- **Directory with your code?** → ./

### Étape 4: Déployer en production

```bash
vercel --prod
```

---

## Fichiers à inclure

Assurez-vous que ces fichiers sont présents:

```
datathon/
├── index.html      ✅ Page principale
├── styles.css      ✅ Styles
├── app.js          ✅ JavaScript
├── data.json       ✅ Données des 720+
├── all_users.json  ✅ Données de tous les utilisateurs
└── process_data.py ❌ (optionnel - pour régénérer les données)
```

## Fichier .gitignore (recommandé)

Créez un fichier `.gitignore`:

```
# Fichiers Excel (trop volumineux)
*.xlsx

# Fichiers temporaires
~$*
.DS_Store

# Python
__pycache__/
*.pyc
```

## Après le déploiement

Vercel vous fournira une URL comme:
- `https://datathon-jaimeMaLangue.vercel.app`

Vous pouvez aussi configurer un domaine personnalisé dans les paramètres du projet Vercel.

## Mises à jour

Pour mettre à jour le site après des modifications:

**Via GitHub:** Poussez simplement vers la branche `main` - Vercel redéploiera automatiquement.

**Via CLI:**
```bash
vercel --prod
```
