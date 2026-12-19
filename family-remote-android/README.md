# Family Remote — Android companion (starter)

This is a consent-first Android companion shell. It requests camera and microphone permissions only after a visible tap, and lets the device owner choose a folder through Android's system picker.

Not implemented yet: account login, device pairing, remote camera/microphone streaming, file upload/download, or connection to the web dashboard. No hidden capture is implemented.

Build with Java 17 and Android SDK 35 using `gradle assembleDebug`. APK output: `app/build/outputs/apk/debug/app-debug.apk`.