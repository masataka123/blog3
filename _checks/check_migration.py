"""初回改訂用。保存版の Markdown 原稿と本文を改行・空白・コメント込みで照合する。"""

from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
TAG = "v1.0-before-redesign"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def body(source):
    if not source.startswith(b"---\n"):
        raise ValueError("Front matter がありません")
    return source.split(b"\n---\n", 1)[1]


def page(name):
    return body((ROOT / "pages" / (name + ".md")).read_bytes())


def main():
    # 分割した本文を旧版と同じ順序に戻して照合する。
    papers = page("03_publications")
    insert = papers.index("# **数学以外の論文・プレプリント**".encode())
    moved = {
        "index.md": body((ROOT / "index.md").read_bytes()),
        "sub0/index.md": page("02_research"),
        "sub1/index.md": page("01_profile"),
        "sub2/index.md": papers[:insert] + page("06_notes") + papers[insert:],
        "sub3/index.md": page("04_talks"),
        "sub4/index.md": page("05_lectures"),
        "sub5/index.md": page("08_links"),
        "sub6/index.md": page("09_puzzles") + page("10_others"),
    }
    paths = git("ls-tree", "-rz", "--name-only", TAG).decode().split("\0")
    sources = [path for path in paths if path.endswith(".md")]
    changed = []
    for path in sources:
        before = git("show", TAG + ":" + path)
        if path == "index.md":
            before = body(before)
        after = moved[path] if path in moved else (ROOT / path).read_bytes()
        if before != after:
            changed.append(path)
    if changed:
        raise SystemExit("原稿に差分があります\n" + "\n".join(changed))
    print(f"{TAG} の Markdown {len(sources)} 件と本文がバイト単位で一致しました。")


if __name__ == "__main__":
    main()
