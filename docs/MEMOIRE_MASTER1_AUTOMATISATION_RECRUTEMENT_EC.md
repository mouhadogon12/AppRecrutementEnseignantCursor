# MINI-MÉMOIRE DE MASTER 1

---

## PAGE DE GARDE

**RÉPUBLIQUE DU SENEGAL**  
*Un Peuple — Un But — Une Foi*

**MINISTÈRE DE L’ENSEIGNEMENT SUPÉRIEUR, DE LA RECHERCHE ET DE L’INNOVATION**

**UNIVERSITÉ ASSANE SECK DE ZIGUINCHOR**

---

**UFR :** SCIENCES ET TECHNOLOGIES  
**DÉPARTEMENT :** INFORMATIQUE  
**FILIÈRE :** INGÉNIERIE INFORMATIQUE  
**NIVEAU :** Master 1

---

**PROJET DE FIN DE MASTER 1**

**SUJET :**  
**AUTOMATISATION DE LA GESTION DES RECRUTEMENTS D’ENSEIGNANTS-CHERCHEURS**

---

**Présenté par :** Mouhamed KONÉ

**Président du jury :** _________________________________

**Membres du jury :**  

1. _________________________________
2. _________________________________
3. _________________________________
4. _________________________________

**Encadrant :** Dr S. DIAGNE

**Année scolaire :** 2024 – 2025

---

## DÉDICACE

À mes parents et à ma famille, pour leur soutien et leurs sacrifices.  
À l’ensemble du corps professoral du département d’Informatique de l’UASZ, pour la qualité de l’encadrement.

---

## REMERCIEMENTS

Je tiens à exprimer ma profonde gratitude à **Dr S. DIAGNE**, mon encadrant, pour ses conseils, sa disponibilité et la rigueur qu’il a su m’imprimer tout au long de ce travail.

Mes remerciements s’adressent également à l’**Université Assane Seck de Ziguinchor**, à la direction de l’**UFR Sciences et Technologies** et au **département d’Informatique**, pour les moyens mis à disposition.

Je remercie enfin les enseignants et étudiants ayant participé aux échanges autour des besoins métier, ainsi que toute personne ayant contribué, de près ou de loin, à la réalisation de ce projet.

---

## RÉSUMÉ

Le recrutement des enseignants-chercheurs à l’Université Assane Seck de Ziguinchor (UASZ) repose encore largement sur des procédures manuelles : diffusion d’appels à candidatures, collecte de dossiers papier ou par courriel, évaluation hétérogène et suivi difficile des décisions. Ces pratiques génèrent des retards, des pertes d’information et un manque de traçabilité.

Ce mini-mémoire présente la conception et la réalisation d’une **plateforme web full stack** visant à **automatiser** ce processus. L’architecture retenue sépare une **API REST** développée avec **Laravel 12** et **Laravel Sanctum**, et une **interface utilisateur** en **React 19** (Vite). Le système distingue trois profils — **candidat**, **enseignant** et **chef de département** — et couvre l’ensemble du cycle : création des campagnes, dépôt de candidatures, évaluation des dossiers, grilles d’entretien, présélection, décision finale, dépôt de pièces PDF et notifications par courriel asynchrones.

Les résultats obtenus montrent qu’une solution numérique intégrée améliore la **transparence**, la **rapidité de traitement** et la **traçabilité** des décisions, tout en restant adaptable aux règles internes de l’établissement.

**Mots-clés :** recrutement, enseignants-chercheurs, automatisation, Laravel, React, API REST, gestion de candidatures, UASZ.

---

## ABSTRACT

Faculty recruitment at Assane Seck University of Ziguinchor (UASZ) still relies heavily on manual procedures: call for applications, paper or e-mail submissions, inconsistent evaluation, and poor traceability of final decisions. This Master 1 project report describes the design and implementation of a **full-stack web platform** to automate the process. The solution combines a **Laravel 12 REST API** with **Sanctum authentication** and a **React 19** single-page application. Three roles — **candidate**, **teacher**, and **department head** — support the full workflow: campaigns, applications, document upload, scoring, interviews, preselection, final decision, and queued e-mail notifications. The platform improves transparency, processing speed, and auditability while aligning with institutional recruitment rules.

