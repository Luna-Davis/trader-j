#!/usr/bin/env python3
"""Add a release signing config to the generated Tauri Android project.

`tauri android init` writes app/build.gradle.kts without any release signing
configuration, so `assembleRelease` produces an unsigned APK. This script adds a
standard Android `signingConfigs { create("release") { ... } }` block that reads
`keystore.properties` from the Android project root, and points the release
build type at it.

Run after `tauri android init` and before `tauri android build`.
"""

from pathlib import Path

GRADLE_FILE = Path("src-tauri/gen/android/app/build.gradle.kts")

SIGNING_CONFIG = """    signingConfigs {
        create("release") {
            val keystorePropertiesFile = rootProject.file("keystore.properties")
            val keystoreProperties = Properties().apply {
                if (keystorePropertiesFile.exists()) {
                    keystorePropertiesFile.inputStream().use { load(it) }
                }
            }
            storeFile = file(keystoreProperties.getProperty("storeFile"))
            storePassword = keystoreProperties.getProperty("storePassword")
            keyAlias = keystoreProperties.getProperty("keyAlias")
            keyPassword = keystoreProperties.getProperty("keyPassword")
        }
    }
"""


def main() -> None:
    source = GRADLE_FILE.read_text()

    if "signingConfigs {" not in source:
        android_block = "android {\n"
        if android_block not in source:
            raise SystemExit(f"android block not found in {GRADLE_FILE}")
        source = source.replace(android_block, android_block + SIGNING_CONFIG, 1)

    release_block = '        getByName("release") {\n'
    if release_block not in source:
        raise SystemExit(f'release build type not found in {GRADLE_FILE}')

    signing_line = '            signingConfig = signingConfigs.getByName("release")\n'
    if signing_line not in source:
        source = source.replace(release_block, release_block + signing_line, 1)

    GRADLE_FILE.write_text(source)
    print(f"Patched {GRADLE_FILE} with a release signing config")


if __name__ == "__main__":
    main()
