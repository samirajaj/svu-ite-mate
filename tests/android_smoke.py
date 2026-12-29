"""Offline UI checks for the disposable GitHub Actions emulator only."""

import os
from pathlib import Path
import re
import subprocess
import time
import xml.etree.ElementTree as ET

RELEASE = os.getenv("TEST_SIGNED_RELEASE") == "1"
APP = "me.samirajaj.svuitemate" + ("" if RELEASE else ".preview")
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


def wait_for(label, seconds=45, field_index=None):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        try:
            if "dumped" not in shell("uiautomator", "dump", "/sdcard/window.xml").lower():
                time.sleep(1)
                continue
            root = ET.fromstring(adb("exec-out", "cat", "/sdcard/window.xml"))
        except (subprocess.CalledProcessError, ET.ParseError, subprocess.TimeoutExpired):
            time.sleep(1)
            continue
        nodes = [n for n in root.iter("node") if n.get("package") == APP]
        if field_index is not None:
            fields = [n for n in nodes if n.get("class") == "android.widget.EditText"]
            if len(fields) > field_index:
                return fields[field_index]
        for node in nodes:
            if field_index is not None:
                continue
            if label in (node.get("text"), node.get("content-desc")):
                return node
        time.sleep(1)
    raise RuntimeError(f"Expected control was unavailable ({label})")


def tap(label, field_index=None):
    control = wait_for(label, field_index=field_index)
    left, top, right, bottom = map(int, re.findall(r"\d+", control.attrib["bounds"]))
    shell("input", "tap", str((left + right) // 2), str((top + bottom) // 2))


def fill(index, value):
    tap("Text field", field_index=index)
    time.sleep(0.6)
    shell("input", "text", value)
    time.sleep(0.5)
    if "mInputShown=true" in shell("dumpsys", "input_method"):
        shell("input", "keyevent", "KEYCODE_BACK")
        time.sleep(0.5)


def check_report_picker(arabic=False):
    label = "نوع التقرير" if arabic else "Report type"
    trigger = f"{label} · My Classes"
    locale = "ar" if arabic else "en"
    tap("استيراد جدول" if arabic else "Import a table")
    wait_for(trigger)
    capture(f"import-{locale}")
    tap(trigger)
    wait_for("Exam Time Table")
    wait_for("Assessment")
    capture(f"reports-{locale}")

    # Back dismisses the sheet without leaving the form.
    shell("input", "keyevent", "KEYCODE_BACK")
    wait_for(trigger)
    if arabic:
        tap(trigger)
        tap("Assessment")
        wait_for(f"{label} · Assessment")
        wait_for("Asia/Damascus")
        capture("assessment-ar")
    else:
        fill(0, "Course")
        tap(trigger)
        tap("Exam Time Table")
        wait_for(f"{label} · Exam Time Table")
        if "Course" not in wait_for("Table contents", field_index=0).get("text", ""):
            raise RuntimeError("Changing a report discarded the pasted text")
        if wait_for("Preview").get("enabled") != "false":
            raise RuntimeError("A report time zone must be chosen explicitly")
        tap("Asia/Damascus")
        if wait_for("Preview").get("enabled") != "true":
            raise RuntimeError("Selecting a zone did not enable preview")
    shell("input", "keyevent", "KEYCODE_BACK")


def add_example():
    tap("Add course")
    fill(0, "S26")
    fill(1, "NET101")
    fill(2, "Networks")
    tap("Save")
    tap("Add date Networks")
    tap("Assignment")
    wait_for("Lecture")
    capture("event-en")
    tap("Exam")
    fill(0, "Midterm")
    fill(1, "Auditorium")
    tap("Save")
    wait_for("Midterm")


def launch():
    shell("am", "start", "-W", "-n", f"{APP}/.MainActivity")


def verify():
    if os.getenv("GITHUB_ACTIONS") != "true" or shell("getprop", "ro.kernel.qemu") != "1":
        raise RuntimeError("Requires a disposable hosted emulator")
    if RELEASE:
        apk = Path("signed/SVU-ITE-Mate.apk")
    else:
        apk, = Path("android/app/build/outputs/apk/release").glob("*.apk")
    IMAGES.mkdir()
    shell("cmd", "connectivity", "airplane-mode", "enable")
    shell("svc", "wifi", "disable")
    shell("svc", "data", "disable")
    if shell("settings", "get", "global", "airplane_mode_on") != "1":
        raise RuntimeError("Airplane mode was not enabled")

    try:
        if RELEASE:
            adb("install", "signed/rehearsal.apk", timeout=180)
            launch()
            wait_for("Add course", 80)
            add_example()
            tap("العربية")
            wait_for("جدولي")
            shell("am", "force-stop", APP)
            adb("install", "-r", str(apk), timeout=180)
            launch()
            wait_for("جدولي", 80)
            wait_for("Midterm")
            if "versionCode=2 " not in shell("dumpsys", "package", APP):
                raise RuntimeError("Upgrade did not install the expected version")
            print("Upgrade preserved the language and exam")
            adb("uninstall", APP, timeout=60)
        adb("install", str(apk), timeout=180)
        launch()
        wait_for("Add course", 80)
        time.sleep(2)
        capture("home-en")
        check_report_picker()
        add_example()
        capture("schedule-en")
        tap("العربية")
        wait_for("جدولي")
        shell("am", "force-stop", APP)
        launch()
        wait_for("جدولي")
        wait_for("Midterm")
        capture("schedule-ar")
        tap("إضافة موعد Networks")
        tap("محاضرة")
        capture("event-ar")
        shell("input", "keyevent", "KEYCODE_BACK")
        check_report_picker(arabic=True)
        print("Offline launch, course, exam, RTL switch and persistence passed")
    except Exception:
        capture("failure")
        # Never send a UI hierarchy or the full system log to CI.
        errors = shell("logcat", "-d", "-t", "40", "-s", "ReactNativeJS:E", "AndroidRuntime:E")
        print(errors[-2500:])
        raise


if __name__ == "__main__":
    verify()
