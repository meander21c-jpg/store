import json,sys,html,datetime
src,ym,out=sys.argv[1],sys.argv[2],sys.argv[3]
docs={}
for l in open(src,encoding='utf-8'):
  i=l.find('{')
  if i<0: continue
  try:o=json.loads(l[i:])
  except: continue
  docs[o['id']]=o.get('data',{})
D=json.loads(docs['asset-data']['json'])['data']
X=docs.get('asset-extra',{}) or {}
paid=X.get('paid',{})
rows=[];tot_exp=tot_got=0
for b in D['buildings']:
  for u in b['units']:
    r=u.get('rent') or 0
    if not r or r<=0: continue
    k=b['name']+'|'+u['unit'];v=u.get('pay',{}).get(ym)
    o=(paid.get(k) or {}).get(ym)
    if o=='paid' or (isinstance(v,(int,float)) and v>0): st='입금';amt=v if isinstance(v,(int,float)) and v>0 else r*10000
    elif o=='unpaid' or (isinstance(v,str) and ('미입금' in v or '미납' in v)): st='미입금';amt=0
    elif isinstance(v,str) and '공실' in v: st='공실';amt=0
    else: st='확인 전';amt=0
    name=str(u.get('contact','')).split('\n')[0]
    import re;name=re.sub(r'0?1?[016789]?[-\s.]?\d{3,4}[-\s.]?\d{4}','',name).strip()
    tot_exp+=r*10000 if st!='공실' else 0; tot_got+=amt
    rows.append((b['name'],u['unit'],name,r,u.get('payday') or '',st,amt))
y,m=ym.split('-')
cnt={s:sum(1 for x in rows if x[5]==s) for s in ['입금','미입금','확인 전','공실']}
tr=''.join(f"<tr class='{ {'입금':'ok','미입금':'bad','확인 전':'warn','공실':'mute'}[r[5]] }'><td>{html.escape(r[0])}</td><td>{html.escape(r[1])}</td><td>{html.escape(r[2])}</td><td class=n>{r[3]:,}만</td><td class=n>{r[4]}</td><td>{r[5]}</td><td class=n>{r[6]:,}</td></tr>" for r in rows)
H=f"""<html><head><meta charset=utf-8><style>@page{{size:A4;margin:14mm}}body{{font-family:'Noto Sans CJK KR','Noto Sans KR',sans-serif;font-size:11px;color:#222}}h1{{font-size:18px;margin:0 0 4px}}.s{{color:#555;margin-bottom:10px}}table{{border-collapse:collapse;width:100%}}th,td{{border:1px solid #ccc;padding:4px 6px;white-space:nowrap}}th{{background:#eef3f0}}.n{{text-align:right}}.ok td:nth-child(6){{color:#0b843a;font-weight:700}}.bad td:nth-child(6){{color:#c62f2f;font-weight:700}}.warn td:nth-child(6){{color:#a86200;font-weight:700}}.mute{{color:#888}}.k{{display:flex;gap:16px;margin:8px 0 12px}}.k div{{border:1px solid #ddd;border-radius:6px;padding:6px 10px}}</style></head><body>
<h1>{y}년 {int(m)}월 월세 입금 현황</h1><div class=s>성환공인중개사사무소 · 작성 {datetime.date.today().isoformat()} · 자료: 자산관리 프로그램(가계부 입금 자동 확인 반영)</div>
<div class=k><div>입금 <b>{cnt['입금']}</b>세대</div><div>미입금 <b>{cnt['미입금']}</b></div><div>확인 전 <b>{cnt['확인 전']}</b></div><div>공실 <b>{cnt['공실']}</b></div><div>받은 월세 <b>{tot_got:,}원</b> / 예정 {tot_exp:,}원</div></div>
<table><tr><th>건물</th><th>호수</th><th>임차인</th><th>월세</th><th>입금일(매월)</th><th>상태</th><th>받은 금액(원)</th></tr>{tr}</table></body></html>"""
open(out,'w',encoding='utf-8').write(H)
print(cnt,tot_got,tot_exp)
