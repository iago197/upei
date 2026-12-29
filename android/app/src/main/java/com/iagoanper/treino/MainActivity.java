package com.iagoanper.treino;

import android.content.res.Configuration;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /** Mantém a tela ligada só durante o treino. */
    public class TelaLigada {
        @JavascriptInterface
        public void manter(boolean ligada) {
            runOnUiThread(() -> {
                if (ligada) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        bridge.getWebView().addJavascriptInterface(new TelaLigada(), "TelaLigada");
        cores();
    }

    @Override
    public void onConfigurationChanged(Configuration novaConfig) {
        super.onConfigurationChanged(novaConfig);
        cores();
    }

    private void cores() {
        boolean escuro = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        int fundo = ContextCompat.getColor(this, R.color.fundo);
        getWindow().getDecorView().setBackgroundColor(fundo);
        bridge.getWebView().setBackgroundColor(fundo);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setAppearanceLightStatusBars(!escuro);
        c.setAppearanceLightNavigationBars(!escuro);
    }
}
