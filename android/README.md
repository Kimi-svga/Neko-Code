# NekoDev Android

Native Kotlin Android application for NekoDev.

## Included

- GitHub device authorization through the NekoDev backend
- Encrypted token storage with Android Security Crypto
- Repository, branch, and file browsing
- Native monospace code editor
- File commits and pull request creation
- Feature branch creation
- Local file export through the Storage Access Framework

## Build

Requirements: JDK 17, Android SDK 35, and the checked-in Gradle wrapper.

```bash
cd android
export ANDROID_HOME=/path/to/android-sdk
export ANDROID_SDK_ROOT=/path/to/android-sdk
./gradlew :app:assembleDebug
```

The debug APK is generated at `app/build/outputs/apk/debug/app-debug.apk`.

Set the backend URL with the Gradle property:

```bash
./gradlew :app:assembleDebug -PNEKO_BACKEND_URL=https://your-backend.example
```

## Permissions and architecture

- `INTERNET` and `ACCESS_NETWORK_STATE` are declared.
- Folder export uses the Storage Access Framework; no broad storage permission is requested.
- Local file import and a full local Git repository are not included in this increment.
- `armeabi-v7a` and `arm64-v8a` are configured in `app/build.gradle.kts`.
- The current app is pure Kotlin/Java, so the debug APK does not contain ABI-specific native libraries and can run on both ARM architectures.

## Current limits

- The debug APK uses the Android debug signing key. A release APK requires your own release keystore.
- The editor is a native monospace `EditText`, not Monaco; advanced syntax highlighting is not included in this increment.
- Device authorization requires the GitHub OAuth app to support GitHub Device Flow.
