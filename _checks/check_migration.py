"""改訂前の原稿に指定の変更を反映し、移設した本文とバイト単位で照合する。"""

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


def expected(path, original, access):
    # 指定された見出し、リンク、掲載箇所の変更だけを旧原稿に適用する。
    if path == "index.md":
        text = body(original).decode().removesuffix(access)
        text = "".join(line for line in text.splitlines(True) if not line.startswith("- [IwaXiv]("))
        start = text.index("## **IwaXiv**")
        text = text[:start] + text[text.index("\n\n", start) + 2:]
        text = text.replace("\n \n なお適当に", "\n\n## **OpenAI Math Digest 漫画版**\n\n なお適当に")
        text = text.replace("## **Geometry Paper Digest**",
                            "- [フォリオの設定資料集](https://masataka123.github.io/OpenAI-Math-Digest/ja/folio/)\n\n## **Geometry Paper Digest**")
        return text.replace("- 身分: 准教授\n", "- 身分: 准教授\n- [アクセス・ランチマップ](/blog3/sub1/#access)\n").encode()
    if path == "sub1/index.md":
        return original + access.encode()
    if path in ("sub0/index.md", "sub2/index.md"):
        text = original.decode().replace("[教科書一覧](", "[学部4年以上の教科書一覧](")
        if path == "sub2/index.md":
            text = text.replace("# **ノート**\n", "# **ノート**\n\n# **岩井が書いたノート**\n", 1)
            text = text.replace("# **chatGPTが書いたノート**", "# **ChatGPTが書いたノート**", 1)
        return text.encode()
    if path == "sub6/index.md":
        return original.replace("##  AIまとめ".encode(), "## 岩井のAIまとめ".encode(), 1)
    return original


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
    home = git("show", TAG + ":index.md").decode()
    access = home[home.index("\n## **アクセス・ランチマップ**"):]
    changed = []
    for path in sources:
        before = expected(path, git("show", TAG + ":" + path), access)
        after = moved[path] if path in moved else (ROOT / path).read_bytes()
        if before != after:
            changed.append(path)
    if changed:
        raise SystemExit("原稿に差分があります\n" + "\n".join(changed))
    print(f"{TAG} の Markdown {len(sources)} 件について、指定の変更以外はバイト単位で一致しました。")


if __name__ == "__main__":
    main()
