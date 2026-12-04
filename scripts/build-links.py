import json,re,unicodedata,collections,sys,math
F,NB,OUTD=sys.argv[1:4]
d=json.load(open(F));L=d['locations'];nb=json.load(open(NB))
def norm(s):
    s=unicodedata.normalize('NFD',s.lower()); s=''.join(c for c in s if unicodedata.category(c)!='Mn')
    s=s.replace("'",'').replace('’','').replace('&',' and ')
    return re.findall(r'[a-z0-9]+',s)
# district of each point
def pip(x,y,r):
    c=False;j=len(r)-1
    for i in range(len(r)):
        xi,yi=r[i];xj,yj=r[j]
        if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi: c=not c
        j=i
    return c
dist={}
for l in L:
    reg=l[6]
    if not reg:
        for di in d['districts']:
            if any(pip(l[2],l[3],r) for r in di['rings']): reg=di['name'];break
    dist[l[0]]=reg
COL={'oro':'gold','argento':'silver','bronzo':'bronze','bianca':'white','bianco':'white','rossa':'red','rosso':'red','arancio':'orange','arancione':'orange','viola':'purple','blu':'blue','verde':'green','nera':'black','nero':'black','rosa':'pink','gialla':'yellow','giallo':'yellow','bordeaux':'deep'}
ENCOL=set('gold silver bronze white red orange purple blue green black pink yellow deep'.split())
STOP=set('the a of di da del della in il la le lo e and card carta safe cassaforte garage safehouse covo cocaine flamingo murale sottacqua acqua sott 1010 at on to with van rivista libro magazine book styling'.split())
KIND={'Casseforti':['safe','gang','bank'],'Covi':['safehouse'],'Garage':['safehouse','other'],
 'Collezionabili':['flamingo','magazine','underwater','mural','streetart','treasure','meteorite','package','bottle','bookswap','kenton','playlist','waink','meditation'],
 'Auto':['vehicle'],'Randy':['vehicle'],'Wyman':['vehicle'],'Look':['waink','magazine','shop'],'Vestiti':['shop','other','event']}
byk=collections.defaultdict(list)
for l in L: byk[l[1]].append(l)
idf=collections.Counter()
for l in L:
    for t in set(norm(l[4])): idf[t]+=1
w=lambda t: math.log(8000/(1+idf.get(t,0)))
DN=[di['name'] for di in d['districts']]
def byzone(x,ids):
    z=norm(x['z']); zs=' '.join(z)
    names=[n for n in DN if ' '.join(norm(n)) in zs]
    if names:
        f=[i for i in ids if dist[i] in names]
        if f: return f
    return ids
links={}
cards=[]
for l in byk['card']:
    m=re.match(r'(.*?) card:?\s*(.*)$',l[4],re.I)
    if not m: continue
    rest=norm(m.group(2))
    cards.append((set(norm(m.group(1)))-STOP,set(t for t in rest if t not in ENCOL)-STOP,set(t for t in rest if t in ENCOL),l))
for x in nb:
    if x['t']!='Carte' or x['n'].startswith('Altre'): continue
    mm=re.match(r'#\d+\s+(.*?)(?:\s*\(([^)]*)\))?$',x['n'])
    if not mm: continue
    name=set(norm(mm.group(1)))-STOP; col=set()
    if mm.group(2):
        c=mm.group(2).lower().strip()
        if c in COL: col={COL[c]}
        else: name|=set(norm(c))
    setn=set(norm(x['s']))-STOP
    hits=[]
    for cs,cn,cc,l in cards:
        if not cs or not name or not cn or len(setn&cs)/len(setn|cs)<.5: continue
        j=len(name&cn)/len(name|cn)
        if j<.5: continue
        if col and cc and not (col&cc): continue
        hits.append((j+(.2 if col and col&cc else 0),l[0]))
    if hits:
        b=max(h[0] for h in hits); ids=byzone(x,[h[1] for h in hits if h[0]>=b-1e-9])
        if len(ids)<=4: links[x['id']]=ids
