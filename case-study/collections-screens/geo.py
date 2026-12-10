import json,math
K=0.72
notes={3:("Each bucket gets its own strategy, from a nudge to escalation.",(560,800),(640,736),(735,364)),
4:("Intent sits next to every account, so the next call is the right one.",(1250,775),(1180,708),(1100,430)),
5:("Four channels, one borrower record.",(1010,770),(960,722),(915,550)),
6:("Overview → bucket → account in two clicks.",(760,820),(900,776),(1163,600)),
7:("Context first, then the call.",(880,560),(900,522),(985,200)),
8:("Review dues and pay from the message itself.",(1080,805),(1150,748),(1240,452)),
9:("Every AI call ends with intent logged on the account.",(960,745),(1060,690),(1252,482))}
P=lambda p:(p[0]*K,p[1]*K-4)
out={}
for n,(txt,nc,t,h) in notes.items():
  T,H,C=P(t),P(h),P(nc)
  dx,dy=H[0]-T[0],H[1]-T[1];L=math.hypot(dx,dy)
  # bow perpendicular
  px,py=-dy/L,dx/L;bow=0.22*L
  M=((T[0]+H[0])/2+px*bow,(T[1]+H[1])/2+py*bow)
  tx,ty=H[0]-M[0],H[1]-M[1];tl=math.hypot(tx,ty);tx/=tl;ty/=tl
  w=[]
  for s in (1,-1):
    a=math.radians(28)*s;c,sn=math.cos(a),math.sin(a)
    w.append((H[0]-12*(tx*c-ty*sn),H[1]-12*(tx*sn+ty*c)))
  xs=[T[0],H[0],M[0]*0.5+(T[0]+H[0])/4]+[q[0] for q in w];ys=[T[1],H[1],M[1]*0.5+(T[1]+H[1])/4]+[q[1] for q in w]
  x0,y0=min(xs)-8,min(ys)-8;x1,y1=max(xs)+8,max(ys)+8;W,Hh=x1-x0,y1-y0
  f=lambda q:f"{q[0]-x0:.1f} {q[1]-y0:.1f}"
  svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {Hh:.1f}"><path d="M{f(T)} Q {f(M)} {f(H)}" fill="none" stroke="#E5352B" stroke-width="3.5" stroke-linecap="round"/><path d="M{f(w[0])} L {f(H)} L {f(w[1])}" fill="none" stroke="#E5352B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  out[n]=dict(text=txt,note=[C[0]/1152*100,C[1]/640*100],arrow=[(x0+W/2)/1152*100,(y0+Hh/2)/640*100],w=round(W),h=round(Hh),svg=svg,box=[x0,y0])
json.dump(out,open('geo.json','w'),indent=1)
# preview
html='<html><body style="margin:0;background:#3A4C9E">'
for n,g in out.items():
  html+=f'''<div style="position:relative;width:1152px;height:640px;margin:40px;overflow:hidden;border-radius:12px 12px 0 0;background:url(collections-screen-{n:02d}.png) center/cover">
<div style="position:absolute;left:{g["note"][0]}%;top:{g["note"][1]}%;transform:translate(-50%,-50%) rotate(-2deg);width:280px;background:#fff;border-radius:12px;padding:10px 16px 12px;border:1px solid rgba(31,40,83,.1);box-shadow:0 8px 20px -6px rgba(31,40,83,.25);font:italic 500 22px/1.1 Georgia;color:#1F2853">{g["text"]}</div>
<div style="position:absolute;left:{g["arrow"][0]}%;top:{g["arrow"][1]}%;transform:translate(-50%,-50%);width:{g["w"]}px;height:{g["h"]}px">{g["svg"].replace('<svg ','<svg width="100%" height="100%" ')}</div></div>'''
open('preview.html','w').write(html+'</body></html>')
