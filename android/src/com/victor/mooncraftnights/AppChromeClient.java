package com.victor.mooncraftnights;

import android.content.Intent;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;

public class AppChromeClient extends WebChromeClient {
    private final MainActivity activity;

    public AppChromeClient(MainActivity activity) {
        this.activity = activity;
    }

    @Override
    public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
        activity.setFileCallback(cb);
        Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("audio/*");
        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try {
            activity.startActivityForResult(Intent.createChooser(intent, "Elige canciones (.mp3)"), MainActivity.FILE_REQ_CODE);
            return true;
        } catch (Exception e) {
            activity.setFileCallback(null);
            return false;
        }
    }
}