TH={'Auto':.45,'Randy':.45,'Wyman':.5,'Garage':.5,'Covi':.5,'Casseforti':.45,'Collezionabili':.5,'Look':.45,'Vestiti':.6}
for x in nb:
    if x['t'] not in TH or x['s']=='Orologi': continue
    toks=set(t for t in norm(x['n']) if t not in STOP)
    if not toks: continue
    sc=[]
    for k in KIND[x['t']]:
        for l in byk[k]:
            lt=set(t for t in norm(l[4]) if t not in STOP); inter=toks&lt
            if inter: sc.append((sum(w(t) for t in inter)/sum(w(t) for t in toks|lt),l[0]))
    if not sc: continue
    b=max(s[0] for s in sc)
    if b<TH[x['t']]: continue
    ids=byzone(x,[s[1] for s in sc if s[0]>=b-0.02])
    if len(ids)<=6: links[x['id']]=ids
# outputs
for x in nb:
    x['p']=links.get(x['id'],[])
json.dump(nb,open(OUTD+'/data.json','w'),ensure_ascii=False,separators=(',',':'))
IT={'flamingo':'Fenicotteri di cocaina','card':'Carte collezionabili','waink':'Scansioni WAiNK','magazine':'Riviste, libri e fumetti','meditation':'Punti di meditazione','underwater':'Scoperte subacquee','kenton':'Set di Kenton','playlist':'Playlist uniche','hoop':'Canestri','bret':'Bersagli di Bret','stunt':'Acrobazie e salti','race':'Gare','drone':'Gare coi droni','range':'Poligoni di tiro','arcade':'Videogiochi, biliardo e minigolf','gang':'Operazioni delle gang','bank':'Banche e caveau','smash':"Spacca e arraffa",'store':'Negozi da rapinare','fence':"Ricettatori e Pay 'n' Spray",'other':'Altro','package':'Pacchi nascosti','meteorite':'Meteoriti','treasure':'Tesori','bottle':'Messaggi in bottiglia','bookswap':'Scambio libri','mural':'Murales 1010','streetart':'Street art di Ahol','vehicle':'Veicoli speciali','bridge':'Sotto i ponti','knife':'Voli radenti','basejump':'Lanci BASE e paracadute','fishing':'Punti di pesca','hunting':'Caccia','event':'Eventi casuali','safe':'Casseforti','towatm':'Bancomat da trainare','payday':'Prestiti Payday','weapon':'Armi','safehouse':'Covi e garage','shop':'Negozi e servizi','food':'Cibo, bar e locali','hotel':'Hotel','transport':'Trasporti','civic':'Polizia, ospedali e uffici','leisure':'Svago e sport','nature':'Natura','building':'Edifici e monumenti'}
GR={'Collectibles':'Collezionabili','Activities':'Attività','Crime':'Crimine','Places':'Luoghi','Other':'Altro'}
kinds=d['categories']['kinds']; kix={k['key']:i for i,k in enumerate(kinds)}
assert all(k['key'] in IT for k in kinds), [k['key'] for k in kinds if k['key'] not in IT]
r1=lambda v: round(v,1)
out={'src':d['meta'],'groups':[GR[g] for g in d['categories']['groups']],
 'kinds':[[k['key'],IT[k['key']],k['colour'],GR[k['group']]] for k in kinds],
 'districts':[[di['name'],r1(di['x']),r1(di['y']),[[c for p in r for c in (r1(p[0]),r1(p[1]))] for r in di['rings']]] for di in d['districts']],
 'pts':[[l[0],kix[l[1]],r1(l[2]),r1(l[3]),l[4],l[5],dist[l[0]],l[7]] for l in L]}
json.dump(out,open(OUTD+'/map.json','w'),ensure_ascii=False,separators=(',',':'))
c=collections.Counter(x['t'] for x in nb if x['p']); print(sum(c.values()),c, collections.Counter(len(x['p']) for x in nb if x['p']))
