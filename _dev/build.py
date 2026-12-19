"""Build index.html. Run from anywhere: python _dev/build.py"""
import json, random, time, urllib.parse, html
from pathlib import Path
R=Path(__file__).resolve().parent.parent
A=json.loads((R/'_dev/assets.json').read_text()); B=A['blobs']
BASE='https://shaunvand.github.io/moover-shuttle/'
WA='https://wa.me/27829034403?text='+urllib.parse.quote("Hi Moover! I'd like to book a trip.")

def van(i):
    sp=[(1,96,52,.42,20),(0,160,44,.34,0),(5,232,56,.44,60),(3,300,42,.3,0),(2,372,60,.5,90),(7,428,108,.42,30),(4,470,52,.3,0),(6,592,150,.5,10),(1,560,132,.3,0),(0,52,150,.3,40)]
    spots=''.join(f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="{B[b]}"/>' for b,x,y,s,r in sp)
    def wheel(x): return f'<g transform="translate({x} 244)"><g class="whl"><circle r="41" fill="#1b1b1a"/><circle r="27" fill="#cfd0cc"/><circle r="8" fill="#8f918c"/>'+''.join(f'<path transform="rotate({a})" d="M-4 -9H4L6 -24H-6Z" fill="#8f918c"/>' for a in range(0,360,60))+'</g></g>'
    body='M34 240V84Q34 44 74 38L438 32Q492 32 524 62L584 132Q614 142 618 172L624 226Q624 246 606 246H34Z'
    return f'''<svg class="van" viewBox="0 0 660 290" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="vb{i}"><path d="{body}"/></clipPath></defs><ellipse cx="330" cy="283" rx="300" ry="6" fill="#000" opacity=".22"/><g class="vbody"><path d="{body}" fill="#fffdf7"/><g clip-path="url(#vb{i})"><g fill="#141412">{spots}</g><path d="M30 172H640V186H30Z" fill="#f7a61c"/><path d="M30 226H640V250H30Z" fill="#e4dfd2"/></g><path d="M66 78H402Q410 78 408 88L398 140Q396 148 386 148H66Q58 148 58 140V86Q58 78 66 78Z" fill="#2a2e33"/><path d="M436 78H488Q502 78 512 90L550 136Q556 146 544 146H436Q428 146 428 138V86Q428 78 436 78Z" fill="#2a2e33"/><path d="M80 84H150L128 142H80ZM452 84H474L462 140H440Z" fill="#fff" opacity=".12"/><path d="M418 70V222M168 78V148M286 78V148" stroke="#cfc9ba" stroke-width="2" fill="none"/><rect x="430" y="158" width="20" height="5" rx="2" fill="#8f918c"/><rect x="548" y="120" width="15" height="28" rx="6" fill="#141412"/><path d="M596 178Q616 178 619 188L621 204H600Q590 194 596 178Z" fill="#fff3c9" stroke="#b9b4a5"/><rect x="31" y="186" width="10" height="34" rx="4" fill="#c8232c"/><rect x="612" y="226" width="20" height="16" rx="5" fill="#3a3a38"/><text x="290" y="218" font-family="Abril Fatface" font-size="30" text-anchor="middle" fill="#141412">MOOVER</text></g><g fill="#141412"><path d="M98 246A50 50 0 0 1 198 246ZM458 246A50 50 0 0 1 558 246Z"/></g>{wheel(148)}{wheel(508)}</svg>'''

r=random.Random(8)
def tree(x,y,s,c='#5f7a4a'): return f'<g transform="translate({x} {y}) scale({s})"><path d="M-5 0H5V-60H-5Z" fill="#6b4c33"/><path transform="translate(0 -88) scale(.95)" d="{B[r.randrange(8)]}" fill="{c}"/></g>'
def house(x,y,s,w,roof): return f'<g transform="translate({x} {y}) scale({s})"><path d="M0 0V-92H180V0Z" fill="{w}"/><path d="M-14 -88 46 -150H134L194 -88Z" fill="{roof}"/><path d="M100 -124H150V-160H164V-92Z" fill="{w}"/><rect x="22" y="-66" width="36" height="34" fill="#39424a"/><rect x="122" y="-66" width="36" height="34" fill="#39424a"/><rect x="74" y="-62" width="30" height="62" fill="#7a3f22"/></g>'
def hills():
    W=3200
    def ridge(y,a,c,k):
        d=f'M0 900V{y}'; n=8
        for i in range(n): d+=f'q{W/n/2} {-a*(1 if i%2 else .5)} {W/n} 0'
        return f'<path d="{d}V900Z" fill="{c}"/>'
    return f'<svg viewBox="0 0 {W} 900" preserveAspectRatio="xMinYMax slice">{ridge(690,190,"#a9c4a0",0)}{ridge(735,130,"#8fb084",1)}</svg>'
def world():
    W=5200; o=f'<path d="M0 720H{W}V900H0Z" fill="#7d9a5c"/>'
    for x,s,w,rf in ((40,1.05,'#ead9bd','#a8532f'),(290,.9,'#dcc3a0','#8b4527'),(1010,.85,'#efe3cd','#a8532f'),(1250,.95,'#d8b98f','#7d3f25')): o+=house(x,752,s,w,rf)
    for i in range(34):
        x=500+i*108+r.randint(-30,30)
        if x<4000: o+=tree(x,755,r.uniform(.5,1.15),r.choice(['#4e6f3c','#5f7a4a','#8a6fb0','#6f8d52']))
    # airport
    o+='<g transform="translate(4180 752)"><path d="M0 0V-120Q210 -210 560 -150T900 -110V0Z" fill="#e9eef0"/><path d="M20 -18V-104Q220 -176 560 -126T880 -92V-18Z" fill="#48606b"/>'+''.join(f'<path d="M{x} -18V-160" stroke="#e9eef0" stroke-width="7"/>' for x in range(90,880,80))+'<path d="M640 0V-330H690V0Z" fill="#dfe5e7"/><path d="M606 -330H724L742 -400H588Z" fill="#39424a"/><path d="M582 -400H748V-414H582Z" fill="#dfe5e7"/><path d="M662 -414H668V-470H662Z" fill="#c8232c"/></g>'
    o+='<g transform="translate(4090 470)"><path d="M26 130V290M284 130V290" stroke="#8c8f8c" stroke-width="12"/><rect width="310" height="150" rx="14" fill="#0b6b3a" stroke="#fff" stroke-width="6"/><text x="24" y="62" font-family="Barlow Condensed" font-weight="600" font-size="46" fill="#fff">OR Tambo</text><rect x="24" y="86" width="84" height="44" rx="7" fill="#fff"/><text x="66" y="119" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="34" fill="#0b6b3a">R21</text><path transform="translate(250 108) rotate(45) scale(1.5)" d="M0 -22 4 -8 24 4V9L4 4 3 16 9 21V24L0 22-9 24V21L-3 16-4 4-24 9V4L-4 -8Z" fill="#fff"/></g>'
    o+=f'<path d="M0 766H{W}V900H0Z" fill="#33342f"/><path d="M0 766H{W}V772H0Z" fill="#fffdf7"/><path d="M0 876H{W}" stroke="#f7a61c" stroke-width="7" stroke-dasharray="70 50"/>'
    return f'<svg viewBox="0 0 {W} 900" preserveAspectRatio="xMinYMax slice">{o}</svg>'

Q=[("How do I book a Moover shuttle?","Send us a message on WhatsApp or Facebook Messenger, or use the trip planner on this page. We confirm with an invoice, and once payment is received your booking is secured."),
("What hours do you run?","Monday to Saturday, from 05:00 to 20:00. Trips outside those hours are possible at an additional cost. On Sundays we only do airport trips."),
("Which airport do you go to?","OR Tambo International Airport."),
("How many people can you take?","The bus is certified for 13 seated passengers. We can arrange larger groups on special request, with two weeks' notice."),
("Can you fit a child seat?","Yes, on request. We have one chair, for children aged 3 and older, so ask for it when you book."),
("Is it safe?","Every vehicle has a GPS tracker, airbags and safety belts, and is on a service plan. All passengers must wear a belt for the whole trip."),
("Do you offer group discounts or corporate packages?","Yes. Tell us about your trips and we'll work out a rate or a package.")]
FAQ=''.join(f'<details{" open" if i==0 else ""}><summary>{html.escape(q,quote=False)}</summary><p>{html.escape(a,quote=False)}</p></details>' for i,(q,a) in enumerate(Q)).replace("'","’")
day=lambda *d:list(d)
LD=json.dumps({"@context":"https://schema.org","@graph":[{"@type":["LocalBusiness","TaxiService"],"@id":"https://moover.co.za/#business","name":"Moover Shuttle Services","legalName":"Moover Logistics Services (Pty) Ltd","url":"https://moover.co.za/","telephone":"+27829034403","email":"bookings@moover.co.za","foundingDate":"2016-01","image":"https://moover.co.za/assets/img/og.jpg","address":{"@type":"PostalAddress","addressLocality":"Midstream, Centurion","addressRegion":"Gauteng","addressCountry":"ZA"},"areaServed":["Midstream","Centurion","OR Tambo International Airport"],"openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],"opens":"05:00","closes":"20:00"}],"makesOffer":[{"@type":"Offer","itemOffered":{"@type":"Service","name":n}} for n in ("OR Tambo airport transfers from Midstream","Party transport","Live show transport","Hunting trip transport")]},{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in Q]}]},ensure_ascii=False)
SPRITE='''<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="i-wa" viewBox="0 0 24 24"><path fill="currentColor" d="'''+(R.parent/'boho_site/index.html').read_text(encoding='utf-8').split('id="i-wa"')[1].split(' d="')[1].split('"')[0]+'''"/></symbol>
<symbol id="i-tel" viewBox="0 0 24 24"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></symbol>
<symbol id="i-plane" viewBox="0 0 64 64"><path fill="currentColor" d="M32 4c3 0 5 5 5 12v8l22 14v6L37 37l-1 13 8 6v4l-12-3-12 3v-4l8-6-1-13L5 44v-6l22-14v-8C27 9 29 4 32 4Z"/></symbol>
<symbol id="i-kids" viewBox="0 0 64 64"><g fill="currentColor"><path d="M20 4c8 0 13 6 13 13 0 6-5 12-11 14l2 4h-8l2-4C12 29 7 23 7 17 7 10 12 4 20 4Z"/><path d="M44 14c7 0 12 5 12 12 0 5-4 10-10 12l2 4h-8l2-4c-6-2-10-7-10-12 0-7 5-12 12-12Z" opacity=".75"/></g><path d="M20 35c0 10 8 12 10 25M44 42c0 8-10 8-13 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></symbol>
<symbol id="i-mask" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M4 8c10 5 20 5 30 0v20c0 11-7 18-15 20C11 46 4 39 4 28Zm7 10v4h7v-4Zm10 0v4h7v-4ZM10 29c2 7 16 7 18 0Z"/><path fill="currentColor" fill-rule="evenodd" d="M38 18c8 2 15 1 22-2v18c0 12-7 20-15 22-5-1-9-4-12-9 4-4 6-10 6-17Zm4 11v4h6v-4Zm9 0v4h6v-4Zm-8 18c2-6 12-6 14 0Z" opacity=".75"/></symbol>
<symbol id="i-group" viewBox="0 0 64 64"><path fill="currentColor" d="M2 54 22 16l10 18 7-12 23 32Z"/><circle cx="49" cy="13" r="7" fill="currentColor" opacity=".75"/></symbol></svg>'''
t=(R/'index.template.html').read_text(encoding='utf-8')
m={'BASE':BASE,'WA':WA,'V':str(int(time.time())),'LD':LD,'SPRITE':SPRITE,'LH':str(A['img']['logo-ink'][0][1]),'HILLS':hills(),'WORLD':world(),'VAN1':van(1),'VAN2':van(2),'VAN3':van(3),'FAQ':FAQ,**{f'B{i}':b for i,b in enumerate(B)}}
for k,v in m.items(): t=t.replace('{{'+k+'}}',v)
assert '{{' not in t, t[t.index('{{'):][:60]
(R/'index.html').write_text(t,encoding='utf-8'); print('built',len(t))
