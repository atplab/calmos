package com.nextonset.calmos;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import java.io.File;

public class MainActivity extends BridgeActivity {
    /* Nettoyage automatique du cache : au-delà de 15 Mo (cache web, code compilé, fichiers temporaires), on le vide.
       Progression et mises à jour installées sont ailleurs. MAJ (capgo_downloads) est à part : ce sont les fichiers déjà reçus, que la
       mise à jour suivante réutilise. Les effacer faisait tout retélécharger à chaque fois (24 Mo, janv. 2027). On y enlève seulement la
       page (changée à chaque version, ≈ 26 Mo, jamais réutilisée) et, au-delà de MAX_MAJ, les plus vieux fichiers. */
    private static final long MAX = 15L * 1024 * 1024, MAX_MAJ = 40L * 1024 * 1024;
    private static final String MAJ = "capgo_downloads";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        /* au démarrage, avant que la page web ne s'ouvre : tout le cache peut partir sans risque (y compris le code compilé) */
        try {
            if (poids() >= MAX) { empty(getCacheDir()); empty(getCodeCacheDir()); }
            alleger(new File(getCacheDir(), MAJ));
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
        if (l != null) for (File f : l) if (!MAJ.equals(f.getName())) del(f);
    }

    /* le cache, sans les fichiers de mise à jour */
    private long poids() {
        return size(getCacheDir()) - size(new File(getCacheDir(), MAJ)) + size(getCodeCacheDir());
    }

    private static void alleger(File d) {
        File[] l = d.listFiles();
        if (l == null) return;
        long n = 0;
        for (File f : l) {
            if (f.getName().endsWith("_index.html")) del(f);
            else n += size(f);
        }
        if (n <= MAX_MAJ) return;
        java.util.Arrays.sort(l, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
        for (File f : l) {
            if (n <= MAX_MAJ) return;
            n -= size(f);
            del(f);
        }
    }

    @Override
    public void onStop() {
        super.onStop();
        trim(); // en arrière-plan : seulement le cache web (une mise à jour peut être en cours)
    }

    private void trim() {
        new Thread(() -> {
            try {
                if (poids() < MAX) return;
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
