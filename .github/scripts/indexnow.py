"""Submit changed pages of this site to IndexNow.

IndexNow is read by Bing, Naver, Yandex, Seznam and a few others. Google does not use it.
The key below is public by design: the same value is served at /<key>.txt on the site,
which is how the search engines check that the submitter controls the host.

- push:              submit the home page plus every post or page changed in the push
- workflow_dispatch: submit every URL listed in the live sitemap.xml, plus the URLs of the
                     older Korean blog's sitemap at /coding-bridge/sitemap.xml (same host, same key)
"""
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

HOST = "jameskwon07.github.io"
SITE = "https://" + HOST
KEY = "a59db4c36574ad876c0470b80bac3261"
ENDPOINT = "https://api.indexnow.org/indexnow"
UA = "indexnow-submit (github actions)"


def fetch(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:  # network hiccup: treat as "not ready"
        return 0, str(e)


def wait_for_pages_build(repo, sha, token):
    """Wait until GitHub Pages reports a finished build of this commit (max ~10 min)."""
    url = f"https://api.github.com/repos/{repo}/pages/builds/latest"
    for _ in range(40):
        req = urllib.request.Request(url, headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "User-Agent": UA,
        })
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                build = json.load(resp)
            if build.get("commit") == sha and build.get("status") == "built":
                print("Pages build finished for", sha[:7])
                return True
            if build.get("commit") == sha and build.get("status") == "errored":
                sys.exit("Pages build failed; nothing submitted.")
            print("waiting for Pages build:", build.get("status"), (build.get("commit") or "")[:7])
        except Exception as e:
            print("could not read Pages build status:", e)
        time.sleep(15)
    return False


def sitemap_urls():
    status, body = fetch(SITE + "/sitemap.xml")
    if status != 200:
        sys.exit(f"sitemap.xml returned {status}")
    urls = re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", body)
    # The older blog lives under /coding-bridge/ on the same host and builds its own sitemap.
    status, body = fetch(SITE + "/coding-bridge/sitemap.xml")
    if status == 200:
        urls += re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", body)
    else:
        print(f"/coding-bridge/sitemap.xml returned {status}; continuing without it")
    return urls


def changed_urls(before, after):
    if not before or set(before) == {"0"}:
        return None
    try:
        out = subprocess.run(["git", "diff", "--name-only", "--diff-filter=ACMR", before, after],
                             check=True, capture_output=True, text=True).stdout
    except subprocess.CalledProcessError:
        return None
    urls = []
    for path in out.splitlines():
        m = re.fullmatch(r"_posts/(\d{4})-(\d{2})-\d{2}-(.+)\.(?:md|markdown|html)", path)
        if m:  # matches permalink: /:year/:month/:title/
            urls.append(f"{SITE}/{m.group(1)}/{m.group(2)}/{m.group(3)}/")
        elif path == "about.md":
            urls.append(SITE + "/about/")
    if urls or "index.md" in out.splitlines():
        urls.insert(0, SITE + "/")
    return urls


def main():
    event = os.environ.get("EVENT_NAME", "")
    repo = os.environ.get("REPO", "")
    sha = os.environ.get("AFTER_SHA", "")
    token = os.environ.get("GITHUB_TOKEN", "")

    if event == "push" and repo and sha and token:
        if not wait_for_pages_build(repo, sha, token):
            print("Pages build status not confirmed; waiting 2 more minutes instead.")
            time.sleep(120)

    urls = None
    if event == "push":
        urls = changed_urls(os.environ.get("BEFORE_SHA", ""), sha)
    if urls is None:
        urls = sitemap_urls()
    urls = list(dict.fromkeys(u for u in urls if u.startswith(SITE + "/")))
    if not urls:
        print("No page changed; nothing to submit.")
        return

    status, body = fetch(f"{SITE}/{KEY}.txt")
    if status != 200 or body.strip() != KEY:
        sys.exit(f"key file not served correctly (status {status}); nothing submitted.")

    live = []
    for u in urls:
        status, _ = fetch(u)
        print(status, u)
        if status == 200:
            live.append(u)
    if not live:
        sys.exit("None of the URLs is live; nothing submitted.")

    payload = {"host": HOST, "key": KEY, "keyLocation": f"{SITE}/{KEY}.txt", "urlList": live}
    req = urllib.request.Request(ENDPOINT, data=json.dumps(payload).encode("utf-8"), method="POST",
                                 headers={"Content-Type": "application/json; charset=utf-8", "User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            code = resp.status
    except urllib.error.HTTPError as e:
        code = e.code
        print(e.read().decode("utf-8", "replace")[:500])
    print(f"IndexNow answered {code} for {len(live)} URL(s)")
    if code not in (200, 202):
        sys.exit(1)


if __name__ == "__main__":
    main()
