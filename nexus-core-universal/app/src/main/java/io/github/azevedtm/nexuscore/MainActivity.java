package io.github.azevedtm.nexuscore;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.Toast;
import android.widget.FrameLayout;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONTokener;

public final class MainActivity extends Activity {
    private static final int READ = 10, WRITE = 11;
    private static final String BASE = "https://appassets.androidplatform.net/";
    private WebView web;
    private FeedDialog feed;
    private ValueCallback<Uri[]> pending;
    private byte[] payload;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        feed = new FeedDialog(this,web);
        // Keep the emulator's software GPU from repeating WebView texture tiles.
        if ("ranchu".equals(Build.HARDWARE) || "goldfish".equals(Build.HARDWARE))
            web.setLayerType(android.view.View.LAYER_TYPE_SOFTWARE, null);
        web.setBackgroundColor(Color.rgb(9,15,23));
        root.addView(web);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets s = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(s.left,s.top,s.right,s.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // URI escolhida no seletor do sistema
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setUserAgentString(settings.getUserAgentString() + " NexusAndroid/4");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                if (request.isForMainFrame()) {
                    switch (request.getUrl().toString()) {
                        case "nexus:export": exportJson(); break;
                        case "nexus:panel-on": setPanel(true); break;
                        case "nexus:panel-off": setPanel(false); break;
                        default: feed.handle(request.getUrl().toString()); break;
                    }
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (pending != null) pending.onReceiveValue(null);
                pending = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,
                    new String[]{"application/json","text/plain","application/octet-stream"});
                try { startActivityForResult(i, READ); }
                catch (RuntimeException e) { pending.onReceiveValue(null); pending=null; message("Seletor indisponível"); }
                return true;
            }
        });
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        try (InputStream input = getAssets().open("index.html");
             ByteArrayOutputStream data = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            int len;
            while ((len=input.read(buf)) != -1) data.write(buf,0,len);
            web.loadDataWithBaseURL(BASE, data.toString("UTF-8"), "text/html", "UTF-8", null);
        } catch (IOException e) { message("Não foi possível carregar o painel."); }
    }

    private void setPanel(boolean on) {
        final int keep = android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
        if (on) getWindow().addFlags(keep);
        else getWindow().clearFlags(keep);
        if (Build.VERSION.SDK_INT >= 30) {
            android.view.WindowInsetsController bars = getWindow().getInsetsController();
            if (bars == null) return;
            if (on) {
                bars.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(WindowInsets.Type.systemBars());
            } else bars.show(WindowInsets.Type.systemBars());
        } else {
            int flags = android.view.View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
                android.view.View.SYSTEM_UI_FLAG_FULLSCREEN | android.view.View.SYSTEM_UI_FLAG_HIDE_NAVIGATION;
            getWindow().getDecorView().setSystemUiVisibility(on ? flags : 0);
        }
    }

    private void exportJson() {
        web.evaluateJavascript("window.exportSnapshot()", encoded -> {
            try {
                Object value = new JSONTokener(encoded).nextValue();
                if (!(value instanceof String) || ((String)value).isEmpty()) return;
                payload = ((String)value).getBytes(StandardCharsets.UTF_8);
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"nexus-mobile.json");
                startActivityForResult(i, WRITE);
            } catch (Exception e) { payload=null; message("Não foi possível preparar o arquivo."); }
        });
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request,result,data);
        Uri uri = result==RESULT_OK && data!=null ? data.getData() : null;
        boolean valid = uri!=null && "content".equals(uri.getScheme());
        if(request==FeedDialog.CA){feed.selectedCA(valid?uri:null);return;}
        if(request==FeedDialog.FOLLOW){feed.selected(valid?uri:null);return;}
        if (request==READ && pending!=null) {
            pending.onReceiveValue(valid ? new Uri[]{uri} : null);
            pending=null;
        } else if (request==WRITE) {
            final byte[] copy = payload;
            payload=null;
            if (!valid) return;
            if (copy==null) { message("Exporte novamente o inventário."); return; }
            new Thread(() -> {
                try (OutputStream out = getContentResolver().openOutputStream(uri,"wt")) {
                    if (out==null) throw new IOException();
                    out.write(copy);
                } catch (Exception e) { runOnUiThread(() -> message("Falha ao salvar o JSON.")); return; }
                runOnUiThread(() -> message("Inventário exportado."));
            }).start();
        }
    }

    private void message(String msg) { Toast.makeText(this,msg,Toast.LENGTH_SHORT).show(); }
    private void back() {
        web.evaluateJavascript("window.goBack && window.goBack()", result -> {
            if (!"true".equals(result)) finish();
        });
    }
    @Override public void onBackPressed() { back(); }
    @Override protected void onDestroy() {
        if(pending!=null) pending.onReceiveValue(null);
        feed.destroy();
        web.destroy();
        super.onDestroy();
    }
}
