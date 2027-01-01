/* Boutique de flocons : Stripe Checkout + webhook. Le prix et le nombre de flocons sont fixés ICI (côté serveur) :
   l'appli n'envoie que l'identifiant du paquet, elle ne peut donc pas changer le prix. */
const {onRequest}=require('firebase-functions/v2/https');
const {defineSecret}=require('firebase-functions/params');
const admin=require('firebase-admin');
const crypto=require('crypto');
/* Chargés seulement par les fonctions qui s'en servent (v2124). « firebase deploy » charge ce fichier et abandonne après 10 s :
   googleapis entier = 837 fichiers, 28 Mo, sans doute la cause de l'échec du 24 déc. 2026 (« Timeout after 10000 »). Pour Google Play,
   seule la partie androidpublisher est lue. Ne rien remettre de lourd en haut du fichier. */
const Stripe=(...a)=>require('stripe')(...a);
const play=()=>{
  const {androidpublisher,auth}=require('googleapis/build/src/apis/androidpublisher');
  const g=new auth.GoogleAuth({scopes:['https://www.googleapis.com/auth/androidpublisher']});
  return {auth:g,api:androidpublisher({version:'v3',auth:g})};
};
admin.initializeApp();
const STRIPE_KEY=defineSecret('STRIPE_SECRET_KEY'),STRIPE_WH=defineSecret('STRIPE_WEBHOOK_SECRET');
const SITE='https://atplab.github.io/calmos/';
const ORIGINS=['https://atplab.github.io'];
const PACKS={p1:{f:100,c:99},p2:{f:350,c:299},p3:{f:700,c:499},p4:{f:2000,c:999},p5:{f:4500,c:1999},
  /* packs à vie (non consommables) : bulles offertes + contenu débloqué (buys/<uid>.pk.<id> = 1) */
  polaire:{f:350,c:350,pk:'polaire',nm:'Pack Polaire',play:'pack_polaire'},
  crustaces:{f:300,c:299,pk:'crustaces',nm:'Pack Crustacés',play:'pack_crustaces'},
  pouponniere:{f:300,c:299,pk:'pouponniere',nm:'Pack Pouponnière',play:'pack_pouponniere'},
  /* la clé de Zeni (v2069, en vente depuis la v2070 : shared/monde/aquarium/cle-de-zeni.js) */
  cle_zeni:{f:0,get c(){return Date.now()<Date.UTC(2027,1,1,5)?499:749}, /* prix de lancement 4,99 $ jusqu'au 31 janvier 2027 inclus (heure de Toronto), puis 7,49 $ */
    pk:'cle_zeni',nm:'La clé de Zeni',play:'pack_cle_zeni'}};

/* 1. Créer une session de paiement (joueur connecté obligatoire) */
exports.createCheckout=onRequest({secrets:[STRIPE_KEY],cors:ORIGINS,region:'us-central1'},async(req,res)=>{
  if(req.method!=='POST')return res.status(405).send('');
  try{
    const tok=(req.get('Authorization')||'').replace(/^Bearer /,'');
    const {uid}=await admin.auth().verifyIdToken(tok);
    const k=String((req.body&&req.body.pack)||''),P=PACKS[k];
    if(!P)return res.status(400).json({error:'pack'});
    if(P.pk){const d=(await admin.firestore().doc('buys/'+uid).get()).data();if(d&&d.pk&&d.pk[P.pk])return res.status(409).json({error:'owned'})}
    const stripe=Stripe(STRIPE_KEY.value(),{apiVersion:'2025-03-31.basil'});
    const s=await stripe.checkout.sessions.create({
      mode:'payment',
      client_reference_id:uid,
      metadata:{uid,pack:k,flakes:String(P.f)},
      payment_intent_data:{metadata:{uid,pack:k,flakes:String(P.f)}},
      line_items:[{quantity:1,price_data:{currency:'cad',unit_amount:P.c,product_data:{name:P.nm||P.f+' bulles',description:'Calmos',tax_code:'txcd_10201000'}}}],
      success_url:SITE+'?achat=ok',
      cancel_url:SITE+'?achat=annule'
    },{idempotencyKey:uid+':'+k+':'+Math.floor(Date.now()/10000)});
    res.json({url:s.url});
  }catch(e){console.error(e);res.status(e&&e.code&&String(e.code).startsWith('auth/')?401:500).json({error:'x'})}
});

