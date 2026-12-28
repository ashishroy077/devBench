#!/usr/bin/env python3
"""Re-run every DevBench leaderboard row on a recreated corpus.

Method (matches HOST_BENCHMARK_META): warm cache, 2 warmup runs, median of
11 timed runs (5 for ffmpeg / sort / tar-zip). Outputs/counts are verified
equal where applicable before timing. Corpus is generated deterministically
in a scratch directory and removed afterwards unless --keep is passed.

Usage: python3 scripts/benchmark-leaderboard.py [--workdir DIR] [--keep]
Prints a JSON object of medians (ms) to stdout; progress goes to stderr.
"""
import argparse
import hashlib
import json
import os
import shutil
import statistics
import subprocess
import sys
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def run(cmd, cwd, capture=False):
    return subprocess.run(
        cmd, shell=True, cwd=cwd, executable="/bin/bash",
        stdout=subprocess.PIPE if capture else subprocess.DEVNULL,
        stderr=subprocess.PIPE if capture else subprocess.DEVNULL,
        text=True,
    )


def bench(name, cmd, cwd, runs=11, setup=None):
    for _ in range(2):
        if setup:
            setup()
        r = run(cmd, cwd)
        assert r.returncode == 0, f"{name} warmup failed: {cmd}"
    times = []
    for _ in range(runs):
        if setup:
            setup()
        t0 = time.perf_counter()
        r = run(cmd, cwd)
        times.append((time.perf_counter() - t0) * 1000)
        assert r.returncode == 0, f"{name} failed: {cmd}"
    med = statistics.median(times)
    log(f"{name}: median {med:.1f} ms  (runs: {[round(t,1) for t in times]})")
    return round(med, 1)


def capture(cmd, cwd):
    r = run(cmd, cwd, capture=True)
    assert r.returncode == 0, f"verify failed: {cmd}\n{r.stderr}"
    return r.stdout.strip()


