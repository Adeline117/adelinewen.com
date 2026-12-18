#!/usr/bin/env python3
"""Build the Chinese heading face: Zhuque Fangsong (朱雀仿宋, SIL OFL 1.1, license in
app/fonts/ZhuqueFangsong-OFL.txt) cut down to the hanzi in the section titles.

Chinese has no true italic, so where the English headings are italic the Chinese
ones use Fangsong, the conventional counterpart, instead of a faked slant.

Re-run after changing a Chinese section title:

  gh release download -R TrionesType/zhuque v0.212 -p 'ZhuqueFangsong-v0.212.zip'
  unzip ZhuqueFangsong-v0.212.zip
  python3 scripts/subset-zh-headings.py ZhuqueFangsong-Regular.ttf

Writes app/fonts/zhuque-fangsong-headings.woff2.
"""
import pathlib
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "components/Site.tsx"
OUT = ROOT / "app/fonts/zhuque-fangsong-headings.woff2"
HANZI = re.compile(r"[一-鿿＆]")


def main(src: str) -> None:
    titles = re.findall(r'\btitle: "([^"]*)"', SITE.read_text(encoding="utf-8"))
    chars = sorted({c for t in titles for c in HANZI.findall(t)})
    font = TTFont(src)
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    sub = subset.Subsetter(options=opts)
    sub.populate(text="".join(chars))
    sub.subset(font)
    font.save(OUT)
    print(f"{len(chars)} characters ({''.join(chars)}) -> {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024 + 1} KB)")


if __name__ == "__main__":
    main(sys.argv[1])