/* 2. Webhook : Stripe confirme le paiement → on ajoute les flocons, une seule fois par session */
async function credit(s){
  if(s.payment_status!=='paid')return;
  const uid=s.metadata&&s.metadata.uid,P=PACKS[s.metadata&&s.metadata.pack];
  if(!uid||!P)return;
  const db=admin.firestore(),R=db.doc('buys/'+uid),L=db.doc('buys/'+uid+'/s/'+s.id);
  await db.runTransaction(async t=>{
    if((await t.get(L)).exists)return;
    t.set(L,{f:P.f,c:s.amount_total,at:admin.firestore.FieldValue.serverTimestamp()});
    t.set(R,P.pk?{t:admin.firestore.FieldValue.increment(P.f),pk:{[P.pk]:1}}:{t:admin.firestore.FieldValue.increment(P.f)},{merge:true});
  });
}
/* Reprise après remboursement (Stripe ou Google Play) : retire le pack de buys/<uid>.pk et les bulles du total t.
   L'app retire alors le pack (pkWatch) et les bulles encore non dépensées (buyCredit). ref = identifiant unique du paiement. */
async function reprendre(uid,pack,ref){
  const P=PACKS[pack];if(!uid||!P)return;
  const db=admin.firestore(),R=db.doc('buys/'+uid),L=db.doc('buys/'+uid+'/s/rf_'+String(ref).replace(/[^\w-]/g,'').slice(0,60));
  await db.runTransaction(async t=>{
    if((await t.get(L)).exists)return;
    t.set(L,{f:-P.f,pack,at:admin.firestore.FieldValue.serverTimestamp()});
    t.set(R,P.pk?{t:admin.firestore.FieldValue.increment(-P.f),pk:{[P.pk]:admin.firestore.FieldValue.delete()}}:{t:admin.firestore.FieldValue.increment(-P.f)},{merge:true});
  });
}
exports.stripeWebhook=onRequest({secrets:[STRIPE_KEY,STRIPE_WH],region:'us-central1'},async(req,res)=>{
  let ev;
  try{ev=Stripe(STRIPE_KEY.value()).webhooks.constructEvent(req.rawBody,req.get('stripe-signature'),STRIPE_WH.value())}
  catch(e){return res.status(400).send('signature')}
  try{
    if(ev.type==='checkout.session.completed'||ev.type==='checkout.session.async_payment_succeeded')await credit(ev.data.object);
    /* v1882 : remboursement complet ou litige perdu → on reprend le pack et les bulles (une seule fois par paiement) */
    else if(ev.type==='charge.refunded'&&ev.data.object.refunded||ev.type==='charge.dispute.closed'&&ev.data.object.status==='lost'){
      const o=ev.data.object,pi=typeof o.payment_intent==='string'?o.payment_intent:o.payment_intent&&o.payment_intent.id;
      if(pi){const P=await Stripe(STRIPE_KEY.value(),{apiVersion:'2025-03-31.basil'}).paymentIntents.retrieve(pi);await reprendre(P.metadata&&P.metadata.uid,P.metadata&&P.metadata.pack,'st_'+pi)}
    }
    res.json({ok:true});
  }catch(e){console.error(e);res.status(500).send('x')}
});

/* 3. Google Play Billing : l'app envoie le jeton d'achat ; on le vérifie auprès de Google puis on crédite (une seule fois par jeton).
   Produits Play (consommables) : bulles_p1 … bulles_p5, mêmes paquets que ci-dessus ; pack_polaire, pack_crustaces, pack_pouponniere et
   pack_cle_zeni = produits uniques (non consommables).
   Réponses (v2124) : 200 livré ; 400 paquet inconnu ou jeton absent ; 401 pas connecté ; 402 paiement pas terminé ; 409 achat déjà lié à
   un autre compte ; 410 achat annulé ou remboursé ; 502 Google refuse de répondre (g = son code) ; 500 autre. À partir de la v2124,
   l'app (native/calmos-native.js) en fait le code montré au joueur (S400, S402, G403…) et réessaie.
   Chaque refus laisse une ligne « verifyPlayPurchase refus » dans les journaux :
   firebase functions:log --only verifyPlayPurchase --project calmonus */
