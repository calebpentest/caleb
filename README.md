# 🛡️ Cyber Threat Reporting Platform

Une plateforme sécurisée et conviviale permettant aux victimes, chercheurs en cybersécurité et au grand public de signaler des arnaques numériques et des acteurs malveillants. La plateforme inclut également un blog riche et actualisable pour partager du contenu éducatif et d'enquête.

## 🌟 Fonctionnalités

### 🏠 Page d'accueil
- Page d'atterrissage professionnelle présentant la mission de la plateforme
- Appel à l'action clair pour signaler des arnaques ou des menaces
- Lien vers la section blog
- Présentation des rapports récents et articles tendance

### 📝 Signalement de menaces
- Formulaire interactif pour soumettre des détails d'arnaques ou d'incidents malveillants
- Sélecteur de catégories (phishing, malware, usurpation d'identité, etc.)
- Option de téléchargement d'images, vidéos ou captures d'écran comme preuves
- Option de soumission anonyme
- Métadonnées optionnelles (localisation, contexte)

### 📰 Section Blog
- Zone de contenu dynamique pour publier des articles détaillés
- Éditeur de publication avancé avec formatage de texte et insertion d'images
- Support pour coller des liens vers des médias qui se convertissent automatiquement
- Système de tags et organisation du contenu

### 👥 Dashboard Admin
- Section privée pour les administrateurs et contributeurs de confiance
- Révision, édition, approbation ou suppression des rapports soumis
- Gestion du contenu du blog
- Surveillance des activités suspectes sur la plateforme

### 🔍 Archive des menaces et recherche
- Base de données structurée et filtrable de tous les rapports soumis
- Recherche et navigation dans les arnaques passées
- Filtrage par date, catégorie ou mots-clés

### 📚 Ressources éducatives
- Guides pratiques et matériels éducatifs
- Conseils pour éviter les arnaques et sécuriser les actifs numériques
- Tutorials sur l'hygiène de cybersécurité de base

### 🗂️ Page Projets
- Espace dédié pour présenter des outils de cybersécurité et projets de recherche
- Support pour médias (captures d'écran, vidéos de démonstration)
- Téléchargement de fichiers (ZIP, PDFs, scripts)
- Système de tags et catégories

## 🌍 Support multilingue

La plateforme supporte 4 langues :
- 🇫🇷 Français (FR)
- 🇬🇧 Anglais (EN)  
- 🇪🇸 Espagnol (ES)
- 🇵🇹 Portugais (PT)

## 🏗️ Architecture technique

### Backend
- **Node.js** avec Express.js
- **MongoDB** avec Mongoose ODM
- **JWT** pour l'authentification
- **bcryptjs** pour le hashage des mots de passe
- **Multer** pour l'upload de fichiers
- **i18n** pour l'internationalisation
- **Winston** pour les logs
- **Helmet** et autres middlewares de sécurité

### Frontend
- **HTML5/CSS3/JavaScript** 
- **Responsive Design**
- **Multi-langues** avec changement dynamique
- **Interface moderne** et intuitive

### Base de données
- **MongoDB** avec les collections :
  - Users (utilisateurs)
  - Reports (rapports de menaces)
  - BlogPosts (articles de blog)
  - Projects (projets partagés)

## 🚀 Installation et démarrage

### Prérequis
- Node.js >= 18.0.0
- MongoDB >= 5.0
- npm >= 9.0.0

### Installation locale

1. **Cloner le projet**
   ```bash
   git clone <repository-url>
   cd cyber-threat-platform
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configuration**
   ```bash
   cp .env.example .env
   # Éditer le fichier .env avec vos paramètres
   ```

4. **Démarrer MongoDB**
   ```bash
   # Assurer que MongoDB est en cours d'exécution
   mongod
   ```

5. **Démarrer l'application**
   ```bash
   # Développement
   npm run dev

   # Production
   npm start
   ```

### Installation avec Docker

1. **Construire et démarrer**
   ```bash
   docker-compose up -d
   ```

2. **Accéder à l'application**
   - Frontend: http://localhost:3000
   - API: http://localhost:3000/api
   - MongoDB: localhost:27017

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/logout` - Déconnexion
- `GET /api/auth/profile` - Profil utilisateur
- `PUT /api/auth/profile` - Mise à jour profil
- `POST /api/auth/forgot-password` - Oubli de mot de passe
- `POST /api/auth/reset-password` - Réinitialisation mot de passe

### Reports
- `GET /api/reports` - Liste des rapports
- `POST /api/reports` - Créer un rapport
- `GET /api/reports/:slug` - Détails d'un rapport
- `PUT /api/reports/:id/like` - Aimer un rapport
- `POST /api/reports/:id/comment` - Commenter un rapport

### Blog
- `GET /api/blog` - Liste des articles
- `GET /api/blog/:slug` - Détails d'un article
- `POST /api/blog` - Créer un article (admin)
- `PUT /api/blog/:id` - Modifier un article (admin)
- `DELETE /api/blog/:id` - Supprimer un article (admin)

### Projects
- `GET /api/projects` - Liste des projets
- `GET /api/projects/:slug` - Détails d'un projet
- `POST /api/projects` - Créer un projet (utilisateur connecté)
- `PUT /api/projects/:id` - Modifier un projet (propriétaire)

### Admin
- `GET /api/admin/dashboard` - Statistiques dashboard
- `GET /api/admin/reports` - Gestion des rapports
- `PUT /api/admin/reports/:id/moderate` - Modérer un rapport
- `GET /api/admin/users` - Gestion des utilisateurs

## 🔒 Sécurité

### Mesures de sécurité implémentées
- **Authentification JWT** avec expiration
- **Hashage des mots de passe** avec bcrypt
- **Rate limiting** pour prévenir les attaques
- **Validation des données** avec express-validator  
- **Sanitisation** des entrées utilisateur
- **Headers de sécurité** avec Helmet
- **CORS** configuré
- **Tentatives de connexion limitées** avec verrouillage de compte

### Variables d'environnement
```env
MONGODB_URI=mongodb://localhost:27017/cyber-threat-platform
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123456
PORT=3000
NODE_ENV=development
```

## 🧪 Tests

```bash
# Exécuter les tests
npm test

# Tests avec couverture
npm run test:coverage

# Tests en mode watch
npm run test:watch
```

## 📦 Déploiement

### Déploiement Docker
```bash
# Build
npm run docker:build

# Run
npm run docker:run
```

### Variables d'environnement de production
- Changer `JWT_SECRET` avec une clé forte
- Configurer `MONGODB_URI` pour votre base de données de production
- Définir `NODE_ENV=production`
- Configurer les paramètres email pour l'envoi d'emails

## 🤝 Contribution

1. Fork le projet
2. Créer une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👥 Support

Pour obtenir de l'aide ou signaler des bugs :
- Ouvrir une issue sur GitHub
- Contacter l'équipe via email
- Consulter la documentation

## 🚧 Roadmap

### Fonctionnalités futures
- [ ] Carte publique des origines des rapports
- [ ] Newsletter pour les nouvelles menaces
- [ ] Extension de navigateur pour alerter sur les domaines flaggés
- [ ] Intégration avec les bases de données de cybersécurité publiques
- [ ] API mobile avec applications iOS/Android
- [ ] Système de notification en temps réel
- [ ] Intégration avec des services de threat intelligence

---

**🛡️ Ensemble, protégeons le cyberespace !**
