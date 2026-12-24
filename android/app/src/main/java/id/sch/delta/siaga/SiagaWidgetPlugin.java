package id.sch.delta.siaga;

import android.content.Context;
import android.content.SharedPreferences;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Jembatan aplikasi (WebView) ke widget layar utama.
 *
 * simpan(): menulis payload jadwal/streak ke SharedPreferences yang
 * dibaca SiagaWidgetProvider, lalu meminta widget digambar ulang.
 * ambilTujuan(): tujuan ketukan widget ("sos"/"absen") yang dititipkan
 * MainActivity dari intent siaga://widget/...; dibaca sekali lalu
 * dihapus agar tidak terpicu berulang.
 */
@CapacitorPlugin(name = "SiagaWidget")
public class SiagaWidgetPlugin extends Plugin {

    /** Tujuan widget yang menunggu dibaca aplikasi; diisi MainActivity. */
    static volatile String tujuanTertunda = "";

    @PluginMethod
    public void simpan(PluginCall call) {
        Context context = getContext();
        SharedPreferences.Editor editor = context
                .getSharedPreferences(SiagaWidgetProvider.PREFS, Context.MODE_PRIVATE)
                .edit();
        editor.putString("judul", aman(call.getString("judul"), "Siaga Delta · PMR Delta"));
        editor.putString("latihan", aman(call.getString("latihan"), "Belum ada jadwal latihan"));
        editor.putString("detail", aman(call.getString("detail"), ""));
        editor.putString("streak", aman(call.getString("streak"), "Streak: -"));
        editor.putString("diperbarui", aman(call.getString("diperbarui"), ""));
        editor.apply();
        SiagaWidgetProvider.perbaruiSemua(context);
        call.resolve();
    }

    @PluginMethod
    public void ambilTujuan(PluginCall call) {
        JSObject hasil = new JSObject();
        hasil.put("tujuan", tujuanTertunda == null ? "" : tujuanTertunda);
        tujuanTertunda = "";
        call.resolve(hasil);
    }

    private static String aman(String nilai, String bawaan) {
        if (nilai == null) return bawaan;
        String bersih = nilai.trim();
        return bersih.length() > 120 ? bersih.substring(0, 120) : bersih;
    }
}