const PLAY_PKG='com.nextonset.calmos';
/* Compte de service invité dans la Play Console (Utilisateurs et autorisations). Sans ce réglage, une fonction de 2e génération se
   présente à Google sous un autre compte (<numéro du projet>-compute@developer…), qui n'y est pas ; sans doute pourquoi la clé payée le
   24 déc. 2026 n'arrivait pas. */
const COMPTE_PLAY='calmonus@appspot.gserviceaccount.com';
const stG=e=>+(e&&e.response&&e.response.status)||+(e&&e.code)||+(e&&e.status)||0;
/* jamais le jeton d'achat, ni l'erreur entière de Google (son adresse contient le jeton) */
function refus(res,http,raison,info,rep){
  console.error('verifyPlayPurchase refus '+JSON.stringify(Object.assign({raison,http},info)));
  return res.status(http).json(Object.assign({error:raison},rep));
}
/* état d'un achat chez Google : 'ok', 'attente' ou 'annule'. purchases.products.get d'abord ; s'il ne connaît pas l'achat, la méthode
   plus récente purchases.productsv2, faite pour les produits vendus avec des offres (la clé a un prix de lancement). Elle ne reçoit que le
   jeton : on vérifie donc que l'achat porte bien sur ce produit. */
async function achatPlay(P,produit,token){
  try{
    const n=(await P.api.purchases.products.get({packageName:PLAY_PKG,productId:produit,token})).data.purchaseState;
    return n===0?'ok':n===1?'annule':'attente';
  }catch(e){
    const c=stG(e);
    if(c===401||c===403)throw e;
    let d;
    try{d=(await P.auth.request({url:'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/'+PLAY_PKG+'/purchases/productsv2/tokens/'+encodeURIComponent(token)})).data}catch(x){throw e}
    if(!(d&&d.productLineItem||[]).some(x=>x&&x.productId===produit))throw e;
    const s=(d.purchaseStateContext||{}).purchaseState;
    return s==='PURCHASED'?'ok':s==='CANCELLED'?'annule':'attente';
  }
}
/* Secours (v2124), éteint quand CLE_LICENCE est vide ; allumé le 30 déc. 2026 avec la clé donnée par Sylvain (Google refuse encore : 401). Si la Play Console refuse au serveur le droit de lire les achats (401 / 403 ;
   Google met jusqu'à 36 h à appliquer un droit, et rembourse au bout de 3 jours), on vérifie le reçu que l'app envoie : Google le signe, et
   personne d'autre ne peut fabriquer cette signature. CLE_LICENCE = clé publique de l'app (pas un secret) : Play Console > Monétiser avec
   Play > Configuration de la monétisation > Licences. Limites : un reçu signé ne dit pas si l'achat a été remboursé depuis ; on n'accepte
   donc que les achats de moins de 3 jours, et playRemboursements reprend les remboursés dès que le droit marche. À vider ensuite. */
