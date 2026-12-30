package ai.aglit.aglitica;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.google.mlkit.genai.common.DownloadCallback;
import com.google.mlkit.genai.common.FeatureStatus;
import com.google.mlkit.genai.prompt.Generation;
import com.google.mlkit.genai.prompt.java.GenerativeModelFutures;
import org.json.JSONObject;
import java.util.Collections;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.util.Locale;

/** One full-screen web view showing the hosted game, and nothing else. */
public final class MainActivity extends Activity {
    private final Uri game = Uri.parse(BuildConfig.GAME_URL);
    private WebView web;
    private View offline;
    private TextView offlineText;
    private Object backCallback;
    private boolean firstPageDrawn;
    private boolean retriedRenderer;
    private String retryUrl = game.toString();
    private int linkGeneration;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setTheme(R.style.Theme_World);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);   // Chrome's inspector, debug builds only

        setContentView(R.layout.activity_main);
        web = findViewById(R.id.web);
        offline = findViewById(R.id.offline);
        offlineText = findViewById(R.id.offline_text);
        findViewById(R.id.offline_retry).setOnClickListener(v -> {
            retriedRenderer = false;
            offline.setVisibility(View.GONE);
            web.loadUrl(retryUrl);
        });

        setUpWebView();
        goFullScreen();
        listenForBack();
        // Restore the current page, never replay an old invite from the task's launch intent.
        if (state != null && web.restoreState(state) != null && web.getUrl() != null
                && isGame(Uri.parse(web.getUrl()))) return;
        String link = state == null ? gameLink(getIntent()) : null;
        if (link != null) retryUrl = link;
        web.loadUrl(retryUrl);
    }

    /** Only the game root is linkable. The site interprets all gameplay parameters. */
    private String gameLink(Intent intent) {
        if (intent == null || !Intent.ACTION_VIEW.equals(intent.getAction())
                || (intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return null;
        Uri link = intent.getData();
        if (link == null || !link.isHierarchical() || link.getEncodedAuthority() == null) return null;
        String path = link.getEncodedPath();
        if (!"".equals(path) && !"/".equals(path)) return null;
        String host = link.getEncodedAuthority().toLowerCase(Locale.ROOT);
        String query = link.getEncodedQuery();
        String fragment = link.getEncodedFragment();
        if ("aglitworld".equalsIgnoreCase(link.getScheme())) {
            if (!host.matches("[a-z][a-z0-9_-]{0,62}") || host.matches("auth|login|logout|callback|legal")) return null;
            if (!host.equals("open")) {
                if (link.getQueryParameterNames().contains("go")) return null;
                query = "go=" + host + (query == null || query.isEmpty() ? "" : "&" + query);
            }
        } else if (!"https".equalsIgnoreCase(link.getScheme())
                || !(host.equals("world.aglit.ai") || host.equals("world.aglit.ai:443"))) return null;

        // Never forward sign-in continuations, even from a direct intent targeting this activity.
        if (browserOnly(query) || browserOnly(fragment)) return null;
        return game.buildUpon().encodedQuery(query).encodedFragment(fragment).build().toString();
    }

    private static boolean browserOnly(String fields) {
        if (fields == null) return false;
        for (String item : fields.split("&")) {
            String key = Uri.decode(item.split("=", 2)[0]).toLowerCase(Locale.ROOT);
            if (key.matches("login|reauth|redirectto|access_token|id_token|refresh_token")) return true;
        }
        return false;
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String url = gameLink(intent);
        if (url == null || url.equals(game.toString())) return;
        int generation = ++linkGeneration;
        WebView page = web;
        if (offline.getVisibility() == View.VISIBLE || page.getUrl() == null || !isGame(Uri.parse(page.getUrl()))) {
            retryUrl = url;
            retriedRenderer = false;
            offline.setVisibility(View.GONE);
            page.loadUrl(url);
            return;
        }
        // Let the running game save and travel in place. Older clients read invitations
        // only at startup, so a hash-only change also needs a full navigation there.
        String script = "(function(url){"
                + "if(typeof window.__agliticaOpenLink==='function')return window.__agliticaOpenLink(url)===true;"
                + "history.replaceState(history.state,'',url);location.reload();return true;"
                + "})(" + JSONObject.quote(url) + ")";
        page.evaluateJavascript(script, result -> {
            if (generation != linkGeneration || page != web || isDestroyed()) return;
            if (result == null || "null".equals(result)) {
                retryUrl = url;
                page.loadUrl(url);
            }
        });
    }

    private GenerativeModelFutures model;

    private void installLocalChat() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
        WebViewCompat.addWebMessageListener(web, "worldModel", Collections.singleton("https://" + game.getAuthority()),
                (view, message, origin, main, reply) -> {
            if (!main || !isGame(origin) || view != web) return;
            try {
                JSONObject request = new JSONObject(message.getData());
                int id = request.getInt("id");
                String prompt = request.optString("prompt", "");
                if (prompt.length() > 4096) return;
                if (model == null) model = GenerativeModelFutures.from(Generation.INSTANCE.getClient());
                var status = model.checkStatus();
                java.util.concurrent.Executor ui = this::runOnUiThread;
                status.addListener(() -> {
                    try {
                        if (view != web) return;
                        int state = status.get();
                        if (prompt.isEmpty() && state == FeatureStatus.DOWNLOADABLE) {
                            if (!request.optBoolean("download", false)) {
                                reply.postMessage(id + ":downloadable");
                                return;
                            }
                            var download = model.download(new DownloadCallback() {});
                            download.addListener(() -> {
                                if (view != web) return;
                                try {
                                    download.get();
                                    reply.postMessage(id + ":ready");
                                } catch (Exception e) { reply.postMessage(id + ":failed"); }
                            }, ui);
                        } else if (prompt.isEmpty() && state == FeatureStatus.DOWNLOADING) {
                            reply.postMessage(id + ":downloading");
                        } else if (state != FeatureStatus.AVAILABLE) {
                            reply.postMessage(id + ":");
                        } else if (prompt.isEmpty()) {
                            reply.postMessage(id + ":ready");
                        } else {
                            var result = model.generateContent(prompt);
                            result.addListener(() -> {
                                try {
                                    String text = result.get().getCandidates().get(0).getText();
                                    reply.postMessage(id + ":" + (text == null ? "" : text));
                                } catch (Exception e) { reply.postMessage(id + ":"); }
                            }, ui);
                        }
                    } catch (Exception e) { reply.postMessage(id + ":"); }
                }, ui);
            } catch (Exception e) { /* Malformed or unsupported requests time out closed. */ }
        });
    }

    private void setUpWebView() {
        installLocalChat();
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
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);

        web.setBackgroundColor(Color.TRANSPARENT);   // the launch art stays behind until the page draws
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new GameClient());
    }

    // ---- full screen, rotation, cut-outs -------------------------------------------------------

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
        if (offline.getVisibility() == View.VISIBLE) {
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
        if (model != null) model.getGenerativeModel().close();
        if (Build.VERSION.SDK_INT >= 33 && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback((android.window.OnBackInvokedCallback) backCallback);
        }
        if (web != null) {
            ((FrameLayout) web.getParent()).removeView(web);
            web.destroy();
        }
        super.onDestroy();
    }

    private void life(String state) {
        if (web != null) web.evaluateJavascript("window.__agliticaLife&&window.__agliticaLife('" + state + "')", null);
    }

    private void showOffline(int message) {
        offlineText.setText(message);
        offline.setVisibility(View.VISIBLE);
    }

    private boolean isGame(Uri uri) {
        return "https".equalsIgnoreCase(uri.getScheme()) && uri.getUserInfo() == null
                && game.getHost().equalsIgnoreCase(uri.getHost()) && port(game) == port(uri);
    }

    private static int port(Uri uri) {
        return uri.getPort() == -1 ? 443 : uri.getPort();
    }

    private void openOutside(Uri uri, boolean signIn) {
        try {
            Intent view = new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE);
            if (!signIn) {
                startActivity(view);
                return;
            }
            // A plain ACTION_VIEW would match this app's own verified World link.
            view.setSelector(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_APP_BROWSER));
            try {
                startActivity(view);
            } catch (ActivityNotFoundException unavailable) {
                view.setSelector(null);
                Intent chooser = Intent.createChooser(view, null);
                chooser.putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, new ComponentName[]{getComponentName()});
                startActivity(chooser);
            }
            Toast.makeText(this, R.string.browser_sign_in, Toast.LENGTH_LONG).show();
        } catch (ActivityNotFoundException | SecurityException unavailable) {
            Toast.makeText(this, R.string.no_browser, Toast.LENGTH_SHORT).show();
        }
    }

    private final class GameClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri uri = req.getUrl();
            if (!req.isForMainFrame()) return !isGame(uri);
            if ("https".equalsIgnoreCase(uri.getScheme()) && uri.isHierarchical()
                    && uri.getUserInfo() == null && uri.getHost() != null) {
                // The hosted sign-in continuation is bound to this WebView’s cookie.
                // Start fresh in the browser. Never forward state, a token or a cookie.
                if ("1".equals(uri.getQueryParameter("login")) && uri.getQueryParameter("redirectTo") != null) {
                    openOutside(game, true);
                } else if (isGame(uri) && !uri.getPath().startsWith("/src/legal/")) {
                    return false;
                } else if (req.hasGesture()) {
                    openOutside(uri, false);
                }
            } else if ("mailto".equalsIgnoreCase(uri.getScheme()) && req.hasGesture()) {
                openOutside(uri, false);
            }
            return true;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            // shouldOverrideUrlLoading is not called for POSTs.
            if (req.isForMainFrame() && !isGame(req.getUrl()))
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null, null);
            return null;
        }

        @Override
        public void onPageStarted(WebView view, String url, Bitmap favicon) {
            if (!isGame(Uri.parse(url))) {
                view.stopLoading();
                showOffline(R.string.offline);
                return;
            }
            offline.setVisibility(View.GONE);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            if (offline.getVisibility() != View.VISIBLE) retryUrl = game.toString();
            if (!firstPageDrawn) {
                firstPageDrawn = true;
                getWindow().setBackgroundDrawableResource(R.color.ink);
            }
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
            if (req.isForMainFrame()) showOffline(R.string.offline);
        }

        @Override
        public void onReceivedHttpError(WebView view, WebResourceRequest req, WebResourceResponse res) {
            if (req.isForMainFrame() && res.getStatusCode() >= 400) showOffline(R.string.offline);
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
            // Never loop on a renderer crash or a low-memory device.
            if (retriedRenderer) showOffline(R.string.renderer_stopped);
            else {
                retriedRenderer = true;
                web.loadUrl(retryUrl);
            }
            return true;
        }
    }
}
