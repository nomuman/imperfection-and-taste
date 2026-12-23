"""Transform one private HABUKU profile. Local input, stdout only. No network or in-place edits."""
import datetime
import json
from pathlib import Path
import sys

TITLE = "# HABUKU｜私の選び方"
MODE = "学習モード　"
MODES = ("選択から学ぶ", "指定のみ", "停止")
HEADER = "| 場面 | 観点 | 選び方 | 理由 | 扱い | 更新日 |"
RULE = "| --- | --- | --- | --- | --- | --- |"
KINDS = ("仮説", "傾向", "方針")


def require(condition):
    if not condition:
        raise ValueError("不明な形式または操作です。元のファイルを保持してください。")


def cell(value):
    require(isinstance(value, str) and 0 < len(value) <= 100 and value.strip() == value)
    require(value.isprintable() and not any(c in value for c in "|<>[]"))
    return value


def day(value):
    require(isinstance(value, str) and datetime.date.fromisoformat(value).isoformat() == value)
    return value


def load(text):
    lines = text.splitlines()
    require(len(lines) >= 6 and lines[:2] == [TITLE, ""] and lines[2].startswith(MODE))
    mode = lines[2][len(MODE):]
    require(mode in MODES and lines[3:6] == ["", HEADER, RULE])
    rows = {}
    for line in lines[6:]:
        require(line.startswith("| ") and line.endswith(" |"))
        row = tuple(cell(x) for x in line[2:-2].split(" | "))
        require(len(row) == 6 and row[4] in KINDS and row[:2] not in rows)
        day(row[5])
        rows[row[:2]] = row[2:]
    return mode, rows


def transform(text, changes):
    mode, rows = load(text) if text is not None else (MODES[0], {})
    require(isinstance(changes, list))
    for change in changes:
        require(isinstance(change, dict))
        op = change["op"]
        if op == "mode":
            require(set(change) == {"op", "value"} and change["value"] in MODES)
            mode = change["value"]
            continue
        if op == "clear":
            require(change == {"op": "clear", "confirm": "全件初期化"})
            rows.clear()
            mode = "停止"
            continue
        key = cell(change["scope"]), cell(change["axis"])
        if op == "forget":
            require(set(change) == {"op", "scope", "axis"} and key in rows)
            del rows[key]
            continue
        require(op in ("policy", "choice"))
        require(set(change) == {"op", "scope", "axis", "pick", "why", "date"})
        pick, why, date = cell(change["pick"]), cell(change["why"]), day(change["date"])
        previous = rows.get(key)
        if mode == "停止" or (op == "choice" and mode != MODES[0]):
            continue
        if previous:
            require(date >= previous[3])
        kind = "方針"
        if op == "choice":
            if previous and previous[2] == "方針":
                continue
            kind = "仮説"
            if previous and previous[0] == pick:
                if previous[3] == date:
                    if why == "未確認" or why == previous[1]:
                        continue
                    kind = previous[2]
                else:
                    kind = "傾向"
                if why == "未確認":
                    why = previous[1]
        if previous and previous[:3] == (pick, why, kind) and op == "policy":
            continue
        rows[key] = pick, why, kind, date
    lines = [TITLE, "", MODE + mode, "", HEADER, RULE]
    lines.extend("| " + " | ".join(k + v) + " |" for k, v in rows.items())
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    try:
        require(len(sys.argv) == 2)
        old = None if sys.argv[1] == "--new" else Path(sys.argv[1]).read_text(encoding="utf-8")
        sys.stdout.write(transform(old, json.load(sys.stdin)))
    except (OSError, ValueError, KeyError, TypeError, OverflowError):
        sys.exit("更新を中止しました。元データと変更内容を確認してください。")