const CLE_LICENCE='MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0oiQvlHs/h2TcEolf+tcq1vq8e+8rH/bQxqU8wNmCdnlrU5ebHqRoZiSSEWygDtDOFetX145NuQ0PEqPrzqa2rvTpKdZrYd4TDjYpsm07G3LoLAN14aff2U01MLgLIoek27XO40bwNVcOy8FN811DnzJGa5nX34WVyUzD+33f9i4MxzC8xISNA/l09t2S8TEimZEUtLvsVeS8xY+Jvjg05n1CJJgpTFQOSb4N0kSdJuorZX6bwZvz3bv3HfaAOk9gQDsF+7Q3bCskIkZrG7ciCyD6YTfhEgGb35ggaK9wt1FGY2E3zKZdQIItESRM8jcbnxUyE/diRpQVHUL5xptvQIDAQAB';
/* rend 'ok', ou pourquoi le reçu ne suffit pas (écrit dans le journal, sans le reçu ni le jeton) */
function recuSigne(produit,token,recu,sig){
  if(!CLE_LICENCE)return 'éteint';
  if(!recu||!sig)return 'pas de reçu';
  try{
    const cle=crypto.createPublicKey({key:Buffer.from(CLE_LICENCE,'base64'),format:'der',type:'spki'});
    if(!crypto.verify('RSA-SHA1',Buffer.from(recu,'utf8'),cle,Buffer.from(sig,'base64')))return 'signature refusée';
    const a=JSON.parse(recu),age=Date.now()-(+a.purchaseTime||0);
    if(a.packageName!==PLAY_PKG||a.productId!==produit||a.purchaseToken!==token)return 'reçu d’un autre achat';
    if(a.purchaseState!==0)return 'pas encore payé';
    return age>-6e5&&age<3*864e5?'ok':'plus de 3 jours';
  }catch(e){return 'clé ou reçu illisible'}
}
exports.verifyPlayPurchase=onRequest({cors:true,region:'us-central1',serviceAccount:COMPTE_PLAY},async(req,res)=>{
  if(req.method!=='POST')return res.status(405).send('');
  let uid;
  try{uid=(await admin.auth().verifyIdToken((req.get('Authorization')||'').replace(/^Bearer /,''))).uid}
  catch(e){const c=String(e&&e.code||'').slice(0,60);return c.startsWith('auth/')?refus(res,401,'connexion',{code:c}):refus(res,500,'x',{code:c})}
  const k=String((req.body&&req.body.pack)||''),token=String((req.body&&req.body.token)||''),
    P=Object.prototype.hasOwnProperty.call(PACKS,k)?PACKS[k]:null,info={pack:k.slice(0,40),joueur:uid.slice(0,8)};
  if(!P)return refus(res,400,'pack',info);
  if(token.length<20)return refus(res,400,'jeton',info);
  const h=crypto.createHash('sha256').update(token).digest('hex'),db=admin.firestore(),T=db.doc('playTokens/'+h);
  let G;
  try{
    G=play();
    const etat=await achatPlay(G,P.play||'bulles_'+k,token).catch(async e=>{
      if([401,403].includes(stG(e))){
        /* achat déjà livré à ce même compte et pas repris depuis (v2266) : on l'a déjà vérifié, sans limite de 3 jours */
        const v=(await T.get()).data();
        if(v&&v.uid===uid&&v.pack===k&&!v.void){info.secours='déjà livré';return 'ok'}
        info.secours=recuSigne(P.play||'bulles_'+k,token,String(req.body.recu||''),String(req.body.sig||''));
        if(info.secours==='ok')return 'ok';
      }
      throw e;
    });
    if(etat==='attente')return refus(res,402,'unpaid',info);
    if(etat==='annule')return refus(res,410,'annule',info);
  }catch(e){
    const g=stG(e);
    info.google=g;info.message=String(e&&e.message||e).split(token).join('…').slice(0,240);
    /* 401 / 403 : le compte de service (COMPTE_PLAY) n'a pas les droits dans la Play Console ; on écrit lequel et quoi cocher */
    if(g===401||g===403)try{
      info.compte=(await G.auth.getCredentials()).client_email;
      info.aFaire='Play Console > Utilisateurs et autorisations : inviter ce compte ou compléter ses droits, avec « Afficher les données financières » et « Gérer les commandes et les abonnements »';
    }catch(x){}
    return refus(res,502,'google',info,{g});
  }
  try{
    const R=db.doc('buys/'+uid),L=db.doc('buys/'+uid+'/s/play_'+h.slice(0,32));
    let deja=false;
    await db.runTransaction(async t=>{
      const o=await t.get(T);deja=o.exists;
      if(o.exists){
        if(o.data().uid!==uid)throw Object.assign(new Error('dup'),{dup:1});
        if(o.data().void)throw Object.assign(new Error('void'),{void:1});
        /* v2266 (1er janv. 2027 : « chaque fois je rouvre l'appli je ne l'ai plus ») : l'achat est noté livré, mais la fiche du joueur n'a
           plus le pack ; l'app le retirait alors à chaque ouverture. On le remet, sans toucher aux bulles. */
        const b=P.pk&&(await t.get(R)).data();
        if(P.pk&&!(b&&b.pk&&b.pk[P.pk])){info.remis=1;t.set(R,{pk:{[P.pk]:1}},{merge:true})}
        return;
      }
      t.set(T,{uid,pack:k,at:admin.firestore.FieldValue.serverTimestamp()});
      t.set(L,{f:P.f,src:'play',at:admin.firestore.FieldValue.serverTimestamp()});
      t.set(R,P.pk?{t:admin.firestore.FieldValue.increment(P.f),pk:{[P.pk]:1}}:{t:admin.firestore.FieldValue.increment(P.f)},{merge:true});
    });
    console.log('verifyPlayPurchase '+(deja?'déjà livré ':'livré ')+JSON.stringify(info));
    res.json({ok:true});
  }catch(e){
    if(e&&e.dup)return refus(res,409,'dup',info);
    if(e&&e.void)return refus(res,410,'annule',info);
    info.message=String(e&&e.message||e).split(token).join('…').slice(0,240);
    return refus(res,500,'x',info);
  }
});

