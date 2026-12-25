package ai.aglit.aglitica;

import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.TextView;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;

/** One full-screen web view showing the hosted game, and nothing else. */
public final class MainActivity extends Activity {
    private static final String CALLBACK_SCHEME = "ai.aglit.aglitica";
    private static final String VERIFIER_KEY = "signin.verifier";

    private Uri game;
    private WebView web;
    private View offline;
    private TextView offlineText;
    private Button offlineRetry;
    private Object backCallback;
    private boolean firstPageDrawn;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setTheme(R.style.Theme_Aglitica);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);   // Chrome's inspector, debug builds only

        Uri parsed = Uri.parse(BuildConfig.GAME_URL == null ? "" : BuildConfig.GAME_URL.trim());
        String scheme = parsed.getScheme() == null ? "" : parsed.getScheme().toLowerCase();
        game = (scheme.equals("https") || scheme.equals("http")) && parsed.getHost() != null ? parsed : null;

        setContentView(R.layout.activity_main);
        web = findViewById(R.id.web);
        offline = findViewById(R.id.offline);
        offlineText = findViewById(R.id.offline_text);
        offlineRetry = findViewById(R.id.offline_retry);
        offlineRetry.setOnClickListener(v -> tryAgain());

        setUpWebView();
        goFullScreen();
        listenForBack();

        if (game == null) {
            showOffline("This build has no game address. Set it in game.properties and build again.", false);
        } else if (state != null && web.restoreState(state) != null) {
            // the page comes back as it was after the system recreated the activity
        } else if (!handleSignInReturn(getIntent())) {
            web.loadUrl(game.toString());
        }
    }

    private void setUpWebView() {
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);        // the save lives in the page's storage, kept across closing and updates
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setOffscreenPreRaster(true);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);

        web.setBackgroundColor(Color.TRANSPARENT);   // the launch art stays behind until the page draws
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        web.addJavascriptInterface(new Bridge(), "AgliticaAndroid");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new GameClient());
    }

    // ---- full screen, landscape, cut-outs -------------------------------------------------------

    @SuppressWarnings("deprecation")   // setDecorFitsSystemWindows: still needed on Android 11 to 14
    private void goFullScreen() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            w.setAttributes(lp);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            hideBarsLegacy(w);
        }
    }

    @SuppressWarnings("deprecation")
    private static void hideBarsLegacy(Window w) {
        w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) goFullScreen();
    }

    // ---- back button: closes a menu first ------------------------------------------------------

    private void listenForBack() {
        if (Build.VERSION.SDK_INT >= 33) {
            android.window.OnBackInvokedCallback cb = this::askGameAboutBack;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, cb);
            backCallback = cb;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        askGameAboutBack();   // only reached below Android 13
    }

    /** The game closes an open menu or pauses; on the pause menu it says no and the app steps back to the phone. */
    private void askGameAboutBack() {
        if (game == null || offline.getVisibility() == View.VISIBLE) {
            moveTaskToBack(true);
            return;
        }
        web.evaluateJavascript("(function(){try{return !!(window.__agliticaBack&&window.__agliticaBack());}catch(e){return false;}})()",
                result -> { if (!"true".equals(result)) moveTaskToBack(true); });
    }

    // ---- background and coming back --------------------------------------------------------------

    @Override
    protected void onPause() {
        life("pause");   // the page pauses the world and saves as it goes hidden
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        life("resume");
        goFullScreen();
    }

    @Override
    protected void onStop() {
        CookieManager.getInstance().flush();
        super.onStop();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onDestroy() {
        disconnectAlerts();
        if (Build.VERSION.SDK_INT >= 33 && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback((android.window.OnBackInvokedCallback) backCallback);
        }
        if (web != null) {
            web.removeJavascriptInterface("AgliticaAndroid");
            web.destroy();
        }
        super.onDestroy();
    }

    private void life(String state) {
        if (web != null) web.evaluateJavascript("window.__agliticaLife&&window.__agliticaLife('" + state + "')", null);
    }

    // ---- lost connection --------------------------------------------------------------------------

    private void showOffline(String text, boolean canRetry) {
        offlineText.setText(text);
        offlineRetry.setVisibility(canRetry ? View.VISIBLE : View.GONE);
        offline.setVisibility(View.VISIBLE);
    }

    private void tryAgain() {
        if (game == null) return;
        offline.setVisibility(View.GONE);
        web.loadUrl(game.toString());
    }

    private boolean isGame(Uri u) {
        if (game == null || u == null || u.getHost() == null) return false;
        return game.getScheme().equalsIgnoreCase(u.getScheme())
                && game.getHost().equalsIgnoreCase(u.getHost())
                && game.getPort() == u.getPort();
    }

    private void openOutside(Uri u) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, u);
            i.addCategory(Intent.CATEGORY_BROWSABLE);
            startActivity(i);
        } catch (ActivityNotFoundException ignored) {
            // no browser on the phone: the link simply does nothing
        }
    }

    private final class GameClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (isGame(u)) {
                if (req.isForMainFrame() && "/auth/login".equals(u.getPath())) {
                    signIn(u);
                    return true;
                }
                return false;
            }
            String scheme = u.getScheme() == null ? "" : u.getScheme().toLowerCase();
            // a page from elsewhere never loads in the app; a link the player follows opens in the browser
            if (req.isForMainFrame() && (scheme.equals("https") || scheme.equals("http") || scheme.equals("mailto"))) openOutside(u);
            return true;
        }

        @Override
        public void onPageStarted(WebView view, String url, Bitmap favicon) {
            disconnectAlerts();
            offline.setVisibility(View.GONE);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            connectAlerts(view, Uri.parse(url));
            if (!firstPageDrawn) {
                firstPageDrawn = true;
                getWindow().setBackgroundDrawableResource(R.color.ink);
            }
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
            if (req.isForMainFrame()) showOffline(getString(R.string.offline), true);
        }

        @Override
        public void onReceivedHttpError(WebView view, WebResourceRequest req, WebResourceResponse res) {
            if (req.isForMainFrame() && res.getStatusCode() >= 500) showOffline(getString(R.string.offline), true);
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            // the system ended the page to free memory: build a fresh view; the save is already in storage
            FrameLayout parent = (FrameLayout) view.getParent();
            int index = parent.indexOfChild(view);
            parent.removeView(view);
            view.destroy();
            web = new WebView(MainActivity.this);
            web.setId(R.id.web);
            parent.addView(web, index, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
            setUpWebView();
            if (game != null) web.loadUrl(game.toString());
            return true;
        }
    }

    // ---- calls from the page ----------------------------------------------------------------------

    final class Bridge {
        @JavascriptInterface
        public void vibrate(int ms) {
            long len = Math.max(1, Math.min(80, ms));
            Vibrator v = getSystemService(Vibrator.class);
            if (v == null || !v.hasVibrator()) return;
            v.vibrate(VibrationEffect.createOneShot(len, VibrationEffect.DEFAULT_AMPLITUDE));
        }

        @JavascriptInterface
        public void awake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }

    // ---- signing in -------------------------------------------------------------------------------

    /** Google refuses to sign in inside a web view, so /auth/login opens in the phone's browser
        (a Custom Tab where one exists) and comes back to ai.aglit.aglitica://auth?code=...  See SIGN-IN.md. */
    private void signIn(Uri login) {
        String verifier = randomVerifier();
        getPreferences(MODE_PRIVATE).edit().putString(VERIFIER_KEY, verifier).apply();
        Uri url = login.buildUpon()
                .appendQueryParameter("app", "android")
                .appendQueryParameter("challenge", challengeFor(verifier))
                .build();
        Intent i = new Intent(Intent.ACTION_VIEW, url);
        i.addCategory(Intent.CATEGORY_BROWSABLE);
        Bundle extras = new Bundle();
        extras.putBinder("android.support.customtabs.extra.SESSION", null);   // asks for a Custom Tab without a library
        i.putExtras(extras);
        try { startActivity(i); } catch (ActivityNotFoundException ignored) { /* Continue local still works */ }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleSignInReturn(intent);
    }

    private boolean handleSignInReturn(Intent intent) {
        Uri back = intent == null ? null : intent.getData();
        if (back == null || !CALLBACK_SCHEME.equals(back.getScheme()) || !"auth".equals(back.getHost())) return false;
        String code = back.getQueryParameter("code");
        String verifier = getPreferences(MODE_PRIVATE).getString(VERIFIER_KEY, null);
        getPreferences(MODE_PRIVATE).edit().remove(VERIFIER_KEY).apply();
        if (game == null || code == null || verifier == null) return false;
        String body = "code=" + Uri.encode(code) + "&verifier=" + Uri.encode(verifier);
        Uri finish = game.buildUpon().path("/auth/app").clearQuery().build();
        web.postUrl(finish.toString(), body.getBytes(StandardCharsets.UTF_8));
        return true;
    }

    private static String randomVerifier() {
        byte[] b = new byte[32];
        new SecureRandom().nextBytes(b);
        return Base64.encodeToString(b, Base64.URL_SAFE | Base64.NO_PADDING | Base64.NO_WRAP);
    }

    private static String challengeFor(String verifier) {
        try {
            byte[] d = MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII));
            return Base64.encodeToString(d, Base64.URL_SAFE | Base64.NO_PADDING | Base64.NO_WRAP);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    // A dedicated port goes only to the HTTPS main frame. JavascriptInterface
    // is visible to every iframe, so it must never handle notification requests.
    private static final int ALERT_ID = 42;
    private static final String CHANNEL = "party-invites";
    private WebMessagePort alerts, requesting;
    private boolean enabled;
    private long lastInvite = -20000;

    private void disconnectAlerts() {
        if (alerts != null) alerts.close();
        alerts = null;
        enabled = false;
        getSystemService(NotificationManager.class).cancel(ALERT_ID);
    }

    private void connectAlerts(WebView view, Uri page) {
        if (alerts != null || !isGame(page) || !"https".equals(game.getScheme())) return;
        WebMessagePort[] ports = view.createWebMessageChannel();
        alerts = ports[0];
        alerts.setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
            @Override public void onMessage(WebMessagePort port, WebMessage message) {
                if (port != alerts) return;
                NotificationManager manager = getSystemService(NotificationManager.class);
                String action = message.getData();
                if ("enable".equals(action)) {
                    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                            != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                        if (requesting != null) { port.postMessage(new WebMessage("off")); return; }
                        requesting = port;
                        requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, ALERT_ID);
                    } else finishEnable();
                } else if ("disable".equals(action) || "clear".equals(action)) {
                    if ("disable".equals(action)) enabled = false;
                    manager.cancel(ALERT_ID);
                } else if ("invite".equals(action) && enabled && manager.areNotificationsEnabled()) {
                    long now = android.os.SystemClock.elapsedRealtime();
                    if (now - lastInvite < 20000) return;
                    lastInvite = now;
                    Intent open = new Intent(MainActivity.this, MainActivity.class)
                            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                    Notification invite = new Notification.Builder(MainActivity.this, CHANNEL)
                            .setSmallIcon(android.R.drawable.ic_dialog_info)
                            .setContentTitle("Party invitation")
                            .setContentText("Return to the game to respond.")
                            .setContentIntent(PendingIntent.getActivity(MainActivity.this, 0, open, PendingIntent.FLAG_IMMUTABLE))
                            .setTimeoutAfter(20000).setAutoCancel(true).build();
                    try { manager.notify(ALERT_ID, invite); }
                    catch (SecurityException revoked) { enabled = false; }
                }
            }
        });
        Uri origin = new Uri.Builder().scheme("https").encodedAuthority(game.getEncodedAuthority()).build();
        view.postWebMessage(new WebMessage("partyAlerts", new WebMessagePort[]{ports[1]}), origin);
    }

    private void finishEnable() {
        NotificationManager manager = getSystemService(NotificationManager.class);
        NotificationChannel channel = new NotificationChannel(CHANNEL, "Party invitations", NotificationManager.IMPORTANCE_HIGH);
        channel.setSound(null, null);
        manager.createNotificationChannel(channel);
        enabled = manager.areNotificationsEnabled()
                && manager.getNotificationChannel(CHANNEL).getImportance() != NotificationManager.IMPORTANCE_NONE;
        alerts.postMessage(new WebMessage(enabled ? "on" : "off"));
    }

    @Override public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request, permissions, results);
        if (request == ALERT_ID) {
            if (alerts != null && requesting == alerts) finishEnable();
            requesting = null;
        }
    }
}