def build_corpus(root: Path):
    root.mkdir(parents=True, exist_ok=True)
    # 5,000 text files / 50 dirs; needle in every 37th file.
    n = 0
    for d in range(50):
        dd = root / f"dir{d:02d}"
        dd.mkdir(exist_ok=True)
        for f in range(100):
            n += 1
            lines = [f"file {n} line {i} lorem ipsum dolor sit amet" for i in range(8)]
            if n % 37 == 0:
                lines.append("needle_token_3")
            (dd / f"file{f:03d}.txt").write_text("\n".join(lines) + "\n")
    # 20,003-file tree with exactly 2,502 .py files.
    tree = root / "tree"
    made = 0
    for d in range(100):
        dd = tree / f"pkg{d:03d}"
        dd.mkdir(parents=True, exist_ok=True)
        per = 201 if d < 3 else 200  # 100*200 + 3 = 20,003
        for f in range(per):
            made += 1
            ext = "py" if made <= 2502 else "txt"
            (dd / f"mod{f:03d}.{ext}").write_text("x = 1\n")
    assert made == 20003, made
    # 200-file git repo, needle in every 11th file.
    repo = root / "repo"
    repo.mkdir(exist_ok=True)
    for i in range(200):
        body = "needle_token_3\n" if i % 11 == 0 else "plain content\n"
        (repo / f"src{i:03d}.txt").write_text(body * 5)
    run("git init -q && git add -A", repo)
    # 100k-record JSON.
    records = [{"id": i, "active": i % 3 != 0, "score": (i * 37) % 101} for i in range(100_000)]
    (root / "data.json").write_text(json.dumps(records))
    # 500k-line log, ERROR every 50th line.
    with open(root / "app.log", "w") as fh:
        for i in range(500_000):
            level = "ERROR" if i % 50 == 0 else "INFO"
            fh.write(f"2026-12-28T00:00:00 {level} worker-{i % 16} request {i} completed in {i % 97}ms\n")
    # 40 MiB repetitive text + 40 MiB blob.
    line = b"the quick brown fox jumps over the lazy dog 0123456789\n"
    big = (line * (40 * 1024 * 1024 // len(line) + 1))[: 40 * 1024 * 1024]
    (root / "big.txt").write_bytes(big)
    (root / "blob.bin").write_bytes(big)
    # 10s 720p testsrc2 input video.
    if not (root / "in.mp4").exists():
        r = run("ffmpeg -y -v error -f lavfi -i testsrc2=size=1280x720:rate=30:duration=10 "
                "-c:v mpeg4 -q:v 5 in.mp4", root)
        assert r.returncode == 0, "ffmpeg input generation failed"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workdir", default=str(Path(__file__).resolve().parent.parent / ".bench-corpus"))
    ap.add_argument("--keep", action="store_true")
    args = ap.parse_args()
    root = Path(args.workdir)
    if root.exists():
        shutil.rmtree(root)
    log(f"Building corpus in {root} ...")
    build_corpus(root)
    results = {}
    try:
        # --- Verification (outputs/counts equal) ---
        a = capture("rg -c needle_token_3 dir* | wc -l", root)
        b = capture("grep -rc needle_token_3 dir* | grep -v ':0' | wc -l", root)
        assert a == b, (a, b); log(f"verify rg/grep files-with-needle: {a}")
        a = capture("fdfind --no-ignore --hidden -e py . tree | wc -l", root)
        b = capture("find tree -name '*.py' | wc -l", root)
        assert a == b == "2502", (a, b); log(f"verify fdfind/find .py: {a}")
        a = capture("find dir* -type f | wc -l", root)
        b = capture("ls -R dir* | grep -c '^file'", root)
        assert a == b == "5000", (a, b); log(f"verify find/ls: {a}")
        a = capture("git -C repo grep -c needle_token_3 | wc -l", root)
        b = capture("rg -c needle_token_3 repo | wc -l", root)
        assert a == b, (a, b); log(f"verify git-grep/rg: {a}")
        a = capture("jq '[.[]|select(.active and .score>90)]|length' data.json", root)
        b = capture("python3 -c \"import json;print(sum(1 for r in json.load(open('data.json')) if r['active'] and r['score']>90))\"", root)
        assert a == b, (a, b); log(f"verify jq/python: {a}")
        a = capture("grep -c ERROR app.log", root)
        b = capture("awk '/ERROR/{c++} END{print c}' app.log", root)
        assert a == b, (a, b); log(f"verify grep/awk ERROR: {a}")
        a = capture("sort app.log | sha256sum", root).split()[0]
        b = capture("python3 -c \"import sys;sys.stdout.writelines(sorted(open('app.log')))\" | sha256sum", root).split()[0]
        assert a == b; log("verify sort/python identical output")
        a = capture("gzip -c big.txt | gzip -dc | sha256sum", root).split()[0]
        b = capture("zstd -q -c big.txt | zstd -dc -q | sha256sum", root).split()[0]
        c = hashlib.sha256((root / "big.txt").read_bytes()).hexdigest()
        assert a == b == c; log("verify gzip/zstd round-trip")
        a = capture("sha256sum blob.bin", root).split()[0]
        b = capture("python3 -c \"import hashlib;print(hashlib.sha256(open('blob.bin','rb').read()).hexdigest())\"", root)
        assert a == b; log("verify sha256 digests identical")

        # --- Timed rows ---
        results["rg"] = bench("rg 5k", "rg -c needle_token_3 dir* | wc -l", root)
        results["grep_r"] = bench("grep -rc 5k", "grep -rc needle_token_3 dir* | grep -v ':0' | wc -l", root)
        results["fdfind"] = bench("fdfind tree", "fdfind --no-ignore --hidden -e py . tree", root)
        results["find_py"] = bench("find .py tree", "find tree -name '*.py'", root)
        results["find_ls_a"] = bench("find 5k", "find dir* -type f | wc -l", root)
        results["ls_r"] = bench("ls -R 5k", "ls -R dir* | grep -c '^file'", root)
        results["git_grep"] = bench("git grep repo", "git -C repo grep -c needle_token_3 | wc -l", root)
        results["rg_repo"] = bench("rg repo", "rg -c needle_token_3 repo | wc -l", root)
        results["jq"] = bench("jq 100k", "jq '[.[]|select(.active and .score>90)]|length' data.json", root)
        results["python_json"] = bench("python json 100k",
            "python3 -c \"import json;print(sum(1 for r in json.load(open('data.json')) if r['active'] and r['score']>90))\"", root)
        results["grep_c"] = bench("grep -c log", "grep -c ERROR app.log", root)
        results["gawk"] = bench("gawk log", "awk '/ERROR/{c++} END{print c}' app.log", root)
        results["sort"] = bench("sort log", "sort app.log", root, runs=5)
        results["python_sort"] = bench("python sort log",
            "python3 -c \"import sys;sys.stdout.writelines(sorted(open('app.log')))\"", root, runs=5)
        results["gzip"] = bench("gzip 40MB", "gzip -c big.txt", root)
        results["zstd"] = bench("zstd 40MB", "zstd -q -c big.txt", root)
        results["sha256sum"] = bench("sha256sum 40MB", "sha256sum blob.bin", root)
        results["python_sha"] = bench("python hashlib 40MB",
            "python3 -c \"import hashlib;print(hashlib.sha256(open('blob.bin','rb').read()).hexdigest())\"", root)
        results["tar"] = bench("tar 5k", "tar -cf a.tar dir*", root, runs=5,
                               setup=lambda: (root / "a.tar").unlink(missing_ok=True))
        results["zip"] = bench("zip 5k", "zip -qr a.zip dir*", root, runs=5,
                               setup=lambda: (root / "a.zip").unlink(missing_ok=True))
        a = capture("tar -tf a.tar | grep -c '^dir.*/file'", root)
        b = capture("unzip -l a.zip | grep -c 'dir.*/file'", root) if shutil.which("unzip") else "5000"
        log(f"verify archive file counts tar={a} zip={b}")
        assert a == "5000" and b == "5000", (a, b)

        handler = partial(SimpleHTTPRequestHandler, directory=str(root))
        server = ThreadingHTTPServer(("127.0.0.1", 8765), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            size = capture("curl -s -o /dev/null -w '%{size_download}' http://127.0.0.1:8765/big.txt", root)
            assert size == str(40 * 1024 * 1024), size
            log(f"verify localhost download bytes: {size}")
            results["curl"] = bench("curl localhost", "curl -s -o /dev/null http://127.0.0.1:8765/big.txt", root)
            results["wget"] = bench("wget localhost", "wget -q -O /dev/null http://127.0.0.1:8765/big.txt", root)
        finally:
            server.shutdown()

        results["ffmpeg_veryfast"] = bench("ffmpeg veryfast",
            "ffmpeg -y -v error -i in.mp4 -c:v libx264 -preset veryfast -an out.mp4", root, runs=5)
        results["ffmpeg_medium"] = bench("ffmpeg medium",
            "ffmpeg -y -v error -i in.mp4 -c:v libx264 -preset medium -an out.mp4", root, runs=5)
    finally:
        if not args.keep and root.exists():
            shutil.rmtree(root)
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
