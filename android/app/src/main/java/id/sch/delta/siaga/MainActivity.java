package id.sch.delta.siaga;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Plugin widget harus didaftarkan sebelum super.onCreate
        // agar jembatan Capacitor mengenalnya (aturan Capacitor).
        registerPlugin(SiagaWidgetPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        buatKanalNotifikasi();
        tangkapTujuanWidget(getIntent());
        SiagaWidgetProvider.perbaruiSemua(this);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        tangkapTujuanWidget(intent);
    }

    /**
     * Ketukan widget membuka aplikasi dengan data siaga://widget/sos
     * atau siaga://widget/absen; pintasan tekan lama ikon memakai
     * siaga://shortcut/absen, siaga://shortcut/sos, dan
     * siaga://shortcut/cari. Tujuannya dititipkan ke plugin dan
     * dibaca aplikasi (ambilTujuan) setelah siap/login, sekali saja.
     * SOS hanya membuka form SOS, tidak pernah mengirim langsung.
     */
    private void tangkapTujuanWidget(Intent intent) {
        if (intent == null) return;
        Uri data = intent.getData();
        if (data == null || !"siaga".equals(data.getScheme())) return;
        String induk = data.getHost();
        if (!"widget".equals(induk) && !"shortcut".equals(induk)) return;
        String jalur = data.getPath();
        if ("/sos".equals(jalur)) {
            SiagaWidgetPlugin.tujuanTertunda = "sos";
        } else if ("/absen".equals(jalur)) {
            SiagaWidgetPlugin.tujuanTertunda = "absen";
        } else if ("/cari".equals(jalur)) {
            SiagaWidgetPlugin.tujuanTertunda = "cari";
        }
    }

    /**
     * Kanal v4 dibuat native karena plugin Capacitor tidak mengenal
     * bypassDnd. setBypassDnd(true) hanya benar-benar aktif bila pengguna
     * mengizinkan akses kebijakan notifikasi (ACCESS_NOTIFICATION_POLICY)
     * sekali di pengaturan HP; tanpa izin itu Android mengabaikannya.
     * Kanal lama dihapus setelah v4 terdaftar agar kategori tidak menumpuk.
     */
    private void buatKanalNotifikasi() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return;
        buatKanal(nm, "sos_v4", "SOS PMR",
                "Sinyal SOS anggota yang membutuhkan bantuan");
        buatKanal(nm, "info_v4", "Info PMR",
                "Pengumuman, agenda, dan keputusan izin");
        if (nm.getNotificationChannel("sos_v4") != null
                && nm.getNotificationChannel("info_v4") != null) {
            for (String lama : new String[]{"sos", "info", "sos_v2",
                    "info_v2", "sos_v3", "info_v3"}) {
                nm.deleteNotificationChannel(lama);
            }
        }
    }

    private void buatKanal(NotificationManager nm, String id, String nama,
                           String deskripsi) {
        NotificationChannel kanal = new NotificationChannel(
                id, nama, NotificationManager.IMPORTANCE_HIGH);
        kanal.setDescription(deskripsi);
        kanal.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        kanal.enableVibration(true);
        kanal.enableLights(true);
        kanal.setLightColor(Color.parseColor("#c8102e"));
        kanal.setBypassDnd(true);
        nm.createNotificationChannel(kanal);
    }
}