/* 3 bis. Achats Play remboursés ou annulés (v1882) : une fois par jour, on lit la liste des achats annulés des 3 derniers jours
   chez Google et on reprend ceux qu'on avait crédités (playTokens/<sha256 du jeton>). Le compte de service des Functions doit
   avoir, dans la Play Console, la permission « Voir les données financières ». */
const {onSchedule}=require('firebase-functions/v2/scheduler');
exports.playRemboursements=onSchedule({schedule:'every day 04:00',timeZone:'America/Toronto',region:'us-central1',serviceAccount:COMPTE_PLAY},async()=>{
  const {api}=play(),db=admin.firestore();
  let pageToken,n=0;
  do{
    const r=await api.purchases.voidedpurchases.list({packageName:PLAY_PKG,startTime:String(Date.now()-3*864e5),type:0,maxResults:1000,token:pageToken});
    for(const v of r.data.voidedPurchases||[]){
      const h=crypto.createHash('sha256').update(String(v.purchaseToken||'')).digest('hex'),T=db.doc('playTokens/'+h),o=await T.get();
      if(!o.exists||o.data().void)continue;
      await reprendre(o.data().uid,o.data().pack,'play_'+h.slice(0,32));
      await T.set({void:1},{merge:true});n++;
    }
    pageToken=r.data.tokenPagination&&r.data.tokenPagination.nextPageToken;
  }while(pageToken);
  if(n)console.log('achats Play repris :',n);
});
/* 3 ter. Musiques des aquariums de packs (v1882) : servies seulement au joueur connecté qui possède le pack (buys/<uid>.pk).
   Les fichiers sont dans functions/musiques-packs/ (hors du dépôt public, voir scripts/musique-pack.js). 1 lecture par
   téléchargement ; l'app garde ensuite le fichier dans son cache. */
const MUS={polaire:'polaire'};
exports.musiquePack=onRequest({cors:true,region:'us-central1',memory:'256MiB'},async(req,res)=>{
  try{
    const id=String(req.query.p||''),pk=MUS[id];if(!pk)return res.status(404).send('');
    const {uid}=await admin.auth().verifyIdToken((req.get('Authorization')||'').replace(/^Bearer /,''));
    const d=(await admin.firestore().doc('buys/'+uid).get()).data();
    if(!(d&&d.pk&&d.pk[pk]))return res.status(403).send('');
    res.set('Content-Type','audio/ogg');res.set('Cache-Control','private, max-age=86400');
    res.sendFile(require('path').join(__dirname,'musiques-packs',id+'.ogg'));
  }catch(e){res.status(e&&e.code&&String(e.code).startsWith('auth/')?401:500).send('')}
});

