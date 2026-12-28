"""data/site-pages.json 의 동 글용 '그 동 사실' 자료(data/dong-facts.json)를 공공데이터로 만든다.

사용: python -I scripts/build_dong_facts.py KIOSK_JSON CENTER_CSV BJD_CSV [OUT]
  KIOSK_JSON  전국무인민원발급정보표준데이터(15012893) 의 /download/standard.json 응답(JSON 배열)
  CENTER_CSV  행정안전부_읍면동 하부행정기관 현황(15059715) csv
  BJD_CSV     국토교통부_전국 법정동(15063424) csv
원본은 저장소에 두지 않는다(경로만 인자로).
"""
import csv, json, re, sys, os
from collections import defaultdict

SIDO = {"경기": "경기도", "충남": "충청남도", "충북": "충청북도"}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
kiosk_p, center_p, bjd_p = sys.argv[1:4]
out_p = sys.argv[4] if len(sys.argv) > 4 else os.path.join(ROOT, "data", "dong-facts.json")

kiosks = json.load(open(kiosk_p, encoding="utf-8"))
centers = list(csv.DictReader(open(center_p, encoding="utf-8-sig")))
bjd = list(csv.DictReader(open(bjd_p, encoding="utf-8-sig")))
pages = json.load(open(os.path.join(ROOT, "data", "site-pages.json"), encoding="utf-8"))["pages"]
targets = sorted({(p["sido"], p["full"], p["place"]) for p in pages if p.get("unit") == "동"})

nodig = lambda s: re.sub(r"\d+", "", s)
def addr_key(a):  # 괄호·공백·끝 공백 제거: 같은 건물 주소 비교용
    return re.sub(r"\s+", "", re.sub(r"\(.*?\)", "", a or ""))

# 법정동 파일: (시도, 시군구) -> 리/동 이름 -> 읍면 후보
ri_eup = defaultdict(set)
dong_set = set()
for r in bjd:
    key = (r["시도명"], r["시군구명"])
    if r["리명"]:
        ri_eup[key + (r["리명"],)].add(r["읍면동명"])
    elif r["읍면동명"]:
        dong_set.add(key + (r["읍면동명"],))

def parse_lnm(a, sido, sg):  # 지번주소 -> (읍면, 동·리) ; 시군구가 다르면 None
    t = (a or "").split()
    k = len(sg.split())
    if len(t) < 1 + k + 1 or t[0] != sido or t[1:1 + k] != sg.split():
        return None
    rest = t[1 + k:]
    if rest[0].endswith(("읍", "면")) and len(rest) > 1:
        return rest[0], rest[1]
    return "", rest[0]

def kiosk_item(r, scope):
    doc = r["ISSU_CVPL_KND"] or ""
    hrs = []
    if r["OPER_DAY_ST_TIME"]: hrs.append(f"평일 {r['OPER_DAY_ST_TIME']}~{r['OPER_DAY_END_TIME']}")
    if r["OPER_HOL_ST_TIME"]: hrs.append(f"공휴일 {r['OPER_HOL_ST_TIME']}~{r['OPER_HOL_END_TIME']}")
    if r["OPENINGTIME_DESC"]: hrs.append(r["OPENINGTIME_DESC"])
    memo = "자동차등록원부 발급 가능(자료 기재)" if "자동차등록원부" in doc else "자료의 발급 서류에 자동차등록원부 없음"
    if "인감" in doc: memo += "; 인감 관련 서류 기재 있음"
    return {"설치장소": r["ITLPC"], "설치위치": r["INSTL_LC"], "주소": r["RDNMADR"] or r["LNMADR"],
            "지번주소": r["LNMADR"], "운영시간": " / ".join(hrs) if hrs else "자료에 없음",
            "발급 서류 메모": memo, "관리기관": r["INSTITUTION_NM"], "전화": r["PHONE_NUMBER"] or "",
            "범위": scope, "자료 기준일": r["REFERENCE_DATE"]}

def cname(c):
    return re.sub(r"\s*(주민센터|행정복지센터|사무소|출장소)$", "", c["읍면동"]).strip()

SRC_K = {"자료 이름": "전국무인민원발급정보표준데이터", "제공 기관": "행정안전부", "기준일": "행별 기준일은 각 항목 '자료 기준일'(포털 수정일 2025-12-02)", "url": "https://www.data.go.kr/data/15012893/standard.do"}
SRC_C = {"자료 이름": "행정안전부_읍면동 하부행정기관 현황", "제공 기관": "행정안전부", "기준일": "2025-12-31(포털 수정일 2026-04-03)", "url": "https://www.data.go.kr/data/15059715/fileData.do"}
SRC_B = {"자료 이름": "국토교통부_전국 법정동", "제공 기관": "국토교통부", "기준일": "2026-06-30", "url": "https://www.data.go.kr/data/15063424/fileData.do"}

