# Guide de Démarrage des Services

## État des Services

### ✅ Services Configurés et Prêts

1. **eureka-server** (Port 8761) - Service Discovery
   - ✅ Démarré et fonctionnel
   - Dashboard: http://localhost:8761

2. **config-server** (Port 8888) - Configuration Centralisée
   - ⚠️ En cours de démarrage

3. **book-service** (Port 8081) - Gestion des Livres
4. **user-service** (Port 8082) - Gestion des Utilisateurs
5. **loan-service** (Port 8083) - Gestion des Emprunts
6. **reservation-service** (Port 8084) - Gestion des Réservations
7. **notification-service** (Port 8085) - Notifications
8. **api-gateway** (Port 8080) - Point d'entrée API

## Prérequis

### 1. Kafka doit être démarré
```bash
# Si Kafka n'est pas installé, utilisez Docker:
docker run -d --name kafka -p 9092:9092 apache/kafka:latest

# Ou installez Kafka localement et démarrez-le
```

### 2. Java 17 et Maven installés

## Ordre de Démarrage Recommandé

### Étape 1: Services d'Infrastructure
```bash
# 1. Eureka Server (déjà démarré)
cd eureka-server
mvn spring-boot:run

# 2. Config Server (optionnel)
cd ../config-server
mvn spring-boot:run
```

### Étape 2: Services Métier
```bash
# 3. Book Service
cd ../book-service
mvn spring-boot:run

# 4. User Service
cd ../user-service
mvn spring-boot:run

# 5. Loan Service
cd ../loan-service
mvn spring-boot:run

# 6. Reservation Service
cd ../reservation-service
mvn spring-boot:run

# 7. Notification Service
cd ../notification-service
mvn spring-boot:run
```

### Étape 3: API Gateway
```bash
# 8. API Gateway (doit démarrer en dernier)
cd ../api-gateway
mvn spring-boot:run
```

## Vérification des Services

### Vérifier Eureka Dashboard
```bash
# Ouvrir dans le navigateur:
http://localhost:8761
```

### Vérifier les Endpoints
```bash
# API Gateway
curl http://localhost:8080/api/books

# Book Service directement
curl http://localhost:8081/api/books

# User Service directement
curl http://localhost:8082/api/users

# Health Checks
curl http://localhost:8080/actuator/health
curl http://localhost:8081/actuator/health
curl http://localhost:8082/actuator/health
```

## Scripts Utiles

### Démarrer un service spécifique
```bash
./start-services.sh [service-name]
```

### Vérifier l'état des services
```bash
./check-services.sh
```

## Problèmes Courants

### 1. Erreur: "No spring.config.import property"
✅ **Résolu**: La configuration a été corrigée pour rendre le config-server optionnel.

### 2. Erreur: "Connection refused" pour Kafka
- Vérifiez que Kafka est démarré sur localhost:9092
- Les services peuvent démarrer sans Kafka mais les événements ne seront pas traités

### 3. Erreur: "Connection refused" pour Eureka
- Assurez-vous qu'Eureka Server est démarré en premier
- Vérifiez http://localhost:8761

### 4. Port déjà utilisé
- Arrêtez le processus utilisant le port
- Ou modifiez le port dans application.yml

## Logs

Les logs de chaque service sont disponibles dans:
- `/Users/reema/Desktop/Library/backend/[service-name].log`

Ou dans la console où le service a été démarré.

## Architecture

```
┌─────────────┐
│ API Gateway │ (Port 8080)
└──────┬──────┘
       │
       ├──► Book Service (8081)
       ├──► User Service (8082)
       ├──► Loan Service (8083)
       ├──► Reservation Service (8084)
       └──► Notification Service (8085)
       
       Tous enregistrés dans:
       └──► Eureka Server (8761)
       
       Communication asynchrone:
       └──► Kafka (9092)
```

## Prochaines Étapes

1. ✅ Tous les services sont configurés
2. ⚠️ Démarrer Kafka si pas déjà fait
3. ⚠️ Relancer les services avec la configuration corrigée
4. ✅ Tester les endpoints via l'API Gateway

