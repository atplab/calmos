# Publier Calmos sur Google Play (Capacitor)

## Construire
1. `npm i` puis `npm run android` (à refaire après chaque changement d'index.html).
2. `npx cap open android` (Android Studio). Build > Generate Signed Bundle > **AAB**. Garde le keystore et son mot de passe en lieu sûr (jamais dans git).
3. Avant chaque envoi : augmente `versionCode` (et `versionName`) dans `android/app/build.gradle`.

## Avant la mise en production
- AdMob : ID d'application et ID de bloc récompensé réels déjà en place (AndroidManifest.xml et native/calmos-native.js). Reste : message de consentement (UMP) à configurer dans AdMob, déclarer « Contient des annonces » et mettre à jour « Sécurité des données » (identifiant publicitaire) dans la Play Console.
- L'ID `com.nextonset.calmos` est définitif une fois publié.
- Boutique Stripe masquée en magasin (`inStore()`), v1 sans achat intégré ; pour en ajouter plus tard : Play Billing.
- Console Play : politique de confidentialité (`politique-confidentialite/`), Sécurité des données, classification IARC, déclaration des pubs, suppression de compte (URL web + bouton dans l'app), test fermé (12 testeurs / 14 jours pour un compte personnel récent).
- Fiche : icône 512, image 1024×500, captures.

## Connexion Google et achats (à configurer)
- **Connexion Google** : dans `native/calmos-native.js`, remplacer `WEB_CLIENT_ID` par le client OAuth « Web » du projet Firebase. Dans Google Cloud > Identifiants, créer aussi un client OAuth **Android** (paquet `com.nextonset.calmos` + empreinte SHA-1 de la clé de **signature Play**, visible dans la console Play > Intégrité de l'app).
- **Achats** : dans la console Play, créer 5 produits **consommables** `bulles_p1` … `bulles_p5` (mêmes paquets/prix que la boutique web). Activer l'API « Google Play Android Developer » dans le projet Google Cloud `calmonus`, puis Play Console > Utilisateurs et autorisations > Inviter `calmonus@appspot.gserviceaccount.com`, avec **les deux** droits, dans « Autorisations du compte » : « Afficher les données financières, les commandes et les réponses à l'enquête sur les annulations » **et** « Gérer les commandes et les abonnements ». Google peut mettre jusqu'à 36 h à les appliquer. `verifyPlayPurchase` et `playRemboursements` se présentent sous ce compte (COMPTE_PLAY, functions/index.js) ; sans ce réglage, une fonction de 2e génération en prend un autre et Google refuse. Puis `cd functions && npm i && firebase deploy --only functions` (fonction `verifyPlayPurchase`).
- **Un achat n'arrive pas** : l'app montre un code. G401 ou G403 (journal : « insufficient permissions ») = un des deux droits ci-dessus manque ou n'est pas encore appliqué ; le 24 déc. 2026, « Gérer les commandes et les abonnements » n'était pas coché ; S400 = fonctions pas redéployées depuis l'ajout du produit ; S402 = paiement pas terminé ; S409 = achat lié à un autre compte Calmos. Le détail est dans `firebase functions:log --only verifyPlayPurchase --project calmonus` (lignes « refus »). Google rembourse un achat jamais confirmé après 3 jours.
- **« User code failed to load… Timeout after 10000 »** au déploiement : rien n'a été publié. Relancer après `set FUNCTIONS_DISCOVERY_TIMEOUT=120` (Windows), et ne rien charger de lourd en haut de `functions/index.js`.
- Tester avec un compte testeur de licence (achats de test sans débit).

- URL de suppression de compte (Play Console) : https://atplab.github.io/calmos/suppression-compte/
