import { readFileSync, writeFileSync } from "node:fs";
import configure from "../app.config.js";
const manifest = JSON.parse(readFileSync("app.json", "utf8"));
const metadata = JSON.parse(readFileSync("package.json", "utf8"));

const { version, android } = configure({ config: manifest.expo });
const file = "android/app/build.gradle";
const gradle = readFileSync(file, "utf8");
const code = `versionCode ${android.versionCode}`;
const name = `versionName "${version}"`;
const debug =
  /(\brelease\s*\{(?:\s*\/\/[^\n]*\n)*\s*)signingConfig signingConfigs\.debug/;

if (
  process.env.SVU_ANDROID_RELEASE !== "1" ||
  android.package !== "me.samirajaj.svuitemate" ||
  version !== metadata.version ||
  !gradle.includes(`applicationId '${android.package}'`) ||
  !gradle.includes(code) ||
  !gradle.includes(name) ||
  !debug.test(gradle)
) {
  throw Error("Review Expo prebuild output before preparing the unsigned APK.");
}

// The first release needs a lower version for an upgrade rehearsal. It never ships.
const unsigned = gradle
  .replace(debug, "$1signingConfig null")
  .replace(
    code,
    `versionCode (project.hasProperty('rehearsal') ? ${android.versionCode - 1} : ${android.versionCode})`,
  )
  .replace(
    name,
    `versionName (project.hasProperty('rehearsal') ? "${version}-rc.1" : "${version}")`,
  );
writeFileSync(file, unsigned);