res = {}
for sido_s, full, place in targets:
    sido = SIDO[sido_s]
    t = full.split()
    name = t[-1]
    sg = " ".join(t[:-1])
    names = {name, nodig(name)}
    is_ri = name.endswith("리")
    eups = set()
    if is_ri:
        for n in names: eups |= ri_eup.get((sido, sg, n), set())
    ambiguous = is_ri and len(eups) > 1
    eup = next(iter(eups)) if len(eups) == 1 else None

    # --- 발급기
    mine, same_eup = [], []
    for r in kiosks:
        if r["INSTT_NM"] != f"{sido} {sg.split()[0]}":  # 구가 있는 시도 기관명은 시 단위
            continue
        pr = parse_lnm(r["LNMADR"], sido, sg)
        if pr is None:
            continue
        e, u = pr
        pm = re.search(r"\(([^)]+)\)\s*$", r["RDNMADR"] or "")  # 도로명 괄호의 법정동과 지번이 어긋나는 행은 뺀다
        if not is_ri and pm and "," not in pm.group(1) and pm.group(1).endswith("동") and pm.group(1) != u:
            continue
        if u in names and not ambiguous and (e == (eup or "") if is_ri else True):
            mine.append(r)
        elif is_ri and eup and e == eup:
            same_eup.append(r)
    # 지번주소가 비어 있는 행: 도로명 주소 괄호 안 법정동으로 동만 보충
    if not is_ri:
        have = {id(r) for r in mine}
        for r in kiosks:
            if r["LNMADR"] or r["INSTT_NM"] != f"{sido} {sg.split()[0]}" or id(r) in have: continue
            m = re.search(r"\(([^)]+)\)", r["RDNMADR"] or "")
            if m and name in [x.strip() for x in m.group(1).split(",")]:
                mine.append(r)
    pri = lambda r: ("자동차등록원부" not in r["ISSU_CVPL_KND"], not re.search(r"센터|사무소|청|면|읍", r["ITLPC"]))
    items = [kiosk_item(r, "그 동 주소" if not is_ri else "그 리 주소") for r in sorted(mine, key=pri)[:3]]
    if not items and same_eup:
        items = [kiosk_item(r, "같은 읍·면") for r in sorted(same_eup, key=pri)[:3]]

    # --- 행정복지센터 / 행정동
    cs = [c for c in centers if c["시도"] == sido_s and c["시군구"] == sg]
    ctr, hd = [], []
    if is_ri:
        if eup:
            for c in cs:
                if cname(c) == eup:
                    ctr.append((c, "읍·면 이름 일치"))
    else:
        for c in cs:
            if nodig(cname(c)) in names:
                ctr.append((c, "이름 일치")); hd.append(cname(c))
        if not ctr:
            for c in cs:
                m = re.search(r"\(([^)]+)\)\s*$", c["주소"].strip())
                if m and name in [x.strip() for x in m.group(1).split(",")]:
                    ctr.append((c, "센터 주소 괄호에 그 동 이름(관할 여부는 자료에 없음)"))
        if not ctr:  # 발급기가 센터 안에 있는 경우
            for r in mine:
                for c in cs:
                    if cname(c) and cname(c) in (r["ITLPC"] or "").replace(" ", ""):
                        ctr.append((c, "그 동 주소의 발급기 설치 장소(관할 여부는 자료에 없음)"))
    seen, centers_out = set(), []
    for c, why in ctr:
        if c["읍면동"] in seen: continue
        seen.add(c["읍면동"])
        tel = next((r["PHONE_NUMBER"] for r in kiosks if r["PHONE_NUMBER"] and addr_key(r["RDNMADR"]) == addr_key(c["주소"]) and addr_key(c["주소"])), "")
        d = {"이름": c["읍면동"], "주소": c["주소"].strip(), "우편번호": c["우편번호"], "근거": why}
        if tel: d["전화"] = tel; d["전화 출처"] = "같은 주소 발급기 자료의 연락처(센터 대표번호 아닐 수 있음)"
        centers_out.append(d)
    centers_out = centers_out[:3]

    miss = []
    if not items: miss.append("발급기: 그 동(법정동) 주소에서 설치 기록이 없음" if not ambiguous else f"발급기: 같은 이름의 리가 {len(eups)}개 읍·면({', '.join(sorted(eups))})에 있어 구분 못 함")
    if not centers_out: miss.append("행정복지센터: 이름·주소로 연결되는 센터 없음(행정동 이름이 법정동과 달라 자료만으로 못 잇음)")
    elif items and items[0]["범위"] == "같은 읍·면": miss.append("발급기: 그 리 주소에는 없고 같은 읍·면 것만 넣음")
    srcs = [SRC_B]
    if items: srcs.append(SRC_K)
    if centers_out: srcs.append(SRC_C)
    res[place] = {"full": full, "발급기": items, "행정복지센터": centers_out, "행정동": sorted(set(hd)),
                  "출처": srcs, "못 찾음": "; ".join(miss)}

json.dump(res, open(out_p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = len(res)
print("대상", n, "발급기>=1", sum(1 for v in res.values() if v["발급기"]),
      "(그 동/리 주소)", sum(1 for v in res.values() if v["발급기"] and v["발급기"][0]["범위"] != "같은 읍·면"),
      "센터>=1", sum(1 for v in res.values() if v["행정복지센터"]),
      "행정동>=1", sum(1 for v in res.values() if v["행정동"]))