**Keywords:** recruitment, faculty, automation, Laravel, React, REST API, UASZ.

---

## TABLE DES MATIÈRES

1. [Introduction générale](#1-introduction-générale)
2. [Contexte et problématique](#2-contexte-et-problématique)
3. [État de l’art et analyse des besoins](#3-état-de-lart-et-analyse-des-besoins)
4. [Conception du système](#4-conception-du-système)
5. [Réalisation technique](#5-réalisation-technique)
6. [Présentation fonctionnelle](#6-présentation-fonctionnelle)
7. [Tests, validation et déploiement](#7-tests-validation-et-déploiement)
8. [Discussion, limites et perspectives](#8-discussion-limites-et-perspectives)
9. [Conclusion générale](#9-conclusion-générale)
10. [Bibliographie et webographie](#10-bibliographie-et-webographie)
11. [Annexes](#11-annexes)

---

## LISTE DES FIGURES


| N°       | Intitulé                                   |
| -------- | ------------------------------------------ |
| Figure 1 | Architecture générale client / serveur     |
| Figure 2 | Diagramme de cas d’utilisation simplifié   |
| Figure 3 | Modèle entité-association (schéma logique) |
| Figure 4 | Workflow du recrutement                    |
| Figure 5 | Maquette logique de l’interface candidat   |


*Les figures sont décrites textuellement dans le corps du document ; des schémas peuvent être générés à partir des descriptions des annexes.*

---

## LISTE DES TABLEAUX


| N°        | Intitulé                                  |
| --------- | ----------------------------------------- |
| Tableau 1 | Comparaison processus manuel / automatisé |
| Tableau 2 | Acteurs et permissions                    |
| Tableau 3 | Statuts d’une candidature                 |
| Tableau 4 | Endpoints API principaux                  |
| Tableau 5 | Comptes de démonstration                  |


---

# 1. INTRODUCTION GÉNÉRALE

## 1.1 Présentation du sujet

L’enseignement supérieur au Sénégal connaît une croissance soutenue des effectifs étudiants et une exigence accrue de qualité de la recherche. Les établissements publics, dont l’**Université Assane Seck de Ziguinchor**, doivent recruter régulièrement des **enseignants-chercheurs** (EC) pour renforcer leurs départements, couvrir de nouvelles filières et maintenir l’accreditation des programmes.

Le présent travail s’inscrit dans le cadre du **projet de fin de Master 1** en **Ingénierie Informatique** et porte sur l’**automatisation de la gestion des recrutements d’enseignants-chercheurs** à l’UASZ. Il vise à concevoir et implémenter une application web permettant de digitaliser l’intégralité ou la quasi-totalité du circuit administratif et pédagogique lié à ces recrutements.

## 1.2 Objectifs du travail

**Objectif général :** concevoir et développer une plateforme numérique centralisée pour la gestion des campagnes de recrutement des enseignants-chercheurs.

**Objectifs spécifiques :**

1. Analyser le processus actuel et identifier les dysfonctionnements.
2. Spécifier les besoins fonctionnels et non fonctionnels des acteurs.
3. Proposer une architecture logicielle adaptée (API + interface web).
4. Implémenter les modules de gestion des campagnes, candidatures, évaluations et documents.
5. Intégrer des mécanismes de notification et de relance automatique.
6. Documenter l’installation, l’utilisation et les perspectives d’évolution.

## 1.3 Intérêt du projet

L’intérêt est **scientifique** (application des méthodes d’ingénierie logicielle), **organisationnel** (gain de temps pour les services RH et les départements) et **social** (équité et transparence vis-à-vis des candidats). La solution développée constitue une base réutilisable pour d’autres campagnes ou d’autres établissements partageant des processus similaires.

## 1.4 Méthodologie

La démarche suit un cycle inspiré du **cycle en V** et des pratiques **agiles** :

- recueil du besoin auprès du contexte universitaire ;
- spécification fonctionnelle ;
- conception (modèle de données, API, interfaces) ;
- développement itératif (backend puis frontend) ;
- tests manuels et validation par scénarios métier ;
- rédaction du présent rapport.

## 1.5 Plan du document

Le chapitre 2 situe le contexte institutionnel et la problématique. Le chapitre 3 présente l’analyse des besoins. Le chapitre 4 détaille la conception. Le chapitre 5 expose la réalisation technique. Le chapitre 6 décrit les fonctionnalités côté utilisateur. Les chapitres 7 à 9 traitent validation, limites et conclusion.

---

# 2. CONTEXTE ET PROBLÉMATIQUE

## 2.1 Contexte institutionnel

L’**Université Assane Seck de Ziguinchor** (UASZ) est un établissement public d’enseignement supérieur situé dans la région de Ziguinchor. Elle dépend du Ministère de l’Enseignement supérieur, de la Recherche et de l’Innovation de la République du Sénégal. L’organisation académique repose sur des **UFR** (Unités de Formation et de Recherche), des **départements** et des **filières**.

Le recrutement des enseignants-chercheurs est une mission récurrente des départements et de la direction des ressources humaines. Il s’accompagne habituellement :

- d’un **appel à candidatures** officiel (affichage, site web, courriel) ;
- d’un **dépôt de dossier** (CV, diplômes, publications, attestations) ;
- d’une **phase d’évaluation** par un collège de spécialistes ;
- d’**entretiens** devant jury ;
- d’une **décision finale** (retention ou rejet) communiquée aux candidats.

## 2.2 Processus manuel actuel

Dans de nombreux cas, ce processus reste **partiellement ou totalement manuel** :


| Étape                  | Pratique courante                | Limites                                     |
| ---------------------- | -------------------------------- | ------------------------------------------- |
| Publication de l’appel | Affiche PDF, courriel groupé     | Diffusion hétérogène, pas de centralisation |
| Dépôt                  | Papier, USB, pièces jointes mail | Formats variés, doublons, pertes            |
| Instruction            | Classeurs, tableurs Excel        | Erreurs, versions multiples                 |
| Évaluation             | Notes sur papier                 | Difficile à consolider                      |
| Décision               | Courriel ou courrier             | Peu de traçabilité                          |


**Tableau 1 — Synthèse des écarts entre processus manuel et cible automatisée**


| Critère            | Manuel    | Plateforme proposée                 |
| ------------------ | --------- | ----------------------------------- |
| Centralisation     | Non       | Oui (base unique)                   |
| Traçabilité        | Faible    | Historique statuts + logs mails     |
| Accès distant      | Limité    | Oui (navigateur)                    |
| Contrôle des dates | Manuel    | Dates d’ouverture / clôture         |
| Multi-évaluateurs  | Complexe  | Grilles d’entretien multiples       |
| Relances           | Manuelles | Commande planifiée + file d’attente |


## 2.3 Problématique

**Comment concevoir et mettre en œuvre un système d’information web permettant d’automatiser et de sécuriser la gestion des recrutements d’enseignants-chercheurs à l’UASZ, tout en respectant les rôles métier (candidat, enseignant, chef de département) et les contraintes de traçabilité institutionnelle ?**

## 2.4 Hypothèses de travail

- Les acteurs disposent d’un accès Internet et d’un navigateur récent.
- Un serveur peut héberger l’API et la base de données en production.
- Les règles de confidentialité des dossiers peuvent être assurées par authentification et contrôle d’accès par rôle.
- Les notifications par courriel restent un canal institutionnel acceptable.

## 2.5 Périmètre et hors périmètre

**Inclus :** campagnes, candidatures, PDF, évaluations, entretiens, présélection, décision finale, statistiques, e-mails asynchrones, relances.

**Exclus (évolutions futures) :** signature électronique qualifiée, interfaçage SIRH national, paiement de frais de dossier, module de planification physique des salles d’entretien, application mobile native.

---

# 3. ÉTAT DE L’ART ET ANALYSE DES BESOINS

## 3.1 Solutions existantes

Plusieurs familles de solutions existent sur le marché et dans le monde académique :

1. **ATS (Applicant Tracking Systems)** — logiciels RH généralistes (Workday, SAP SuccessFactors, etc.) : puissants mais coûteux et peu adaptés aux spécificités universitaires sénégalaises.
2. **Portails ministériels** — certains ministères centralisent les concours ; l’UASZ peut avoir des besoins locaux non couverts.
3. **Développements sur mesure** — nombre d’universités africaines développent des outils internes en PHP/Java ; peu de standardisation.

Notre projet choisit un **développement sur mesure léger**, fondé sur des frameworks open source éprouvés (**Laravel**, **React**), pour un coût de déploiement maîtrisé et une adaptabilité maximale.

## 3.2 Analyse des acteurs

**Tableau 2 — Acteurs et permissions principales**


| Acteur                  | Description                        | Actions clés                                                          |
| ----------------------- | ---------------------------------- | --------------------------------------------------------------------- |
| **Candidat**            | Personne postulant à un poste d’EC | Créer / modifier sa candidature, déposer des PDF, consulter le statut |
| **Enseignant**          | Membre du jury / évaluateur        | Consulter les dossiers, noter, saisir grilles d’entretien             |
| **Chef de département** | Responsable de la campagne         | Créer les appels, présélectionner, décider, piloter les statistiques  |


## 3.3 Besoins fonctionnels

### BF1 — Authentification et profils

- Inscription et connexion sécurisées.
- Attribution d’un rôle à chaque utilisateur.
- Session persistante via jeton API (Bearer).

### BF2 — Gestion des campagnes (appels à candidatures)

- Création par le chef : titre, description, dates d’ouverture et de clôture, statut (`planifié`, `ouvert`, `clôturé`).
- Consultation par tous les utilisateurs authentifiés.
- Modification et suppression (si aucune candidature rattachée).

### BF3 — Dépôt de candidature

- Formulaire académique : diplômes, années d’enseignement, publications, polyvalence, réseau.
- Enregistrement en **brouillon** ou **soumis**.
- Une candidature par couple (campagne, candidat).
- Contrôle des dates et du statut `ouvert`.

### BF4 — Documents PDF

- Upload par type : CV, doctorat, HDR, articles, autre.
- Multi-fichiers par type (jusqu’à 30 par requête).
- Téléchargement authentifié.

### BF5 — Évaluation du dossier

- Note de présélection (0–100), commentaire.
- Statut dossier : complet / incomplet (enseignant) ; présélection et au-delà (chef).

### BF6 — Entretiens

- Grille : enseignement, recherche, communication (0–20).
- Plusieurs fiches par candidature (un enseignant = une fiche).
- Moyenne automatique → score d’entretien.

### BF7 — Décision finale

- Chef : retenu / non retenu.
- Notification candidat par e-mail.

### BF8 — Tableau de bord et filtres

- Statistiques agrégées pour le staff.
- Filtres : campagne, statut, scores, recherche texte, tri.

### BF9 — Notifications et relances

- E-mails de présélection et de résultat (file d’attente).
- Relances brouillons et présélectionnés sans entretien (tâche planifiée).

## 3.4 Besoins non fonctionnels


| Code | Exigence                                                                   |
| ---- | -------------------------------------------------------------------------- |
| NFR1 | **Sécurité** : HTTPS en production, mots de passe hashés, API authentifiée |
| NFR2 | **Performance** : réponses API < 2 s pour listes courantes                 |
| NFR3 | **Maintenabilité** : séparation backend / frontend, code structuré         |
| NFR4 | **Extensibilité** : ajout de statuts, champs, rôles sans refonte totale    |
| NFR5 | **Utilisabilité** : interface en français, charte visuelle UASZ            |
| NFR6 | **Traçabilité** : journal `notification_logs`                              |


## 3.5 Contraintes techniques

- Backend : PHP 8.2+, Laravel 12.
- Frontend : React 19, Vite 8.
- Base de données : SQLite (dev) ou MySQL/PostgreSQL (production).
- File d’attente : driver `database` pour les e-mails.

---

# 4. CONCEPTION DU SYSTÈME

## 4.1 Architecture générale

**Figure 1 — Architecture client / serveur**

```
┌─────────────────┐         HTTPS / JSON          ┌──────────────────────────┐
│  Navigateur     │  ◄──────────────────────────► │  API Laravel (Sanctum)   │
│  React (Vite)   │         Bearer Token          │  Contrôleurs, Jobs, Mail │
└─────────────────┘                               └────────────┬─────────────┘
                                                               │
                                                               ▼
                                                    ┌──────────────────────┐
                                                    │  Base de données     │
                                                    │  + storage (PDF)     │
                                                    └──────────────────────┘
                                                               │
                                                               ▼
                                                    ┌──────────────────────┐
                                                    │  Worker queue:work   │
                                                    │  SMTP / logs         │
                                                    └──────────────────────┘
```

Le frontend est une **SPA** (Single Page Application) : après connexion, toutes les interactions passent par l’API REST. Cette séparation permet d’envisager ultérieurement une application mobile consommant la même API.

## 4.2 Diagramme de cas d’utilisation (simplifié)

**Figure 2 — Cas d’utilisation**

- **Candidat** : S’authentifier, Choisir une campagne, Déposer candidature, Téléverser PDF, Consulter statut.
- **Enseignant** : S’authentifier, Filtrer candidatures, Évaluer dossier, Saisir entretien.
- **Chef** : (actions enseignant) + Gérer campagnes, Présélectionner, Finaliser décision, Consulter statistiques.

## 4.3 Modèle de données

**Figure 3 — Entités principales**

```
users ─────┬────< applications >────┬──── campaigns
           │                        │
           │                        ├──< interviews >──── users (evaluator)
           │                        │
           │                        └──< application_documents
           │
           └──< notification_logs
```

### Table `users`

- `name`, `email`, `password`, `role` (enum), `department` (optionnel).

### Table `campaigns`

- `title`, `description`, `open_date`, `close_date`, `status` (`planned`, `open`, `closed`).

### Table `applications`

- Clés étrangères `campaign_id`, `candidate_id` (unique ensemble).
- Champs académiques et scores : `preselection_score`, `interview_score`, `final_score`, etc.
- `status` : voir tableau 3.

**Tableau 3 — Statuts d’une candidature**


| Statut        | Signification                           |
| ------------- | --------------------------------------- |
| `draft`       | Brouillon, modifiable par le candidat   |
| `submitted`   | Dossier soumis au jury                  |
| `complete`    | Dossier administratif complet           |
| `incomplete`  | Pièces manquantes                       |
| `preselected` | Présélectionné pour entretien           |
| `interviewed` | Entretien(s) saisi(s), moyenne calculée |
| `selected`    | Retenu                                  |
| `rejected`    | Non retenu                              |


### Table `interviews`

- Scores par critère, `evaluator_id`, lien `application_id`.

### Table `application_documents`

- Métadonnées fichier PDF stocké sur disque.

### Table `notification_logs`

- Historique des envois (sujet, message, date).

## 4.4 Workflow métier

**Figure 4 — Workflow du recrutement**

```
[Chef crée campagne OPEN]
        │
        ▼
[Candidat : formulaire + PDF] ──► draft / submitted
        │
        ▼
[Enseignant/Chef : évaluation dossier] ──► complete / incomplete
        │
        ▼
[Chef : présélection] ──► preselected (+ e-mail async)
        │
        ▼
[Enseignant/Chef : grilles entretien] ──► interviewed (moyenne auto)
        │
        ▼
[Chef : finalize] ──► selected / rejected (+ e-mail async)
```

## 4.5 Conception de l’API REST

Principe : ressources nommées, verbes HTTP standards, réponses JSON, code HTTP explicites (401, 403, 422).

**Tableau 4 — Endpoints API principaux**


| Méthode             | URI                                               | Rôle         | Description       |
| ------------------- | ------------------------------------------------- | ------------ | ----------------- |
| POST                | `/api/register`                                   | Public       | Inscription       |
| POST                | `/api/login`                                      | Public       | Connexion → token |
| GET                 | `/api/me`                                         | Auth         | Profil            |
| GET/POST/PUT/DELETE | `/api/campaigns`                                  | Auth / Chef* | Campagnes         |
| GET/POST/PUT/DELETE | `/api/applications`                               | Auth         | Candidatures      |
| POST                | `/api/applications/{id}/documents`                | Candidat*    | Upload PDF        |
| GET                 | `/api/applications/{id}/documents/{doc}/download` | Auth         | Téléchargement    |
| POST                | `/api/interviews`                                 | Staff        | Grille entretien  |
| POST                | `/api/applications/{id}/finalize`                 | Chef         | Décision finale   |
| GET                 | `/api/dashboard/stats`                            | Staff        | Statistiques      |


 Actions sensibles réservées au chef ou au candidat selon la ressource.

## 4.6 Conception de l’interface

L’interface adopte la **charte graphique UASZ** :

- vert institutionnel `#004d33` ;
- vert clair `#76b82a` / `#8cc63f` ;
- fond crème `#fdfbf2`.

Composants React dédiés : authentification split-screen, tableau de bord par rôle, formulaire candidature en sections numérotées, gestion des campagnes pour le chef, cartes dossier avec zone PDF.

---

# 5. RÉALISATION TECHNIQUE

## 5.1 Environnement de développement


| Outil           | Version / rôle              |
| --------------- | --------------------------- |
| PHP             | 8.2+                        |
| Composer        | Gestion dépendances Laravel |
| Laravel         | 12.x                        |
| Laravel Sanctum | 4.x — tokens API            |
| Node.js         | Build frontend              |
| React           | 19.x                        |
| Vite            | 8.x                         |
| Axios           | Client HTTP                 |
| SQLite / MySQL  | Persistance                 |


Structure du dépôt :

```
cursor/
├── backend/          # API Laravel
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   ├── Models/
│   │   ├── Jobs/
│   │   ├── Mail/
│   │   └── Services/CandidateNotifier.php
│   ├── database/migrations/
│   ├── routes/api.php
│   └── config/recruitment.php
├── frontend/         # SPA React
│   └── src/
│       ├── App.jsx
│       └── components/
└── docs/             # Documentation et mémoire
```

## 5.2 Backend — points clés

### Authentification (`AuthController`)

- Hash bcrypt des mots de passe.
- Émission de token Sanctum à la connexion.
- Rôles stockés en base sans table de permissions séparée (contrôles dans les contrôleurs).

### Campagnes (`CampaignController`)

- `ensureChef()` sur create, update, destroy.
- Validation des dates : `close_date >= open_date`.
- `withCount('applications')` pour l’affichage.

### Candidatures (`ApplicationController`)

- Dépôt réservé au candidat.
- Vérification campagne ouverte + fenêtre calendaire.
- Mise à jour des scores et statuts selon le rôle.
- Déclenchement job e-mail à la présélection.

### Documents (`ApplicationDocumentController`)

- Validation MIME PDF, taille max 15 Mo.
- Stockage `storage/app` avec chemin en base.

### Entretiens (`InterviewController`)

- Recalcul de la moyenne `(teaching + research + communication) / 3`.
- Passage automatique au statut `interviewed` si moyenne définie.

### Sélection (`SelectionController`)

- Route `finalize` : chef uniquement, statuts `selected` / `rejected`.

### Jobs et relances

- `SendPreselectionMailJob`, `SendResultMailJob`, `SendRecruitmentReminderJob`.
- Commande `php artisan recruitment:send-reminders` planifiée à 9h (`bootstrap/app.php`).
- Paramètres `.env` : `RECRUITMENT_REMINDER_COOLDOWN_DAYS`, etc.

## 5.3 Frontend — points clés

- État global dans `App.jsx` : token, utilisateur, campagnes, candidatures, filtres.
- `CandidateApplicationForm` : formulaire structuré en 5 blocs.
- `CandidateDossierCard` : suivi et upload PDF.
- `CampaignManager` : CRUD appels à candidatures (chef).
- `DashboardWelcome` + panneau statistiques pour le staff.

Variable d’environnement : `VITE_API_URL=http://127.0.0.1:8000/api`.

## 5.4 Sécurité

- Routes API protégées par middleware `auth:sanctum`.
- Contrôles métier par `abort_if` (403, 422).
- Téléchargement PDF via route authentifiée (pas d’URL publique directe).
- **Limite actuelle :** l’inscription permet de choisir librement le rôle — en production, restreindre la création de comptes `chef` et `enseignant` à un administrateur.

## 5.5 Gestion des fichiers et des e-mails

- PDF : disque `local`, nom original conservé.
- E-mails : templates Blade (`resources/views/mail/`), file `database`, worker obligatoire.
- Journal : table `notification_logs` alimentée après envoi effectif.

---

# 6. PRÉSENTATION FONCTIONNELLE

## 6.1 Page d’authentification

- Présentation institutionnelle (logo UASZ, appel à candidatures).
- Onglets Connexion / Inscription.
- Choix du rôle à l’inscription (démo).

## 6.2 Espace candidat

1. **Déposer ma candidature** — sélection de la campagne, aperçu des dates, saisie du profil académique, choix brouillon / soumission.
2. **Mon dossier** — pour chaque candidature enregistrée : statistiques, dépôt PDF par type, liste des pièces.

## 6.3 Espace enseignant

- Tableau de bord avec indicateurs.
- Filtres avancés sur les candidatures.
- Formulaires d’évaluation dossier et grille d’entretien (si présélectionné).

## 6.4 Espace chef de département

- Toutes les fonctions enseignant.
- **Appels à candidatures** : création, modification, suppression.
- Boutons **Présélectionner**, **Retenir**, **Non retenu**.
- Pilotage des statistiques globales.

## 6.5 Scénario type (démonstration)

**Tableau 5 — Comptes de démonstration (seed)**


| E-mail                                              | Mot de passe | Rôle                |
| --------------------------------------------------- | ------------ | ------------------- |
| [chef@univ.test](mailto:chef@univ.test)             | password123  | Chef de département |
| [enseignant@univ.test](mailto:enseignant@univ.test) | password123  | Enseignant          |
| [candidat@univ.test](mailto:candidat@univ.test)     | password123  | Candidat            |


Séquence de démo :

1. Connexion **chef** → créer une campagne (dates + statut « ouvert »).
2. Connexion **candidat** → déposer candidature + PDF.
3. Connexion **enseignant** → noter le dossier, saisir entretien après présélection.
4. Connexion **chef** → présélectionner, puis finaliser la décision.
5. Vérifier les logs / boîte mail si `queue:work` et SMTP configurés.

---

# 7. TESTS, VALIDATION ET DÉPLOIEMENT

## 7.1 Stratégie de test

Les tests réalisés sont principalement **fonctionnels manuels** selon des scénarios métier :


| ID  | Scénario                                 | Résultat attendu   |
| --- | ---------------------------------------- | ------------------ |
| T1  | Candidat dépose hors période             | Erreur 422         |
| T2  | Candidat dépose sur campagne fermée      | Erreur 422         |
| T3  | Enseignant tente de présélectionner      | Erreur 403         |
| T4  | Chef supprime campagne avec candidatures | Erreur 422         |
| T5  | Upload 3 PDF type « articles »           | 3 enregistrements  |
| T6  | Deux entretiens sur même dossier         | Moyenne recalculée |


Des tests automatisés PHPUnit/Pest et tests React pourraient être ajoutés (non implémentés à ce stade).

## 7.2 Installation

**Backend :**

```bash
cd backend
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve
php artisan queue:work
```

**Frontend :**

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

**Production :** configurer MySQL, HTTPS, supervisor pour `queue:work`, cron pour `schedule:run`.

## 7.3 Validation métier

La validation repose sur la conformité au workflow décrit avec l’encadrant : chaque rôle ne peut effectuer que les actions prévues ; les transitions de statut respectent la logique jury ; les dates de campagne bornent le dépôt candidat.

---

# 8. DISCUSSION, LIMITES ET PERSPECTIVES

## 8.1 Apports du projet

- **Digitalisation** d’un processus critique pour l’UASZ.
- **Séparation des responsabilités** claire entre candidat, enseignant et chef.
- **Traçabilité** des notifications et des scores.
- **Extensibilité** grâce à l’API REST et à une stack moderne.

## 8.2 Limites

1. Pas de gestion fine des permissions (policies Laravel) — logique dispersée dans les contrôleurs.
2. Inscription ouverte avec choix de rôle — risque de sécurité en production.
3. Tests automatisés insuffisants.
4. Interface monolingue (français sans i18n structurée).
5. Dépendance à un worker pour les e-mails — peut être oublié en déploiement.
6. Extension PDO SQLite parfois absente sur postes Windows de développement.

## 8.3 Perspectives

- Portail administrateur pour créer les comptes staff.
- Module de convocation aux entretiens (créneaux, salles).
- Export PDF / Excel des listes de candidats.
- Signature électronique des procès-verbaux de jury.
- Intégration LDAP / Active Directory universitaire.
- Application mobile ou PWA offline partielle.
- Audit trail complet (historique des changements de statut).

---

# 9. CONCLUSION GÉNÉRALE

Ce travail de Master 1 a permis d’étudier le processus de recrutement des enseignants-chercheurs à l’UASZ et de proposer une réponse logicielle concrète : une **plateforme web full stack** couvrant les campagnes, les candidatures, les évaluations, les entretiens, les pièces PDF et les notifications.

Les objectifs fixés en introduction ont été atteints : analyse du besoin, conception d’une architecture API + SPA, implémentation fonctionnelle et documentation d’exploitation. La solution démontre qu’une automatisation progressive, fondée sur des technologies open source, est **réaliste**, **économique** et **adaptée** au contexte des universités sénégalaises.

Les perspectives d’évolution — sécurisation des comptes, tests automatisés, intégrations institutionnelles — ouvrent la voie à un déploiement pilote au sein d’un département, puis à une généralisation à l’échelle de l’établissement.

---

# 10. BIBLIOGRAPHIE ET WEBOGRAPHIE

## Ouvrages et articles

1. Pressman, R. S. — *Software Engineering: A Practitioner’s Approach*, McGraw-Hill.
2. Sommerville, I. — *Software Engineering*, Pearson.
3. Fowler, M. — *Patterns of Enterprise Application Architecture*, Addison-Wesley.

## Documentation technique

1. Laravel — Documentation officielle : [https://laravel.com/docs](https://laravel.com/docs)
2. Laravel Sanctum — [https://laravel.com/docs/sanctum](https://laravel.com/docs/sanctum)
3. React — [https://react.dev](https://react.dev)
4. Vite — [https://vite.dev](https://vite.dev)
5. PHP — [https://www.php.net/manual/fr/](https://www.php.net/manual/fr/)

## Contexte institutionnel

1. Ministère de l’Enseignement supérieur, de la Recherche et de l’Innovation du Sénégal — [https://mesri.gouv.sn](https://mesri.gouv.sn)
2. Université Assane Seck de Ziguinchor — [https://uasz.sn](https://uasz.sn)

## Méthodologie

1. ISO/IEC 25010 — Modèle de qualité des systèmes logiciels.
2. OWASP — Bonnes pratiques sécurité applications web : [https://owasp.org](https://owasp.org)

---

# 11. ANNEXES

## Annexe A — Structure des migrations

Fichiers dans `backend/database/migrations/` :

- `create_users_table.php`
- `create_campaigns_table.php`
- `create_applications_table.php`
- `create_interviews_table.php`
- `create_application_documents_table.php`
- `create_notification_logs_table.php`
- Tables Laravel : `jobs`, `cache`, `personal_access_tokens`

## Annexe B — Variables d’environnement (extrait)

```env
DB_CONNECTION=sqlite
QUEUE_CONNECTION=database
MAIL_MAILER=smtp
MAIL_HOST=...
RECRUITMENT_REMINDER_COOLDOWN_DAYS=7
RECRUITMENT_DRAFT_DAYS_BEFORE_CLOSE=7
RECRUITMENT_PRESELECTED_REMINDER_AFTER_DAYS=5
```

## Annexe C — Commandes utiles

```bash
php artisan recruitment:send-reminders
php artisan schedule:run
php artisan queue:work
php artisan storage:link
```

## Annexe D — Captures d’écran (à insérer)

*À compléter lors de la soutenance :*

1. Page de connexion UASZ
2. Formulaire « Déposer ma candidature »
3. Gestion des appels à candidatures (chef)
4. Tableau de bord statistiques
5. Liste des candidatures filtrées

## Annexe E — Glossaire


| Terme    | Définition                                              |
| -------- | ------------------------------------------------------- |
| EC       | Enseignant-chercheur                                    |
| UASZ     | Université Assane Seck de Ziguinchor                    |
| API REST | Interface programmation respectant les contraintes REST |
| SPA      | Single Page Application                                 |
| Sanctum  | Package Laravel d’authentification API par token        |
| ATS      | Applicant Tracking System                               |


---

**Fin du document**

*Mouhamed KONÉ — Master 1 Ingénierie Informatique — UASZ — Année 2024-2025*