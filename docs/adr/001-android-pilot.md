# 001. Offline Android pilot

Accepted for the pilot on 2026-12-28 after [discovery](../discovery/README.md). The discovery packet records the original review and its pending decisions at that time.

The owner approved Android first, Expo with React Native, SQLite and React Native Reusables subject to compatibility checks, MIT for original work and separate public repositories. Production signing, store identity, releases, deployment and university integration remain separate decisions.

Keep the calendar usable without login or network. Use local device time when manually entering events and display the time basis. Do not infer dates from the term, connect to SVUIS, promise delivery of reminders or predict passing grades in this pilot. The Android identifier ends in `.preview` to keep it distinct from a future production installation.

The starting [React Native Reusables primitives](https://github.com/founded-labs/react-native-reusables/tree/7df9e76c65c6f866a0865aa2697635c162d3484f/packages/registry/src/nativewind/components/ui) are adapted locally under their [MIT license](../licenses/react-native-reusables.txt). Keep a short list of components and review future upstream diffs. NativeWind provides layout utilities. Bundle fonts through Expo Google Fonts for offline use. The [visual identity](../visual-identity.md) records the current heading and reading families for both languages.

Reconsider the native adapter if release testing exposes RTL, boot or notification gaps. Keep the public site free of student records. Both repositories must adopt the versioned contract described in [the data model](../discovery/domain.md) before an official calculator ships.
