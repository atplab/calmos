package com.nextonset.calmos;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* v2167 : pont entre shared/musique/lecture-fond.js et LectureService.
   poser({titre, texte, joue, image, fin, canal, motPause, motLecture, motArreter}), retirer(), évènement « action » {a}. */
@CapacitorPlugin(name = "CalmosLecture")
public class LecturePlugin extends Plugin {
    private static LecturePlugin moi = null;

    @Override
    public void load() {
        moi = this;
    }

    static void dire(String a) {
        LecturePlugin p = moi;
        if (p == null) {
            if (LectureService.actif != null) LectureService.actif.stopSelf();
            return;
        }
        JSObject o = new JSObject();
        o.put("a", a);
        p.notifyListeners("action", o);
    }

    @PluginMethod
    public void poser(final PluginCall call) {
        final Intent i = new Intent(getContext(), LectureService.class);
        for (String k : new String[] { "titre", "texte", "image", "canal", "motPause", "motLecture", "motArreter" }) i.putExtra(k, call.getString(k, ""));
        i.putExtra("joue", call.getBoolean("joue", true));
        i.putExtra("fin", call.getDouble("fin", 0d).longValue());
        getActivity().runOnUiThread(() -> {
            try {
                // déjà là : on change la notification, même écran éteint ; sinon on démarre, appli visible
                boolean ok = LectureService.actif != null ? LectureService.actif.montrer(i) : getContext().startService(i) != null;
                if (ok) call.resolve();
                else call.reject("lecture");
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        });
    }

    @PluginMethod
    public void retirer(final PluginCall call) {
        getActivity().runOnUiThread(() -> {
            getContext().stopService(new Intent(getContext(), LectureService.class));
            call.resolve();
        });
    }

    @Override
    protected void handleOnDestroy() {
        if (moi == this) moi = null;
        getContext().stopService(new Intent(getContext(), LectureService.class));
    }
}
