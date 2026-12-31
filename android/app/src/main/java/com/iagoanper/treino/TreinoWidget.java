package com.iagoanper.treino;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Widget do treino do dia. O app manda 14 dias prontos, então ele acompanha a data sozinho. */
public class TreinoWidget extends AppWidgetProvider {

    static final String PREF = "widget";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) desenha(c, m, id);
        agenda(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        desenha(c, m, id);
    }

    @Override
    public void onDisabled(Context c) {
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (a != null) a.cancel(virada(c));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        // virada do dia, troca de hora ou de fuso
        if ("com.iagoanper.treino.DIA".equals(i.getAction())) atualiza(c);
        else super.onReceive(c, i);
    }

    static void atualiza(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, TreinoWidget.class));
        for (int id : ids) desenha(c, m, id);
        if (ids.length > 0) agenda(c);
    }

    private static PendingIntent virada(Context c) {
        Intent i = new Intent(c, TreinoWidget.class).setAction("com.iagoanper.treino.DIA");
        return PendingIntent.getBroadcast(c, 7, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void agenda(Context c) {
        Calendar q = Calendar.getInstance();
        q.add(Calendar.DAY_OF_MONTH, 1);
        q.set(Calendar.HOUR_OF_DAY, 0);
        q.set(Calendar.MINUTE, 1);
        q.set(Calendar.SECOND, 0);
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (a != null) a.setWindow(AlarmManager.RTC, q.getTimeInMillis(), 10 * 60 * 1000L, virada(c));
    }

    private static int cor(JSONObject o, String k, String padrao) {
        try {
            return Color.parseColor(o.optString(k, padrao));
        } catch (Exception e) {
            return Color.parseColor(padrao);
        }
    }

    static void desenha(Context c, AppWidgetManager m, int id) {
        JSONObject o;
        try {
            o = new JSONObject(c.getSharedPreferences(PREF, Context.MODE_PRIVATE).getString("json", "{}"));
        } catch (Exception e) {
            o = new JSONObject();
        }
        String a = "Upei", t = "Abra o app", s = "Seu treino do dia aparece aqui.", k = "livre";
        JSONArray dias = o.optJSONArray("dias");
        if (dias != null) {
            String hoje = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            t = "Bora voltar?";
            s = "Toque para ver seu treino.";
            k = "treino";
            for (int i = 0; i < dias.length(); i++) {
                JSONObject d = dias.optJSONObject(i);
                if (d != null && hoje.equals(d.optString("d"))) {
                    a = d.optString("a");
                    t = d.optString("t");
                    s = d.optString("s");
                    k = d.optString("k");
                    break;
                }
            }
        }
        Bundle b = m.getAppWidgetOptions(id);
        int larg = b.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 180);
        int alt = b.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 70);
        // alguns aparelhos informam zero antes de medir
        if (larg <= 0) larg = 180;
        if (alt <= 0) alt = 70;
        boolean empe = larg < 170;
        RemoteViews v = new RemoteViews(c.getPackageName(), empe ? R.layout.widget_empe : R.layout.widget_deitado);
        v.setInt(R.id.w_fundo, "setColorFilter", cor(o, "bg", "#0E1116"));
        v.setTextViewText(R.id.w_a, a);
        v.setTextColor(R.id.w_a, cor(o, "lk", "#4FDC92"));
        v.setTextViewText(R.id.w_t, t);
        v.setTextColor(R.id.w_t, cor(o, "tx", "#F3F6F8"));
        v.setTextViewText(R.id.w_s, s);
        v.setTextColor(R.id.w_s, cor(o, "sb", "#A3AFBB"));
        // no tamanho menor fica só o essencial
        v.setViewVisibility(R.id.w_s, (empe ? alt >= 190 : alt >= 64) ? View.VISIBLE : View.GONE);
        if (!empe) v.setInt(R.id.w_s, "setMaxLines", alt >= 84 ? 2 : 1);
        if (empe) {
            v.setViewVisibility(R.id.w_i, alt >= 100 ? View.VISIBLE : View.GONE);
            v.setViewVisibility(R.id.w_a, alt >= 130 || alt < 100 ? View.VISIBLE : View.GONE);
        }
        File f = new File(c.getFilesDir(), "treino".equals(k) ? "w_chama.png" : "w_relax.png");
        Bitmap img = f.exists() ? BitmapFactory.decodeFile(f.getPath()) : null;
        if (img != null) v.setImageViewBitmap(R.id.w_i, img);
        else v.setImageViewResource(R.id.w_i, R.drawable.widget_lango);
        Intent abre = new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        v.setOnClickPendingIntent(R.id.w_raiz, PendingIntent.getActivity(c, 0, abre, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        v.setContentDescription(R.id.w_raiz, a + ". " + t + ". " + s);
        m.updateAppWidget(id, v);
    }
}
