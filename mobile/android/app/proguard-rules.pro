# The page calls these through window.AgliticaAndroid.
-keepclassmembers class ai.aglit.aglitica.MainActivity$Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
