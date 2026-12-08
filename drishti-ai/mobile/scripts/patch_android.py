p = "android/app/src/main/AndroidManifest.xml"
s = open(p).read()
add = """
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <queries><intent><action android:name="android.speech.RecognitionService" /></intent>
    <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent></queries>
"""
if "RECORD_AUDIO" not in s:
    s = s.replace("</manifest>", add + "</manifest>")
open(p, "w").write(s)
print("manifest patched")