/* 4. Notifications push (FCM). L'app écrit pt/<uid> = {j:{t:jeton,p:{on,rm,turn,msg,fr}}} ; ces déclencheurs envoient seulement
   les types que le joueur a activés. Les documents de l'app sont {j:"<json>"} (on accepte aussi un objet direct). */
const {onDocumentWritten}=require('firebase-functions/v2/firestore');
const PJ=snap=>{try{const x=snap&&snap.exists&&snap.data();if(!x)return null;return typeof x.j==='string'?JSON.parse(x.j):x}catch(e){return null}};
async function pName(uid){try{const p=PJ(await admin.firestore().doc('profiles/'+uid).get());return(p&&p.name)||'Un ami'}catch(e){return'Un ami'}}
async function push(uid,type,title,body,data){
  try{
    const d=PJ(await admin.firestore().doc('pt/'+uid).get());
    if(!d||!d.t||!d.p||!d.p.on||!d.p[type])return;
    await admin.messaging().send({token:d.t,notification:{title,body:String(body).slice(0,120)},data:Object.assign({k:type},data||{}),android:{priority:'high'}});
  }catch(e){console.error('push',type,e&&e.code||e)}
}
const REG={region:'us-central1'};
/* messages et invitations de salon : cv/<uid1>_<uid2>_<auteur> */
exports.pushCv=onDocumentWritten(Object.assign({document:'cv/{id}'},REG),async ev=>{
  const [a,b,au]=ev.params.id.split('_');if(!au)return;
  const to=a===au?b:a,B=(PJ(ev.data.before)||{}).m||[],A=(PJ(ev.data.after)||{}).m||[];
  const t0=B.length?+B[B.length-1].t||0:0,nw=A.filter(x=>x&&+x.t>t0);if(!nw.length||Date.now()-nw[nw.length-1].t>6e4)return;
  /* v1882 : notification seulement si le destinataire a lui-même ajouté l'auteur à ses amis (un inconnu qui connaît un
     identifiant ne peut plus faire vibrer le téléphone d'un joueur), et titre = nom du profil, jamais celui du message. */
  const l=nw[nw.length-1];
  let ami=false;try{const p=PJ(await admin.firestore().doc('profiles/'+to).get());ami=!!(p&&p.fr&&+p.fr[au]>0)}catch(e){}
  if(!ami)return;
  const nm=await pName(au);
  if(l.k==='inv')return push(to,'rm',nm,'t’invite dans un salon',{v:au});
  push(to,'msg',nm,l.k==='stk'?'Sticker':String(l.x||'Nouveau message'),{v:au});
});
/* Parties en ligne : même collection sc. <u1>_<u2> = Motuiles (t = tour), _c = échecs, _d = dames (n coups : pair → p[0], impair → p[1]),
   _u = Hoho (2 à 4 joueurs ; S[t].u = joueur dont c'est le tour). */
exports.pushSc=onDocumentWritten(Object.assign({document:'sc/{gid}'},REG),async ev=>{
  const B=PJ(ev.data.before),A=PJ(ev.data.after);
  if(!A||!Array.isArray(A.p)||(B&&B.id===A.id&&B.n===A.n&&B.t===A.t&&B.st===A.st))return;
  const suf=(ev.params.gid.split('_')[2]||'');
  let me,op,name='Motuiles';
  if(suf==='u'){
    if(A.st!=='play'||!Array.isArray(A.S)||!A.S[A.t])return;
    me=A.S[A.t].u;op=A.h;name='HoHo';
    if(B&&B.st==='play'&&B.S&&B.S[B.t]&&B.S[B.t].u===me&&B.id===A.id)return;
  }else if(suf==='c'||suf==='d'){
    if(A.k!=='chess'&&A.k!=='draughts'||A.r||A.p.length!==2)return;
    me=A.p[(A.n||0)%2];op=A.p[1-(A.n||0)%2];name=suf==='c'?'Échecs':'Dames';
  }else{
    if(A.e||A.p.length!==2)return;
    me=A.p[A.t];op=A.p[1-A.t];
  }
  if(!me||!op||me===op)return;
  push(me,'turn',name,'À toi de jouer contre '+await pName(op),{v:op});
});
/* amis et cadeaux : inbox/<destinataire> = {<expéditeur>:1} */
exports.pushInbox=onDocumentWritten(Object.assign({document:'inbox/{rcpt}'},REG),async ev=>{
  const B=(ev.data.before.exists&&ev.data.before.data())||{},A=(ev.data.after.exists&&ev.data.after.data())||{};
  const nw=Object.keys(A).filter(k=>!B[k]);if(!nw.length)return;
  push(ev.params.rcpt,'fr','Calmos',(await pName(nw[0]))+' pense à toi',{});
});

