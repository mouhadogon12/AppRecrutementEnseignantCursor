# Plateforme de Recrutement Enseignants-Chercheurs

Projet fullstack avec backend `Laravel` et frontend `React`.

## Modules implementes (architecture memoire)

| Module | Composants |
|--------|------------|
| **Authentification** | `AuthController` (register, login, logout, me, **refresh**), Form Requests, `RoleMiddleware` |
| **Candidature** | Depot dossier, upload PDF, **verification completude** (`DossierCompletenessService`) |
| **Preselection** | **`ScoringService`** (score auto /100), endpoint `compute-score` et `preselect` |
| **Entretien** | **`EntretienService`**, planification date/lieu/jury, convocations e-mail + **notifications in-app** |
| **Evaluation** | Grille jury 3 criteres /20 (pedagogie, science, communication) |

## Fonctionnalites principales

- Authentification API avec `Sanctum` (roles: `chef_departement`, `enseignant`, `candidat`)
- Gestion des campagnes de recrutement
- Depot et suivi des candidatures
- Preselection et selection finale par le chef de departement
- Evaluation du dossier (note, commentaire, complet / incomplet) par **enseignants** et **chef** ; preselection formelle et decision finale par le **chef** uniquement
- Notation d entretien (grille 0–20) par **enseignants** et **chef** ; moyenne calculee sur toutes les fiches
- Journalisation des notifications de resultat

## Phase 2

- Depot de documents **PDF** par candidature (types : CV, doctorat, HDR, articles, autre)
- Notifications **e-mail reelles** via SMTP (`MAIL_*` dans `.env`) ; journal conserve l historique
- **Filtres avances** sur la liste des candidatures (campagne, statut, scores, recherche, tri)
- **Tableau de bord** statistiques (totaux par statut, moyennes de scores, volumes articles, nombre de PDF)

## Phase 3

- **Plusieurs PDF par type** : envoi groupé (`files[]`) pour un même `kind` (jusqu a 30 fichiers par requête)
- **E-mails asynchrones** : preselection, résultat final et relances passent par la **file d attente** (`jobs`) — lancer `php artisan queue:work`
- **Relances automatiques** (commande `recruitment:send-reminders`, planifiée chaque jour à 9h) :
  - brouillons dont la campagne se clot dans les **7 prochains jours** (sans relance du même type depuis **7 jours**)
  - candidats **preselectionnes** sans note d entretien et **sans** enregistrement d entretien depuis **5 jours** (réglable via `.env`)

## Structure

- `backend/` : API Laravel
- `frontend/` : application React (Vite)

## Lancer le backend

1. Aller dans `backend/`
2. Configurer la base dans `.env` (`DB_CONNECTION`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`)
3. Executer :

```bash
php artisan migrate
php artisan db:seed
php artisan serve
```

API disponible sur `http://127.0.0.1:8000/api`.

### E-mails (SMTP)

Dans `backend/.env`, configurez par exemple :

- `MAIL_MAILER=smtp`
- `MAIL_HOST=...`
- `MAIL_PORT=587`
- `MAIL_USERNAME=...`
- `MAIL_PASSWORD=...`
- `MAIL_ENCRYPTION=tls`
- `MAIL_FROM_ADDRESS=...`
- `MAIL_FROM_NAME="Recrutement EC"`

En local, `MAIL_MAILER=log` ecrit les messages dans les logs Laravel sans SMTP.

### File d attente (e-mails)

Dans `backend/.env` :

- `QUEUE_CONNECTION=database` (les tables `jobs` et `failed_jobs` sont créées par les migrations Laravel)

Terminal dédié (à laisser tourner en dev / prod) :

```bash
php artisan queue:work
```

Les envois declenches par l API (preselection, decision finale) sont des **jobs** ; le journal `notification_logs` est ecrit **apres** l envoi effectif par le worker.

### Planification (relances)

Le scheduler Laravel declenche `recruitment:send-reminders` **tous les jours à 9:00**.

Sur le serveur, ajouter une tache cron :

```bash
* * * * * cd /chemin/vers/backend && php artisan schedule:run >> /dev/null 2>&1
```

En developpement, vous pouvez lancer manuellement :

```bash
php artisan recruitment:send-reminders
```

Variables optionnelles dans `.env` :

- `RECRUITMENT_REMINDER_COOLDOWN_DAYS` (defaut 7) — délai minimum entre deux relances du même type pour une candidature
- `RECRUITMENT_DRAFT_DAYS_BEFORE_CLOSE` (defaut 7) — fenetre avant cloture pour relancer les brouillons
- `RECRUITMENT_PRESELECTED_REMINDER_AFTER_DAYS` (defaut 5) — délai avant relance si preselection sans entretien

### Files PDF

Les fichiers sont stockes dans `storage/app` (disque `local`). Executer si besoin :

```bash
php artisan storage:link
```

(utile si vous exposez des URLs publiques ; l API utilise des telechargements authentifies.)

## Lancer le frontend

1. Aller dans `frontend/`
2. Copier `.env.example` vers `.env`
3. Executer :

```bash
npm install
npm run dev
```

Frontend disponible sur `http://127.0.0.1:5173`.

## Comptes de demonstration (seed)

- Chef: `chef@univ.test` / `password123`
- Enseignant: `enseignant@univ.test` / `password123`
- Candidat: `candidat@univ.test` / `password123`
