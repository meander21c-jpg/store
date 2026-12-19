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
def ym_add(ym,n):
  y,m=map(int,ym.split('-'));m+=n
  while m<1:m+=12;y-=1
  while m>12:m-=12;y+=1
  return f'{y:04d}-{m:02d}'
def stat(u,k,mm):
  v=u.get('pay',{}).get(mm);o=(paid.get(k) or {}).get(mm)
  if o=='paid' or (isinstance(v,(int,float)) and v>0): return '입금'
  if o=='unpaid' or (isinstance(v,str) and ('미입금' in v or '미납' in v)): return '미입금'
  if isinstance(v,str) and '공실' in v: return '공실'
  return '확인 전' if mm==ym else ('미입금' if v is None and (u.get('start') or '0000')[:7]<=mm else '-')
months=[ym_add(ym,-i) for i in range(5,-1,-1)]
trend=[];arrears=[]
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
    ss=[stat(u,k,mm) for mm in months];trend.append((b['name'],u['unit'],name,ss))
    run=0
    for x in reversed(ss):
      if x in('미입금','확인 전'):run+=1
      else:break
    if run>=2: arrears.append({'building':b['name'],'unit':u['unit'],'name':name,'rent_man':r,'deposit_man':u.get('deposit'),'months':[mm for mm,x in zip(months,ss) if x in('미입금','확인 전')][-run:],'start':u.get('start'),'end':u.get('baseEnd'),'commercial':bool(u.get('commercial'))})
y,m=ym.split('-')
cnt={s:sum(1 for x in rows if x[5]==s) for s in ['입금','미입금','확인 전','공실']}
tr=''.join(f"<tr class='{ {'입금':'ok','미입금':'bad','확인 전':'warn','공실':'mute'}[r[5]] }'><td>{html.escape(r[0])}</td><td>{html.escape(r[1])}</td><td>{html.escape(r[2])}</td><td class=n>{r[3]:,}만</td><td class=n>{r[4]}</td><td>{r[5]}</td><td class=n>{r[6]:,}</td></tr>" for r in rows)
H=f"""<html><head><meta charset=utf-8><style>@page{{size:A4;margin:14mm}}body{{font-family:'Noto Sans CJK KR','Noto Sans KR',sans-serif;font-size:11px;color:#222}}h1{{font-size:18px;margin:0 0 4px}}.s{{color:#555;margin-bottom:10px}}table{{border-collapse:collapse;width:100%}}th,td{{border:1px solid #ccc;padding:4px 6px;white-space:nowrap}}th{{background:#eef3f0}}.n{{text-align:right}}.ok td:nth-child(6){{color:#0b843a;font-weight:700}}.bad td:nth-child(6){{color:#c62f2f;font-weight:700}}.warn td:nth-child(6){{color:#a86200;font-weight:700}}.mute{{color:#888}}.k{{display:flex;gap:16px;margin:8px 0 12px}}.k div{{border:1px solid #ddd;border-radius:6px;padding:6px 10px}}</style></head><body>
<h1>{y}년 {int(m)}월 월세 입금 현황</h1><div class=s>성환공인중개사사무소 · 작성 {datetime.date.today().isoformat()} · 자료: 자산관리 프로그램(가계부 입금 자동 확인 반영)</div>
<div class=k><div>입금 <b>{cnt['입금']}</b>세대</div><div>미입금 <b>{cnt['미입금']}</b></div><div>확인 전 <b>{cnt['확인 전']}</b></div><div>공실 <b>{cnt['공실']}</b></div><div>받은 월세 <b>{tot_got:,}원</b> / 예정 {tot_exp:,}원</div></div>
<h2 style='font-size:14px;margin:0 0 6px'>이번 달</h2><table><tr><th>건물</th><th>호수</th><th>임차인</th><th>월세</th><th>입금일(매월)</th><th>상태</th><th>받은 금액(원)</th></tr>{tr}</table>
<h2 style='font-size:14px;margin:16px 0 6px'>최근 6개월 입금 추이 (●입금 ✕미입금 ?확인 전 ○공실)</h2>
<table><tr><th>건물</th><th>호수</th><th>임차인</th>{''.join(f'<th>{int(mm[5:])}월</th>' for mm in months)}</tr>{''.join(f"<tr><td>{html.escape(t[0])}</td><td>{html.escape(t[1])}</td><td>{html.escape(t[2])}</td>"+''.join(f"<td style='text-align:center;color:{ {'입금':'#0b843a','미입금':'#c62f2f','확인 전':'#a86200'}.get(x,'#888') }'>{ {'입금':'●','미입금':'✕','확인 전':'?','공실':'○'}.get(x,'-') }</td>" for x in t[3])+"</tr>" for t in trend)}</table>
{('<p style="margin-top:10px;color:#c62f2f;font-weight:700">⚠ 2개월 이상 연속 미입금: '+', '.join(html.escape(a['building']+' '+a['unit']+'('+a['name']+') '+str(len(a['months']))+'개월') for a in arrears)+'</p>') if arrears else ''}
</body></html>"""
open(out,'w',encoding='utf-8').write(H)
json.dump({'count':cnt,'got':tot_got,'expected':tot_exp,'arrears':arrears},open(out+'.json','w',encoding='utf-8'),ensure_ascii=False)
print(cnt,tot_got,tot_exp,len(arrears))
