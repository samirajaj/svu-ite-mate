# Verification and release checklist

## Local evidence and limitations

The Node tests use SQLite in memory with the same SQL as the Expo adapter. They cover duplicate registration, distinct terms, rollback, schema upgrades, foreign keys, event editing, assignment status, schedule overlaps, controlled imports and timezone boundaries. They do not exercise Expo's native bridge, the Android picker or the runtime timezone database on a device.

Run `npm run check`, `npx expo install --check` and `npm run build:android` after a locked install. The export creates JavaScript and local assets in `dist/`. GitHub Actions separately runs Android prebuild and Gradle assembly on Linux. A debug build requires Metro and is not a release or proof of offline installation.

## Before a pilot with personal records

ESLint 9 is pinned for compatibility with the current Expo lint plugins. Revisit this when the plugins support ESLint 10. A scoped npm override for `@expo/fingerprint` selects patched `minimatch` 11.0.28 in place of the affected 10.x series. Check Android fingerprint generation, Expo dependency validation and bundle export after updates. Remove the override when the upstream dependency permits a patched version.

1. Use only fictional records on a clean Android device. Check app permissions and the merged manifest. Test the preview with Android backup and device transfer separately. The database is in app storage without application-level encryption.
2. Run the packaged app from cold start in airplane mode. Switch language, text size and appearance. Check TalkBack names, RTL alignment, large fonts, rotation, keyboard dismissal, native date selection and the Android back action.
3. Save a course and exam, force-stop the process and reopen. Verify persistence, source time zone, year, display order, overlap, edit, deletion confirmation and cancellation. Test a device zone change.
4. Paste only an invented assessment table. Test a cancelled preview, repeated paste, changed exam, unknown course, archive rows and a missing mark. Verify no input appears in analytics, logs, notifications or requests.
5. Verify rollback and upgrade on device. Do not entrust irreplaceable records to a build lacking tested backup and restore. The current preview has no backup interface or scheduled notifications.

## Release controls

Reserve the production application ID and signer with the owner. Preview uses `me.samirajaj.svuitemate.preview`. Use a monotonically increasing Android version code and matching SemVer name and tag. Review the changelog, dependencies and privacy controls.

Keep signing material outside Git, CI, chat and build logs. Sign on the owner's trusted machine. Verify alignment, non-debuggable manifest, package ID, version and single trusted certificate using the Android build tools. Publish the SHA-256 checksum alongside the signed APK only after clean installation, upgrade testing and explicit approval. Verify the downloaded files again before linking from the website. There is no automated publication workflow.
