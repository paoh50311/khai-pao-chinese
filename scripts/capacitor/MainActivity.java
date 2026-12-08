package com.khaipao.chinese;

import android.content.Intent;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import com.getcapacitor.BridgeActivity;
import java.util.Locale;

public class MainActivity extends BridgeActivity {
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int res = tts.setLanguage(Locale.SIMPLIFIED_CHINESE);
                if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                    tts.setLanguage(Locale.CHINESE);
                }
                ttsReady = true;
            }
        });

        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().addJavascriptInterface(new TtsBridge(), "AndroidTTS");
            this.bridge.getWebView().addJavascriptInterface(new ShareBridge(), "AndroidShare");
        }
    }

    private class TtsBridge {
        @JavascriptInterface
        public void speak(String text, float rate) {
            if (!ttsReady || tts == null || text == null || text.trim().isEmpty()) {
                return;
            }
            float safeRate = Math.max(0.4f, Math.min(1.5f, rate));
            runOnUiThread(() -> {
                if (tts != null) {
                    tts.setSpeechRate(safeRate);
                    tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "kp_tts");
                }
            });
        }

        @JavascriptInterface
        public void stop() {
            if (tts == null) {
                return;
            }
            runOnUiThread(() -> {
                if (tts != null) {
                    tts.stop();
                }
            });
        }
    }

    private class ShareBridge {
        @JavascriptInterface
        public void share(String title, String text) {
            if (text == null || text.trim().isEmpty()) {
                return;
            }
            final String safeTitle = (title == null || title.trim().isEmpty())
                    ? "Khai Pao · တရုတ်စကား"
                    : title;
            runOnUiThread(() -> {
                Intent sendIntent = new Intent(Intent.ACTION_SEND);
                sendIntent.setType("text/plain");
                sendIntent.putExtra(Intent.EXTRA_SUBJECT, safeTitle);
                sendIntent.putExtra(Intent.EXTRA_TEXT, text);
                Intent chooser = Intent.createChooser(sendIntent, safeTitle);
                startActivity(chooser);
            });
        }
    }

    @Override
    public void onDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        super.onDestroy();
    }
}
