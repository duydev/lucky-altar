"""Collects the license texts of every Rust library compiled into the desktop app.

Usage: python tools/third_party_licenses.py OUTPUT_FILE

Most of these licenses require their notice to accompany the binaries. Needs cargo and network access.
"""

import json
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGETS = [
    "x86_64-pc-windows-msvc",
    "x86_64-unknown-linux-gnu",
    "x86_64-apple-darwin",
    "aarch64-apple-darwin",
]
NOTICE_NAMES = ("license", "licence", "copying", "copyright", "notice", "unlicense")


def shipped_packages():
    """Follows normal dependencies from the app, leaving out build-time and test-only ones."""
    command = ["cargo", "metadata", "--format-version", "1", "--locked"]
    command += ["--manifest-path", str(ROOT / "src-tauri" / "Cargo.toml")]
    for target in TARGETS:
        command += ["--filter-platform", target]
    metadata = json.loads(subprocess.run(command, check=True, stdout=subprocess.PIPE).stdout)
    nodes = {node["id"]: node for node in metadata["resolve"]["nodes"]}
    root = metadata["resolve"]["root"]
    seen, queue = {root}, [root]
    while queue:
        for dependency in nodes[queue.pop()]["deps"]:
            shipped = any(kind["kind"] is None for kind in dependency["dep_kinds"])
            if shipped and dependency["pkg"] not in seen:
                seen.add(dependency["pkg"])
                queue.append(dependency["pkg"])
    packages = [p for p in metadata["packages"] if p["id"] in seen and p["id"] != root]
    return sorted(packages, key=lambda p: (p["name"], p["version"]))


def notices(package):
    folder = Path(package["manifest_path"]).parent
    files = [f for f in folder.iterdir() if f.is_file() and f.name.lower().startswith(NOTICE_NAMES)]
    return [f.read_text(encoding="utf-8", errors="replace").strip() for f in sorted(files)]


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    packages = shipped_packages()
    users = defaultdict(list)  # license text -> packages sharing it
    lines = ["Lucky Altar includes the following open source libraries.", ""]
    for package in packages:
        label = f"{package['name']} {package['version']}"
        source = package["repository"] or f"https://crates.io/crates/{package['name']}"
        lines.append(f"{label} - {package['license'] or 'see text below'} - {source}")
        for text in notices(package):
            users[text].append(label)
    for text, labels in users.items():
        lines += ["", "=" * 80, ", ".join(labels), "=" * 80, "", text]
    Path(sys.argv[1]).write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{len(packages)} libraries, {len(users)} license texts")


if __name__ == "__main__":
    main()
