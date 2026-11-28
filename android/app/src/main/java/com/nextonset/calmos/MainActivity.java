package com.nextonset.calmos;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import java.io.File;

public class MainActivity extends BridgeActivity {
    /* Nettoyage automatique du cache : au-delà de 30 Mo (cache web, code compilé, fichiers temporaires), on le vide.
       Rien d'important n'y est rangé : progression et mises à jour sont ailleurs. */
    private static final long MAX = 30L * 1024 * 1024;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        trim(true);
    }

    @Override
    public void onStop() {
        super.onStop();
        trim(false); // en arrière-plan : seulement le cache web (une mise à jour peut être en cours)
    }

    private void trim(boolean files) {
        new Thread(() -> {
            try {
                if (size(getCacheDir()) + size(getCodeCacheDir()) < MAX) return;
                runOnUiThread(() -> {
                    try { if (getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().clearCache(true); } catch (Exception e) {}
                });
                if (!files) return;
                File[] l = getCacheDir().listFiles();
                if (l != null) for (File f : l) if (!f.getName().equals("WebView")) del(f);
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