/* v2050 : relais TURN pour le jeu en ligne en direct (air hockey, billard ; games/air-hockey/reseau.js).
   Identifiants éphémères (2 h) de Cloudflare Realtime TURN, pour un joueur connecté seulement. Secrets à créer :
   firebase functions:secrets:set CF_TURN_KEY_ID et CF_TURN_TOKEN (clé TURN du tableau de bord Cloudflare > Realtime > TURN). */
const TURN_ID=defineSecret('CF_TURN_KEY_ID'),TURN_TOK=defineSecret('CF_TURN_TOKEN');
/* Plafond (v2064) : au plus TURN_MOIS identifiants par mois (UTC) et TURN_JOUR par joueur et par jour, comptés AVANT de
   les demander à Cloudflare, dans une transaction (appels simultanés sûrs) sur turn/<AAAA-MM> = { n, u: { uid: [jour, n] } }.
   Écrit seulement par cette fonction (règles : tout fermé aux joueurs). Calcul : un identifiant dure 2 h ; air hockey au pire
   ≈ 31 envois/s de l'hôte (≈ 270 o avec les en-têtes) + 31 de l'invité (≈ 130 o) ≈ 45 Mo/h, compté deux fois si les deux
   passent par le relais ≈ 90 Mo/h, donc ≤ 0,2 Go par identifiant (billard : moins). 2 500 × 0,2 Go = 500 Go, la moitié
   des 1 000 Go gratuits par mois. Plafond atteint : 429, l'app joue en lien direct seulement (STUN). */
const TURN_MOIS=2500,TURN_JOUR=20;
async function turnCompte(uid){
  const d=new Date().toISOString(),ref=admin.firestore().doc('turn/'+d.slice(0,7)),jour=d.slice(0,10);
  return admin.firestore().runTransaction(async t=>{
    const s=await t.get(ref),v=s.exists?s.data():{},n=+v.n||0,u=(v.u&&v.u[uid])||[],k=u[0]===jour?+u[1]||0:0;
    if(n>=TURN_MOIS)return 'mois';
    if(k>=TURN_JOUR)return 'jour';
    t.set(ref,{n:n+1,u:{[uid]:[jour,k+1]}},{merge:true});
    return '';
  });
}
exports.turnIce=onRequest({secrets:[TURN_ID,TURN_TOK],cors:true,region:'us-central1',memory:'256MiB'},async(req,res)=>{
  res.set('Cache-Control','no-store');
  let uid;
  try{uid=(await admin.auth().verifyIdToken((req.get('Authorization')||'').replace(/^Bearer /,''))).uid}catch(e){return res.status(401).json({e:'auth'})}
  try{const p=await turnCompte(uid);if(p)return res.status(429).json({e:'plafond',p})}
  catch(e){console.error('turnIce compte',e&&e.message);return res.status(503).json({e:'compte'})}
  try{
    const r=await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/'+encodeURIComponent(TURN_ID.value())+'/credentials/generate-ice-servers',
      {method:'POST',headers:{Authorization:'Bearer '+TURN_TOK.value(),'Content-Type':'application/json'},body:JSON.stringify({ttl:7200})});
    if(!r.ok){console.error('turnIce',r.status);return res.status(502).json({e:'turn'})}
    const j=await r.json();
    res.json({iceServers:j.iceServers,ttl:7200});
  }catch(e){console.error('turnIce',e&&e.message);res.status(502).json({e:'turn'})}
});
