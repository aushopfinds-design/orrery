"""Check text that is actually extractable from the 35 paid-report regression PDFs."""
import re
import subprocess
import sys
from pathlib import Path

root = Path(sys.argv[1])
files = sorted(root.glob("profile-*/*.pdf"))
assert len(files) == 35, f"Expected 35 PDFs, found {len(files)}"
for file in files:
    text = subprocess.check_output(["pdftotext", "-layout", str(file), "-"], text=True)
    pages = text.split("\f")
    cards = [page for page in pages if "MY PERSONAL KEY" in page]
    expected = 2 if file.name.startswith(("03-", "07-")) else 1
    assert len(cards) == expected, f"{file}: {len(cards)} readable cards, expected {expected}"
    assert cards == pages[1:1 + expected], f"{file}: destiny cards must directly follow the cover"
    assert "Your Questions" in pages[2 + expected], f"{file}: question contents must follow the welcome letter"
    for card in cards:
        for label in ("THE FATE KEY", "ELEMENT", "ZODIAC", "MY NUMBERS", "MY COLOUR", "thefatekey.com"):
            assert label in card, f"{file}: missing selectable card text {label}"
        assert re.search(r"[♈-♓]", card), f"{file}: missing printed zodiac glyph"
    assert not re.search(r"Dear [?�□]+|\?\s+(?:Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces)\b", text), file
    summaries = [page for page in pages if "Your Next Steps" in page]
    assert len(summaries) == 1 and "How Your Destiny Card Connects" in summaries[0], file
    assert re.search(r"(?m)^\s*3\. ", summaries[0]), f"{file}: fewer than three next steps"
    if file.name.startswith("04-"):
        planner = next(page for page in pages if "Your 12-Month Planner" in page)
        assert len(re.findall(r"(?m)^\s*\w+ \d{4}\s+·\s+(?:Clearer support|Worth a small test|Extra care|Main focus)", planner)) == 12, file
        assert "include that demand in the same decision" not in text, file
        assert "Five-colour tradition" in text and "https://www.korea.net" not in text, file
print(f"{len(files)} purchased PDFs passed selectable card, zodiac, summary and planner checks.")
