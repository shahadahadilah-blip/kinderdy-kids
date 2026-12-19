package com.kinderdy.familycontrol

import android.app.Activity
import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.ActivityNotFoundException
import android.content.Intent
import android.os.Bundle
import android.os.Process
import android.os.SystemClock
import android.provider.Settings
import android.text.InputType
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import java.util.Locale

class MonitorActivity : Activity() {
    private val storage by lazy { getSharedPreferences("observation", MODE_PRIVATE) }
    private val usage by lazy { getSystemService(UsageStatsManager::class.java) }
    private data class AppChoice(val id: String, val name: String)
    private var selected: AppChoice? = null
    private lateinit var content: LinearLayout

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val id = savedInstanceState?.getString("selection")
        val name = savedInstanceState?.getString("selectionName")
        if (id != null && name != null) selected = AppChoice(id, name)
        val scroll = ScrollView(this)
        content = LinearLayout(this).also { it.orientation = LinearLayout.VERTICAL }
        scroll.addView(content)
        scroll.setOnApplyWindowInsetsListener { view, insets ->
            @Suppress("DEPRECATION")
            view.setPadding(insets.systemWindowInsetLeft, insets.systemWindowInsetTop,
                insets.systemWindowInsetRight, insets.systemWindowInsetBottom)
            insets
        }
        val pad = (20 * resources.displayMetrics.density).toInt()
        content.setPadding(pad, pad, pad, pad)
        setContentView(scroll)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        outState.putString("selection", selected?.id)
        outState.putString("selectionName", selected?.name)
        super.onSaveInstanceState(outState)
    }

    override fun onResume() {
        super.onResume()
        refresh()
    }

    @Suppress("DEPRECATION")
    private fun hasUsageAccess(): Boolean {
        val ops = getSystemService(AppOpsManager::class.java)
        return ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), packageName) ==
            AppOpsManager.MODE_ALLOWED
    }

    private fun bootCount(): Int = Settings.Global.getInt(contentResolver, Settings.Global.BOOT_COUNT, -1)

    private fun refresh() {
        content.removeAllViews()
        text("KINDERDY Family Control", 24f)
        text("Prototaip pemantauan setempat. Aplikasi ini tidak menyekat telefon atau berkongsi rekod penggunaan.")
        val activeApp = storage.getString("app", null)
        if (!hasUsageAccess()) {
            if (activeApp != null) markInterrupted("Akses penggunaan ditarik. Baki terakhir dikekalkan.")
            if (activeApp != null) showActive()
            text("Untuk mengira masa, Android memerlukan Akses penggunaan. Aktifkan hanya jika anda bersetuju. Anda boleh menarik balik akses dalam Tetapan.")
            button("Buka tetapan Akses penggunaan") {
                try {
                    startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
                } catch (_: ActivityNotFoundException) {
                    text("Cari Akses penggunaan dalam Tetapan Android.")
                }
            }
            return
        }
        if (activeApp != null) {
            if (!storage.contains("interrupted")) readWindow(activeApp)
            showActive()
            if (!storage.contains("interrupted")) button("Segar semula kiraan") { refresh() }
            return
        }
        val current = selected
        text("Pilih satu aplikasi untuk sesi ujian dan masukkan bajet masa. Rekod hanya menyimpan jumlah penggunaan aplikasi pilihan.")
        button(current?.name ?: "Pilih aplikasi") { pickApp() }
        val minutes = EditText(this).apply {
            hint = "Bajet minit (1–180)"
            contentDescription = "Bajet minit (1–180)"
            inputType = InputType.TYPE_CLASS_NUMBER
            setText("30")
        }
        content.addView(minutes)
        button("Mula pemantauan") {
            val budget = minutes.text.toString().toIntOrNull()
            val boot = bootCount()
            when {
                current == null || budget == null || budget !in 1..180 -> minutes.error = "Pilih aplikasi dan masukkan 1 hingga 180 minit."
                boot < 0 -> text("Status but tidak tersedia. Sesi tidak dimulakan.")
                else -> {
                    val saved = storage.edit().clear()
                        .putString("app", current.id)
                        .putString("label", current.name)
                        .putInt("budget", budget * 60)
                        .putInt("boot", boot)
                        .putLong("wall", System.currentTimeMillis())
                        .putLong("mono", SystemClock.elapsedRealtime())
                        .commit()
                    if (saved) refresh() else text("Sesi tidak dapat disimpan.")
                }
            }
        }
    }

    private fun pickApp() {
        val apps = packageManager.queryIntentActivities(
            Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0
        ).filterNot { it.activityInfo.packageName in setOf(packageName, "com.kinderdy.kids") }
            .map { AppChoice(it.activityInfo.packageName, it.loadLabel(packageManager).toString()) }
            .distinctBy { it.id }
            .sortedBy { it.name.lowercase(Locale.ROOT) }
        if (apps.isEmpty()) {
            text("Tiada aplikasi dengan ikon pelancar untuk dipilih.")
            return
        }
        android.app.AlertDialog.Builder(this).setTitle("Pilih aplikasi")
            .setItems(apps.map { "${it.name} · ${it.id}" }.toTypedArray()) { _, index ->
                selected = apps[index]
                refresh()
            }.show()
    }

    private fun readWindow(app: String) {
        val start = storage.getLong("wall", 0)
        val end = System.currentTimeMillis()
        if (!sameClock(end - start, SystemClock.elapsedRealtime() - storage.getLong("mono", 0),
                storage.getInt("boot", -1), bootCount())) {
            markInterrupted("Jam, but atau tempoh sesi berubah. Baki terakhir dikekalkan.")
            return
        }
        val signals = mutableListOf<UsageSignal>()
        var shutdown = false
        try {
            val events = usage.queryEvents(start, end)
            if (events == null) {
                text("Android belum menyediakan rekod penggunaan. Cuba segar semula.")
                return
            }
            val raw = UsageEvents.Event()
            while (events.hasNextEvent() && events.getNextEvent(raw)) {
                val signal = when (raw.eventType) {
                    UsageEvents.Event.ACTIVITY_RESUMED -> Signal.RESUMED
                    UsageEvents.Event.ACTIVITY_PAUSED, UsageEvents.Event.ACTIVITY_STOPPED -> Signal.PAUSED
                    UsageEvents.Event.SCREEN_INTERACTIVE -> Signal.SCREEN_ON
                    UsageEvents.Event.SCREEN_NON_INTERACTIVE -> Signal.SCREEN_OFF
                    UsageEvents.Event.KEYGUARD_SHOWN -> Signal.LOCKED
                    UsageEvents.Event.KEYGUARD_HIDDEN -> Signal.UNLOCKED
                    UsageEvents.Event.DEVICE_SHUTDOWN, UsageEvents.Event.DEVICE_STARTUP -> Signal.DISCONTINUITY
                    else -> continue
                }
                signals.add(UsageSignal(raw.timeStamp, signal, "${raw.packageName}/${raw.className}", raw.packageName == app))
                if (signal == Signal.DISCONTINUITY) { shutdown = true; break }
            }
            val observed = measuredMillis(start, end, signals) / 1000
            val previous = storage.getLong("used", 0)
            val saved = storage.edit().putLong("used", maxOf(observed, previous)).commit()
            if (!saved) text("Kiraan terkini tidak dapat disimpan.")
            if (shutdown) markInterrupted("Sesi terganggu. Baki terakhir dikekalkan.")
        } catch (_: SecurityException) {
            markInterrupted("Akses penggunaan tidak tersedia. Baki terakhir dikekalkan.")
        }
    }

    private fun markInterrupted(reason: String) {
        storage.edit().putString("interrupted", reason).commit()
    }

    private fun showActive() {
        val used = storage.getLong("used", 0)
        val budget = storage.getInt("budget", 0).toLong()
        val remaining = (budget - used).coerceAtLeast(0)
        text(storage.getString("label", "Aplikasi pilihan").orEmpty(), 20f)
        text("Bajet ${clock(budget)} · Digunakan ${clock(used)}", 18f)
        text("Baki ${clock(remaining)}", 28f)
        val interruption = storage.getString("interrupted", null)
        if (interruption != null) text(interruption)
        else when (remaining) {
            0L -> text("Masa tamat.")
            in 1..60 -> text("Baki 1 minit atau kurang.")
            in 61..300 -> text("Baki 5 minit atau kurang.")
        }
        button("Tamat sesi") {
            android.app.AlertDialog.Builder(this).setMessage("Tamatkan sesi dan padam kiraan sesi ini?")
                .setNegativeButton("Kembali", null)
                .setPositiveButton("Tamat sesi") { _, _ ->
                    if (storage.edit().clear().commit()) refresh() else text("Sesi tidak dapat dipadam.")
                }.show()
        }
    }

    private fun text(value: String, size: Float = 16f) {
        content.addView(TextView(this).apply { text = value; textSize = size; setPadding(0, 12, 0, 12) })
    }

    private fun button(label: String, action: () -> Unit) {
        content.addView(Button(this).apply { text = label; setOnClickListener { action() } })
    }

    private fun clock(seconds: Long): String = String.format(Locale.ROOT, "%02d:%02d", seconds / 60, seconds % 60)
}
