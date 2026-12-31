package com.iagoanper.treino;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Base64;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;

/** Tela ligada durante o treino e cor das barras do sistema conforme o tema. */
@CapacitorPlugin(name = "Tela")
public class TelaPlugin extends Plugin {

    @PluginMethod
    public void manter(PluginCall call) {
        boolean ligada = Boolean.TRUE.equals(call.getBoolean("ligada", false));
        getActivity().runOnUiThread(() -> {
            Window w = getActivity().getWindow();
            if (ligada) w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }

    /** Abre os ajustes de notificação deste app. */
    @PluginMethod
    public void ajustes(PluginCall call) {
        String app = getContext().getPackageName();
        try {
            Intent i = new Intent("android.settings.APP_NOTIFICATION_SETTINGS");
            i.putExtra("android.provider.extra.APP_PACKAGE", app);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception e) {
            // Android 7 ou anterior: abre os detalhes do app
            Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", app, null));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        }
        call.resolve();
    }

    /** Guarda os dados e os desenhos do widget e redesenha o que estiver na tela inicial. */
    @PluginMethod
    public void widget(PluginCall call) {
        Context c = getContext();
        try {
            String json = call.getString("json", "");
            c.getSharedPreferences(TreinoWidget.PREF, Context.MODE_PRIVATE).edit().putString("json", json.isEmpty() ? "{}" : json).commit();
            for (String n : new String[] { "chama", "relax" }) {
                File f = new File(c.getFilesDir(), "w_" + n + ".png");
                String b = call.getString(n, "");
                if (!b.isEmpty()) {
                    try (FileOutputStream o = new FileOutputStream(f)) {
                        o.write(Base64.decode(b, Base64.DEFAULT));
                    }
                } else if (json.isEmpty()) f.delete();
            }
            TreinoWidget.atualiza(c);
            call.resolve();
        } catch (Exception e) {
            call.reject("widget");
        }
    }

    /** Pede ao Android para colocar o widget na tela inicial. */
    @PluginMethod
    public void pino(PluginCall call) {
        boolean ok = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager m = AppWidgetManager.getInstance(getContext());
            if (m.isRequestPinAppWidgetSupported()) ok = m.requestPinAppWidget(new ComponentName(getContext(), TreinoWidget.class), null, null);
        }
        JSObject r = new JSObject();
        r.put("ok", ok);
        call.resolve(r);
    }

    @PluginMethod
    public void cor(PluginCall call) {
        int fundo = Color.parseColor(call.getString("hex", "#0E1116"));
        int base = Color.parseColor(call.getString("base", call.getString("hex", "#0E1116")));
        boolean claro = Boolean.TRUE.equals(call.getBoolean("claro", false));
        getActivity().runOnUiThread(() -> {
            Window w = getActivity().getWindow();
            // a cor de cima aparece atrás do relógio, e a de baixo, atrás dos botões do Android
            w.getDecorView().setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[] { fundo, base }));
            getBridge().getWebView().setBackgroundColor(base);
            WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
            c.setAppearanceLightStatusBars(claro);
            c.setAppearanceLightNavigationBars(claro);
            call.resolve();
        });
    }
}
