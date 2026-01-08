# Bibliothèque d'Alexandrie - Frontend

Interface moderne inspirée de la légendaire Bibliothèque d'Alexandrie, conçue pour gérer une collection de livres avec élégance et sophistication.

## 🎨 Thème Alexandrie

L'interface capture l'essence de l'ancienne bibliothèque avec :
- **Couleurs terreuses** : Tons chauds inspirés du sable et de la pierre
- **Police élégante** : Cinzel pour les titres, Lato pour le contenu
- **Éléments architecturaux** : Colonnes, arches et motifs anciens
- **Ambiance antique** : Parchemins virtuels et éclairage tamisé

## 🚀 Démarrage Rapide

### Prérequis
- Node.js (version 18+)
- npm ou yarn
- Backend Spring Boot en cours d'exécution (voir `../backend/README-SERVICES.md`)

### Installation
```bash
# Installer les dépendances
npm install

# Lancer l'application en mode développement
npm start
```

L'application sera disponible sur `http://localhost:4200`

### Construction pour la production
```bash
npm run build
```

## 📚 Fonctionnalités

### 🏛️ Page d'Accueil
- Présentation élégante de la bibliothèque
- Statistiques en temps réel
- Livres vedettes
- Citation inspirante sur un parchemin virtuel

### 📖 Catalogue des Livres
- Recherche avancée par titre, auteur, ISBN
- Filtres par catégorie et disponibilité
- Vue détaillée des livres avec couverture
- Pagination et tri intelligent

### 👥 Gestion des Utilisateurs
- Liste des membres avec avatars
- Ajout/Modification/Suppression d'utilisateurs
- Recherche et filtres par statut
- Gestion des informations de contact

### 📚 Système d'Emprunts
- Interface moderne pour la gestion des prêts
- Suivi des retards et retours
- Statistiques des emprunts
- (Fonctionnalité en cours de développement complet)

## 🛠️ Architecture Technique

### Technologies Utilisées
- **Angular 21** - Framework moderne et performant
- **Angular Material** - Composants UI élégants
- **SCSS** - Styling avancé avec variables thématiques
- **TypeScript** - Sécurité des types
- **RxJS** - Programmation réactive

### Structure du Projet
```
src/
├── app/
│   ├── pages/           # Pages principales
│   │   ├── home/       # Page d'accueil
│   │   ├── books/      # Catalogue des livres
│   │   ├── users/      # Gestion utilisateurs
│   │   └── loans/      # Système d'emprunts
│   ├── services/       # Services API
│   └── shared/         # Composants partagés
├── assets/             # Images et ressources
└── styles.scss        # Styles globaux
```

### Service API
Le service `ApiService` gère toutes les communications avec le backend Spring Boot :
- Gestion des livres (CRUD complet)
- Gestion des utilisateurs
- Intégration avec les microservices

## 🎨 Personnalisation du Thème

Le thème Alexandrie est entièrement personnalisable via les variables SCSS dans `styles.scss` :

```scss
$alexandria-primary: #8B4513;     // Couleur principale (marron)
$alexandria-secondary: #DAA520;   // Couleur secondaire (doré)
$alexandria-accent: #CD853F;      // Couleur d'accent (peru)
$alexandria-background: #F5F5DC;  // Fond (beige antique)
```

## 🔌 Connexion Backend

L'application se connecte aux services suivants :
- **API Gateway** : `http://localhost:8080/api`
- **Book Service** : Gestion du catalogue
- **User Service** : Gestion des utilisateurs
- **Loan Service** : Gestion des emprunts

Assurez-vous que tous les services backend sont démarrés avant de lancer le frontend.

## 📱 Responsive Design

L'interface s'adapte parfaitement à tous les appareils :
- **Desktop** : Interface complète avec toutes les fonctionnalités
- **Tablette** : Layout optimisé pour écrans moyens
- **Mobile** : Navigation simplifiée et contenu adapté

## 🤝 Contribution

Pour contribuer au développement :
1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit les changements (`git commit -am 'Ajoute nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Créer une Pull Request

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier LICENSE pour plus de détails.

---

*"La connaissance est le trésor le plus précieux, et la bibliothèque en est le gardien."*
— Bibliothèque d'Alexandrie
