package com.iagoanper.treino;

import android.graphics.Color;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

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

    @PluginMethod
    public void cor(PluginCall call) {
        int fundo = Color.parseColor(call.getString("hex", "#0E1116"));
        boolean claro = Boolean.TRUE.equals(call.getBoolean("claro", false));
        getActivity().runOnUiThread(() -> {
            Window w = getActivity().getWindow();
            w.getDecorView().setBackgroundColor(fundo);
            getBridge().getWebView().setBackgroundColor(fundo);
            WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
            c.setAppearanceLightStatusBars(claro);
            c.setAppearanceLightNavigationBars(claro);
            call.resolve();
        });
    }
}
