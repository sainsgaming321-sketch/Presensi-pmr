package id.sch.delta.siaga;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.widget.RemoteViews;

/**
 * Widget layar utama Siaga Delta (2.72.0): jadwal latihan berikutnya,
 * streak, dan tombol SOS yang membuka aplikasi.
 *
 * Data ditulis aplikasi (WebView) lewat SiagaWidgetPlugin ke
 * SharedPreferences "siaga_widget" setiap aplikasi dibuka/data berubah.
 * Widget TIDAK realtime: ia menampilkan data terakhir yang ditulis
 * aplikasi, diperbarui saat aplikasi dibuka, saat plugin meminta
 * pembaruan, dan berkala oleh sistem (updatePeriodMillis).
 */
public class SiagaWidgetProvider extends AppWidgetProvider {

    public static final String PREFS = "siaga_widget";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            manager.updateAppWidget(id, bangunTampilan(context));
        }
    }

    /** Minta sistem menggambar ulang semua widget Siaga Delta. */
    public static void perbaruiSemua(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(
                new ComponentName(context, SiagaWidgetProvider.class));
        for (int id : ids) {
            manager.updateAppWidget(id, bangunTampilan(context));
        }
    }

    private static RemoteViews bangunTampilan(Context context) {
        SharedPreferences prefs =
                context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        RemoteViews views = new RemoteViews(
                context.getPackageName(), R.layout.widget_siaga);
        views.setTextViewText(R.id.widget_judul,
                prefs.getString("judul", "Siaga Delta · PMR Delta"));
        views.setTextViewText(R.id.widget_latihan,
                prefs.getString("latihan", "Buka aplikasi untuk memuat jadwal"));
        views.setTextViewText(R.id.widget_detail,
                prefs.getString("detail", "SMAN 8 Kabupaten Tangerang"));
        views.setTextViewText(R.id.widget_streak,
                prefs.getString("streak", "Streak: -"));
        String diperbarui = prefs.getString("diperbarui", "");
        views.setTextViewText(R.id.widget_diperbarui,
                diperbarui == null || diperbarui.isEmpty()
                        ? "Data terakhir dari aplikasi"
                        : "Diperbarui " + diperbarui);

        views.setOnClickPendingIntent(R.id.widget_akar,
                bukaApp(context, "absen", 1));
        views.setOnClickPendingIntent(R.id.widget_sos,
                bukaApp(context, "sos", 2));
        return views;
    }

    private static PendingIntent bukaApp(Context context, String tujuan, int kode) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setAction(Intent.ACTION_VIEW);
        intent.setData(Uri.parse("siaga://widget/" + tujuan));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_ACTIVITY_CLEAR_TOP
                | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(context, kode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT
                        | PendingIntent.FLAG_IMMUTABLE);
    }
}
