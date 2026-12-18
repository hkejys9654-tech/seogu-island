# 서구 아일랜드 빌드: src/head.html + src/template.html(+해온이 그림, 기본 뉴스) → index.html
import json, pathlib
src = pathlib.Path(__file__).resolve().parent
root = src.parent
t = (src / "template.html").read_text(encoding="utf-8")
haeon = json.dumps(json.loads((src / "haeon.json").read_text(encoding="utf-8")), ensure_ascii=False)
news = json.dumps(json.loads((root / "news.json").read_text(encoding="utf-8")), ensure_ascii=False)
t = t.replace("__HAEON__", haeon).replace("__NEWS__", news).replace("</style>\n", "</style>\n</head>\n<body>\n", 1)
head = (src / "head.html").read_text(encoding="utf-8")
(root / "index.html").write_text(head + t.replace("/*__REAL__*/\n", "") + "\n</body>\n</html>\n", encoding="utf-8")
print("built", len(t))
# 실사풍 시험판: 같은 원본에 src/real.js 를 끼워 real.html 로 따로 만듦(기존 index.html 은 그대로)
real = (src / "real.js").read_text(encoding="utf-8")
assert "const REALON=false;" in t and "/*__REAL__*/" in t
tr = t.replace("const REALON=false;", "const REALON=true;").replace("/*__REAL__*/", real)
(root / "real.html").write_text(head.replace("<head>", '<head>\n<meta name="robots" content="noindex">', 1) + tr + "\n</body>\n</html>\n", encoding="utf-8")
print("built real.html", len(tr))
# 함께가게 소개 페이지(개인정보 없는 공개 화면): src/store.html → store/index.html
(root / "store").mkdir(exist_ok=True)
(root / "store" / "index.html").write_text((src / "store.html").read_text(encoding="utf-8").replace("__HAEON_WAVE__", json.loads((src / "haeon.json").read_text(encoding="utf-8"))["wave"]), encoding="utf-8")
print("built store page")
