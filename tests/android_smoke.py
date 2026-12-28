"""Offline UI checks for the disposable GitHub Actions emulator only."""

import os
from pathlib import Path
import re
import subprocess
import time
import xml.etree.ElementTree as ET

APP = "me.samirajaj.svuitemate.preview"
IMAGES = Path("preview-images")


def adb(*args, timeout=25):
    return subprocess.check_output(["adb", "-e", *args], timeout=timeout)


def shell(*args):
    return adb("shell", *args).decode().strip()


def capture(name):
    time.sleep(1)
    result = adb("exec-out", "screencap", "-p")
    if not result.startswith(b"\x89PNG"):
        raise RuntimeError("Screenshot capture failed")
    (IMAGES / f"{name}.png").write_bytes(result)


def wait_for(label, seconds=45):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        try:
            shell("uiautomator", "dump", "/sdcard/window.xml")
            root = ET.fromstring(adb("exec-out", "cat", "/sdcard/window.xml"))
        except (subprocess.CalledProcessError, ET.ParseError, subprocess.TimeoutExpired):
            time.sleep(1)
            continue
        for node in root.iter("node"):
            if node.get("package") != APP:
                continue
            if label in (node.get("text"), node.get("content-desc")):
                return node
        time.sleep(1)
    raise RuntimeError(f"Expected control was unavailable ({label})")


def tap(label):
    control = wait_for(label)
    left, top, right, bottom = map(int, re.findall(r"\d+", control.attrib["bounds"]))
    shell("input", "tap", str((left + right) // 2), str((top + bottom) // 2))


def launch():
    shell("am", "start", "-W", "-n", f"{APP}/.MainActivity")


def verify():
    if os.getenv("GITHUB_ACTIONS") != "true" or shell("getprop", "ro.kernel.qemu") != "1":
        raise RuntimeError("Requires a disposable hosted emulator")
    apk, = Path("android/app/build/outputs/apk/release").glob("*.apk")
    adb("install", str(apk), timeout=120)
    IMAGES.mkdir()
    shell("cmd", "connectivity", "airplane-mode", "enable")
    shell("svc", "wifi", "disable")
    shell("svc", "data", "disable")
    if shell("settings", "get", "global", "airplane_mode_on") != "1":
        raise RuntimeError("Airplane mode was not enabled")

    try:
        launch()
        wait_for("Add course", 80)
        capture("home-en")
        tap("Import a table")
        wait_for("My Classes")
        capture("import-en")
        shell("input", "keyevent", "KEYCODE_BACK")
        tap("العربية")
        wait_for("إضافة مقرر")
        capture("home-ar")
        shell("am", "force-stop", APP)
        launch()
        wait_for("إضافة مقرر")
        tap("استيراد جدول")
        wait_for("My Classes")
        capture("import-ar")
        print("Offline launch, navigation, RTL switch and persistence passed")
    except Exception:
        capture("failure")
        # Never send a UI hierarchy or the full system log to CI.
        errors = shell("logcat", "-d", "-t", "40", "-s", "ReactNativeJS:E", "AndroidRuntime:E")
        print(errors[-2500:])
        raise


if __name__ == "__main__":
    verify()
