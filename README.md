<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
</p>

<h1 align="center">ToDo Pro</h1>

<p align="center">
  <strong>Application de gestion de tâches avancée</strong><br>
  Organisez. Priorisez. Accomplissez.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-7c5cfc?style=flat-square" />
  <img src="https://img.shields.io/badge/license-MIT-00d4aa?style=flat-square" />
  <img src="https://img.shields.io/badge/status-stable-success?style=flat-square" />
</p>

---

## 📖 Description

**ToDo Pro** est une application web moderne de gestion de tâches conçue pour aller bien au-delà du simple to-do basique. Elle offre un système complet de priorités, de deadlines, de filtres dynamiques et de drag & drop, le tout dans une interface au design **glassmorphism** premium avec support dark/light mode.

> Projet universitaire — développé en **HTML / CSS / JavaScript** pur (aucun framework).

---

## ✨ Fonctionnalités

| Fonctionnalité | Description |
|---|---|
| 🎯 **Priorités** | Trois niveaux : Haute 🔴, Moyenne 🟡, Basse 🟢 avec indicateurs visuels |
| 📅 **Deadlines** | Sélection de date avec détection automatique des retards et tâches du jour |
| 🔍 **Filtres dynamiques** | Par statut (toutes, en cours, terminées, en retard) et par priorité |
| 🌙 **Dark / Light Mode** | Basculement fluide entre thèmes avec sauvegarde de la préférence |
| 🔥 **Drag & Drop** | Réorganisation des tâches par glisser-déposer |
| 🏷️ **Catégories** | Général, Travail, Études, Personnel |
| 📊 **Statistiques** | Compteurs animés + barre de progression en temps réel |
| ✏️ **Édition modale** | Modification complète des tâches via un modal élégant |
| 🔔 **Notifications Toast** | Feedback visuel sur chaque action utilisateur |
| 🔤 **Tri multi-critères** | Par date, priorité, deadline ou ordre alphabétique |
| 🔎 **Recherche** | Recherche instantanée avec debounce |
| 💾 **Persistance** | Sauvegarde automatique dans `localStorage` |
| 📱 **Responsive** | Interface adaptée mobile, tablette et desktop |

---

## 🛠️ Technologies

- **HTML5** — Structure sémantique (`header`, `section`, `footer`, `form`)
- **CSS3** — Variables CSS, Flexbox, Grid, animations, `backdrop-filter`, media queries
- **JavaScript ES6+** — Manipulation DOM avancée, `localStorage`, Event delegation, Drag & Drop API

### Concepts JS mis en œuvre

```
├── Manipulation DOM avancée (createElement, classList, dataset, innerHTML)
├── Event delegation (un seul listener sur le parent)
├── localStorage (JSON.parse / JSON.stringify)
├── Drag & Drop API natif (dragstart, dragover, drop...)
├── Debounce (recherche en temps réel optimisée)
├── requestAnimationFrame (animation des compteurs)
├── Template literals (rendu dynamique du HTML)
└── Fonctions utilitaires (generateId, formatDate, escapeHTML...)
```

---

## 🚀 Installation & Utilisation

### Prérequis
- Un navigateur web moderne (Chrome, Firefox, Edge, Safari)
- Aucune dépendance, aucun serveur requis

### Lancer le projet

```bash
# 1. Cloner le dépôt
git clone https://github.com/Ahmedbrg/ToDo-Pro.git

# 2. Ouvrir dans le navigateur
# Double-cliquer sur index.html
# ou utiliser Live Server dans VS Code
```

> 💡 **Astuce** : utilisez l'extension [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) dans VS Code pour un rechargement automatique.

---

## 📁 Structure du projet

```
ToDo-Pro/
├── index.html      # Structure HTML de l'application
├── style.css       # Styles avec thèmes dark/light et animations
├── app.js          # Logique JavaScript (DOM, localStorage, drag & drop)
└── README.md       # Documentation du projet
```

---

## 🎨 Design

L'application utilise un design **glassmorphism** moderne :

- 🌌 **Arrière-plan animé** avec des orbes flottants
- 🪟 **Effets de verre** (`backdrop-filter: blur`) sur les cartes
- 🎨 **Palette harmonieuse** : violet (`#7c5cfc`), cyan (`#00d4aa`), rouge (`#ff4d6a`)
- ✨ **Micro-animations** : hover, slide-in/out, compteurs, bounce
- 🔤 **Typographie** : [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts)

---

## 📸 Aperçu

### Dark Mode
> Interface principale avec le thème sombre par défaut, orbes animés en arrière-plan et cartes glassmorphism.

### Light Mode
> Basculez avec le toggle ☀️/🌙 en haut à droite — la préférence est sauvegardée automatiquement.

---

## 📝 Guide d'utilisation

1. **Ajouter une tâche** — Remplissez le champ texte, choisissez priorité/deadline/catégorie, puis cliquez sur `+ Ajouter`
2. **Compléter une tâche** — Cliquez sur la checkbox à gauche de la tâche
3. **Modifier une tâche** — Survolez la tâche et cliquez sur ✏️
4. **Supprimer une tâche** — Survolez la tâche et cliquez sur 🗑️
5. **Filtrer** — Utilisez les boutons de filtre par statut ou par priorité
6. **Rechercher** — Tapez dans la barre de recherche pour filtrer instantanément
7. **Trier** — Sélectionnez un critère de tri dans le menu déroulant
8. **Réorganiser** — Glissez-déposez les tâches pour changer leur ordre
9. **Actions en masse** — Supprimez toutes les terminées ou terminez tout d'un coup

---

## 👤 Auteur

**Ahmed Berguiga**
- GitHub : [@Ahmedbrg](https://github.com/Ahmedbrg)

---

## 📄 Licence

Ce projet est sous licence [MIT](https://opensource.org/licenses/MIT) — libre d'utilisation, de modification et de distribution.

---

<p align="center">
  <sub>Fait avec ❤️ pour un projet universitaire — 2026</sub>
</p>
