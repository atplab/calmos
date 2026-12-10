package com.nextonset.calmos;

import android.os.Build;
import android.view.Display;
import android.view.Window;
import android.view.WindowManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* v1789 : fréquence de l'écran choisie dans Réglages > Images par seconde (shared/core/images-par-seconde.js).
   30, 45 ou 60 i/s : l'écran passe en mode 60 Hz (moins de travail pour tout, animations CSS comprises).
   90 ou 120 : le système choisit lui-même (fréquence adaptative d'origine). */
@CapacitorPlugin(name = "CalmosEcran")
public class EcranPlugin extends Plugin {
    @PluginMethod
    public void frequence(PluginCall call) {
        final float hz = call.getFloat("hz", 60f);
        getActivity().runOnUiThread(() -> {
            try {
                Window w = getActivity().getWindow();
                WindowManager.LayoutParams lp = w.getAttributes();
                int id = 0;
                if (hz <= 60f) {
                    Display d = Build.VERSION.SDK_INT >= 30 ? getActivity().getDisplay() : w.getWindowManager().getDefaultDisplay();
                    Display.Mode cur = d.getMode();
                    float best = Float.MAX_VALUE;
                    for (Display.Mode m : d.getSupportedModes()) {
                        if (m.getPhysicalWidth() != cur.getPhysicalWidth() || m.getPhysicalHeight() != cur.getPhysicalHeight()) continue;
                        float r = m.getRefreshRate();
                        if (r >= 59f && r < best) { best = r; id = m.getModeId(); }
                    }
                }
                lp.preferredDisplayModeId = id; // 0 = au choix du système
                w.setAttributes(lp);
                call.resolve();
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        });
    }
}
