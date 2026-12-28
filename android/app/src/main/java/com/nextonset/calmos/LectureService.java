package com.nextonset.calmos;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.drawable.Icon;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import java.io.InputStream;

/* v2167 : le son continue écran éteint ou appli quittée (mode Dormir d'Escale, lecteur de musique).
   C'est toujours la page web qui joue le son ; ce service au premier plan dit à Android que c'est voulu : sans lui, Android 17
   coupe le son en arrière-plan. Il pose aussi la notification avec Pause et Arrêter. Appelé par LecturePlugin, sur le fil principal. */
public class LectureService extends Service {
    private static final String CANAL = "lecture";
    private static final int ID = 7301;
    private static final String PAUSE = "pause", LECTURE = "lecture", ARRETER = "arreter";
    static LectureService actif = null;

    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable limite = this::stopSelf;
    private MediaSession session;
    private String art = "";
    private Bitmap image = null;

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        actif = this;
        session = new MediaSession(this, "Calmos");
        session.setCallback(new MediaSession.Callback() {
            @Override
            public void onPlay() {
                LecturePlugin.dire(LECTURE);
            }

            @Override
            public void onPause() {
                LecturePlugin.dire(PAUSE);
            }

            @Override
            public void onStop() {
                LecturePlugin.dire(ARRETER);
            }

            @Override
            public void onCustomAction(String a, android.os.Bundle b) {
                LecturePlugin.dire(ARRETER);
            }
        }, main);
        session.setActive(true);
    }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        String a = i == null ? null : i.getAction();
        if (a != null) LecturePlugin.dire(a); // un bouton de la notification
        else if (i == null || !montrer(i)) stopSelf();
        return START_NOT_STICKY; // la page web a disparu : rien à relancer
    }

    /* titre, texte, joue, image (dans www/), fin (ms ; 0 = sans limite), mots des boutons */
    boolean montrer(Intent i) {
        try {
            String titre = i.getStringExtra("titre"), texte = i.getStringExtra("texte"), arreter = i.getStringExtra("motArreter");
            boolean joue = i.getBooleanExtra("joue", true);
            long fin = i.getLongExtra("fin", 0);
            charger(i.getStringExtra("image"));
            session.setMetadata(new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, titre)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, texte)
                .putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, image)
                .build());
            session.setPlaybackState(new PlaybackState.Builder()
                .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP)
                .addCustomAction(ARRETER, arreter, android.R.drawable.ic_menu_close_clear_cancel)
                .setState(joue ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f)
                .build());
            Notification.Builder n;
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel c = new NotificationChannel(CANAL, i.getStringExtra("canal"), NotificationManager.IMPORTANCE_LOW);
                c.setShowBadge(false);
                ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(c);
                n = new Notification.Builder(this, CANAL);
            } else n = new Notification.Builder(this);
            Intent ouvrir = new Intent(this, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
            n.setSmallIcon(R.drawable.ic_stat_calmos)
                .setContentTitle(titre)
                .setContentText(texte)
                .setLargeIcon(image)
                .setOngoing(joue)
                .setShowWhen(false)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setContentIntent(PendingIntent.getActivity(this, 0, ouvrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
                .addAction(joue ? bouton(1, PAUSE, i.getStringExtra("motPause"), android.R.drawable.ic_media_pause) : bouton(2, LECTURE, i.getStringExtra("motLecture"), android.R.drawable.ic_media_play))
                .addAction(bouton(3, ARRETER, arreter, android.R.drawable.ic_menu_close_clear_cancel))
                .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0, 1));
            startForeground(ID, n.build());
            // filet de sécurité : si la page web ne répond plus, tout s'arrête quand même après l'heure choisie
            main.removeCallbacks(limite);
            if (fin > 0) main.postDelayed(limite, Math.max(0, fin - System.currentTimeMillis()) + 120000);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private Notification.Action bouton(int code, String action, String mot, int icone) {
        PendingIntent p = PendingIntent.getService(this, code, new Intent(this, LectureService.class).setAction(action), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Action.Builder(Icon.createWithResource(this, icone), mot, p).build();
    }

    private void charger(String f) {
        if (f == null) f = "";
        if (f.equals(art)) return;
        art = f;
        image = null;
        if (f.isEmpty()) return;
        try (InputStream s = getAssets().open("public/" + f)) {
            image = BitmapFactory.decodeStream(s);
        } catch (Exception e) {}
    }

    @Override
    public void onTaskRemoved(Intent i) {
        stopSelf(); // appli fermée depuis la liste des applis : la page web, donc le son, s'arrête aussi
    }

    @Override
    public void onDestroy() {
        main.removeCallbacks(limite);
        if (actif == this) actif = null;
        session.setActive(false);
        session.release();
        stopForeground(true);
        super.onDestroy();
    }
}
