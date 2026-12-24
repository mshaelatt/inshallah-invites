"""Writes the 2D invitation engines from tools/engine2d.html. Edit that file, then run: python3 tools/build-2d.py"""
import pathlib
R = pathlib.Path(__file__).resolve().parent.parent
SRC = (R / 'tools/engine2d.html').read_text()
LOOKS = {'g': ('garden', 'garden', '#f6efe4'), 'm': ('moonlit', 'moonlit', '#2b2a4a'), 'v': ('ivory', 'ivory', '#f2ebdd'), 'n': ('minimal', 'minimal', '#f7f5f0'),
         'c': ('calligraphy', 'calligraphy', '#24170d'), 'j': ('jaali', 'jaali', '#e6d7bb'), 'r': ('jasmine', 'jasmine', '#0b1820'),
         'w': ('velvet', 'velvet', '#0f2a22'), 'e': ('ebru', 'ebru', '#15274d'), 'h': ('sheesh', 'sheesh', '#09080c')}
for d, (tpl, look, col) in LOOKS.items():
    (R / d).mkdir(exist_ok=True)
    (R / d / 'index.html').write_text(SRC.replace('__STYLE__', look).replace('__TPL__', tpl).replace('__THEMECOLOR__', col))
    print('wrote', d + '/index.html')

# ---------- x/: the new animated designs (ids x-...) share one engine; each design's scene is its own file, x/looks/<id>.js ----------
# The design comes from the couple's file, the ?p= preview or the address (#x-<name>). A look file exports
# default {name, theme, css, fn, ft, vcol, frame, draw(api)}: css is added once, draw(api) returns the draw(u, t) function.
def sub(s, a, b, n=1):
    assert s.count(a) == n, (a[:60], s.count(a))
    return s.replace(a, b)
X = SRC
X = sub(X, '<meta name="theme-color" content="__THEMECOLOR__">', '<meta name="theme-color" content="#1a1712">')
X = sub(X, '<body class="__STYLE__">', '<body>')
X = sub(X, "const LOOK='__STYLE__',TPL='__TPL__';",
        "let TPL=(location.hash.match(/x-[a-z0-9-]+/)||['x-mihrab'])[0],LOOK=TPL,X=null;\naddEventListener('hashchange',()=>{const h=(location.hash.match(/x-[a-z0-9-]+/)||[])[0];if(h&&h!==LOOK)location.reload()});")
X = sub(X, "if(LOADED.template!==TPL){location.replace(", "if(/^x-/.test(LOADED.template))TPL=LOOK=LOADED.template;if(!/^x-/.test(LOADED.template)){location.replace(")
X = sub(X, "if(G('activeUntil')){",
        "if(/^x-[a-z0-9-]+$/.test(G('template'))&&G('template')!==LOOK)TPL=LOOK=G('template');DEMO.template=TPL;\n"
        "try{X=(await import('./looks/'+LOOK+'.js')).default}catch(_){page('Design not found','Please check the link you were sent.');return}\n"
        "/* a design can bring its own sample wording (another faith, other names) for previews; never in the designer or on a couple's link */\n"
        "if(X.demo&&!SLUG&&!QS.get('p')&&!/builder/.test(location.search+location.hash))CFG=merge(CFG,JSON.parse(JSON.stringify(X.demo)));\n"
        "document.body.classList.add(LOOK);{const st=document.createElement('style');st.textContent=X.css||'';document.head.appendChild(st);const m=document.querySelector('meta[name=theme-color]');if(m&&X.theme)m.content=X.theme}\n"
        "if(G('activeUntil')){")
X = sub(X, "const FRAME={", "const FRAME={[LOOK]:X.frame||undefined,")
X = sub(X, "const VCOL={", "const VCOL={[LOOK]:X.vcol||undefined,")
X = sub(X, "else R.removeProperty('--fn');", "else if(X.fn)R.setProperty('--fn',X.fn);else R.removeProperty('--fn');")
X = sub(X, "else R.removeProperty('--ft');", "else if(X.ft)R.setProperty('--ft',X.ft);else R.removeProperty('--ft');")
X = sub(X, "const DRAW={garden,moonlit,ivory,minimal,calligraphy,jaali,jasmine,velvet,ebru,sheesh}[LOOK];",
        "/* the design's own scene: it gets the canvas and the timeline through this small api */\n"
        "const API={cx,get W(){return W},get H(){return H},get DPR(){return DPR},get CR(){return CR},get CACHE(){return CACHE},layer,seg:SEG,get segs(){return SEGS},clamp,ease,eo,lerp,G,EV,velvetCloth,reduce,still,lite:LITE,cx2:()=>cx,"
        "get mobile(){return matchMedia('(pointer:coarse)').matches}};\nconst DRAW=X.draw(API);")
X = sub(X, "'../site.js'", "'../site.js'", 0) if "'../site.js'" not in X else X
(R / 'x').mkdir(exist_ok=True)
(R / 'x' / 'index.html').write_text(X)
print('wrote x/index.html')
