package com.kinderdy.kids;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

public final class UpdateActivity extends Activity {
    private static final int UPDATE_REQUEST = 120;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private AppUpdateManager updates;
    private int checkId;
    private boolean required;
    private boolean inUpdate;
    private boolean returningFromStore;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        updates = AppUpdateManagerFactory.create(this);
        required = getPreferences(MODE_PRIVATE).getInt("requiredForBuild", 0) == BuildConfig.VERSION_CODE;
        inUpdate = saved != null && saved.getBoolean("inUpdate");
        returningFromStore = saved != null && saved.getBoolean("returningFromStore");
        if (inUpdate) show("Kemas kini sedang berlangsung…", null, null);
        else check();
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putBoolean("inUpdate", inUpdate);
        out.putBoolean("returningFromStore", returningFromStore);
    }

    @Override protected void onResume() {
        super.onResume();
        if (returningFromStore) {
            returningFromStore = false;
            check();
        }
    }

    private void check() {
        int request = ++checkId;
        show("Menyemak kemas kini…", null, null);
        Runnable timeout = () -> {
            if (active(request)) {
                checkId++;
                unavailable();
            }
        };
        handler.postDelayed(timeout, 5000);
        updates.getAppUpdateInfo().addOnCompleteListener(task -> {
            handler.removeCallbacks(timeout);
            if (!active(request)) return;
            if (!task.isSuccessful()) {
                unavailable();
                return;
            }
            var info = task.getResult();
            int availability = info.updateAvailability();
            boolean resumable = availability == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS;
            if (!resumable && availability != UpdateAvailability.UPDATE_AVAILABLE) {
                if (availability == UpdateAvailability.UPDATE_NOT_AVAILABLE) setRequired(false);
                unavailable();
                return;
            }
            setRequired(true);
            if (!resumable && !info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
                prompt();
                return;
            }
            try {
                inUpdate = updates.startUpdateFlowForResult(info, this,
                    AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build(), UPDATE_REQUEST);
            } catch (android.content.IntentSender.SendIntentException ignored) {
                inUpdate = false;
            }
            if (!inUpdate) prompt();
        });
    }

    private void setRequired(boolean value) {
        required = value;
        getPreferences(MODE_PRIVATE).edit()
            .putInt("requiredForBuild", value ? BuildConfig.VERSION_CODE : 0).apply();
    }

    private boolean active(int request) {
        return request == checkId && !isFinishing() && !isDestroyed();
    }

    private void unavailable() {
        if (required) prompt();
        else launchWeb();
    }

    private void launchWeb() {
        var intent = new Intent(this, com.google.androidbrowserhelper.trusted.LauncherActivity.class);
        Uri link = getIntent().getData();
        if (link != null && "https".equals(link.getScheme()) &&
                "shahadahadilah-blip.github.io".equals(link.getHost()) &&
                link.getPort() == -1 && link.getUserInfo() == null &&
                link.getPath() != null && link.getPath().startsWith("/kinderdy-kids/")) {
            intent.setData(link);
        }
        startActivity(intent);
        finish();
    }

    private void prompt() {
        show("Kemas kini KINDERDY KIDS untuk meneruskan.", "Cuba lagi", this::check);
    }

    private void show(String message, String button, Runnable action) {
        int padding = (int) (32 * getResources().getDisplayMetrics().density);
        var panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(android.view.Gravity.CENTER_VERTICAL);
        panel.setPadding(padding, padding, padding, padding);
        var label = new TextView(this);
        label.setText(message);
        label.setTextSize(22);
        panel.addView(label);
        if (action != null) {
            addButton(panel, button, action);
            addButton(panel, "Buka Google Play", this::openStore);
        }
        setContentView(panel);
    }

    private void addButton(LinearLayout panel, String label, Runnable action) {
        var button = new Button(this);
        button.setText(label);
        button.setOnClickListener(view -> action.run());
        panel.addView(button);
    }

    private void openStore() {
        try {
            returningFromStore = true;
            startActivity(new Intent(Intent.ACTION_VIEW,
                Uri.parse("https://play.google.com/store/apps/details?id=com.kinderdy.kids")));
        } catch (android.content.ActivityNotFoundException ignored) {
            returningFromStore = false;
            show("Google Play tidak dapat dibuka. Cuba semak semula.", "Cuba lagi", this::check);
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != UPDATE_REQUEST) return;
        inUpdate = false;
        if (result == RESULT_OK) check();
        else prompt();
    }

    @Override protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }
}
