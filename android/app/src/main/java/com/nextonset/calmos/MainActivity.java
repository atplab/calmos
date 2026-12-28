package com.nextonset.calmos;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import java.io.File;

public class MainActivity extends BridgeActivity {
    /* Nettoyage automatique du cache : au-delà de 15 Mo (cache web, code compilé, fichiers temporaires), on le vide.
       Rien d'important n'y est rangé : progression et mises à jour sont ailleurs. */
    private static final long MAX = 15L * 1024 * 1024;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        /* au démarrage, avant que la page web ne s'ouvre : tout le cache peut partir sans risque (y compris le code compilé) */
        try {
            if (size(getCacheDir()) + size(getCodeCacheDir()) >= MAX) { empty(getCacheDir()); empty(getCodeCacheDir()); }
        } catch (Exception e) {}
        registerPlugin(EcranPlugin.class); // v1789 : fréquence de l'écran (Réglages > Images par seconde)
        registerPlugin(LecturePlugin.class); // v2167 : son écran éteint (Dormir, lecteur de musique)
        super.onCreate(savedInstanceState);
        /* « Taille de la police » du téléphone (v2189) : Android agrandissait tous les textes de la page, jusqu'à les faire sortir des
           boutons et de l'écran. On suit le réglage jusqu'à 110 %. « Zoom de l'écran », lui, est suivi en entier par la page. */
        try {
            android.webkit.WebSettings w = getBridge().getWebView().getSettings();
            if (w.getTextZoom() > 110) w.setTextZoom(110);
        } catch (Exception e) {}
    }

    private static void empty(File d) {
        File[] l = d == null ? null : d.listFiles();
        if (l != null) for (File f : l) del(f);
    }

    @Override
    public void onStop() {
        super.onStop();
        trim(); // en arrière-plan : seulement le cache web (une mise à jour peut être en cours)
    }

    private void trim() {
        new Thread(() -> {
            try {
                if (size(getCacheDir()) + size(getCodeCacheDir()) < MAX) return;
                runOnUiThread(() -> {
                    try { if (getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().clearCache(true); } catch (Exception e) {}
                });
            } catch (Exception e) {}
        }).start();
    }

    private static long size(File f) {
        if (f == null || !f.exists()) return 0;
        if (f.isFile()) return f.length();
        long n = 0;
        File[] l = f.listFiles();
        if (l != null) for (File c : l) n += size(c);
        return n;
    }

    private static void del(File f) {
        File[] l = f.listFiles();
        if (l != null) for (File c : l) del(c);
        f.delete();
    }
}
