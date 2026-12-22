"""Create a compact, standalone and printable reference register from our dated Markdown research."""
from pathlib import Path
import re, html
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent
lines=(root/"PLATFORM-BENCHMARK.md").read_text().splitlines()
def inline(s):
    x=html.escape(s)
    def anchor(m):
        label,url=m.group(1),m.group(2)
        if urlsplit(html.unescape(url)).scheme!="https":raise ValueError("Only HTTPS benchmark sources")
        return '<a href="'+url+'" target="_blank" rel="noreferrer noopener">'+label+'</a>'
    x=re.sub(r'\[([^\]]+)\]\((https://[^\s)]+)\)',anchor,x)
    x=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',x)
    return re.sub(r'(?<!\*)\*([^*]+)\*(?!\*)',r'<em>\1</em>',x)
section='';body=[];n=0;ordered=False
for line in lines[1:]:
    if not line.strip():continue
    if ordered and not re.match(r'\d+\. ',line):body.append('</ol>');ordered=False
    if line.startswith('## '):
        if section=='register':body.append('</div>')
        title=line[3:];section='register' if 'register' in title else 'sources' if 'references' in title else 'try' if 'minutes' in title else 'next'
        body.append('<h2 id="'+section+'">'+inline(title)+'</h2>')
        if section=='register':body.append('<div class="cards">')
    elif line.startswith('| ['):
        cols=[c.strip() for c in line.strip('|').split('|')];assert len(cols)==4
        n+=1;body.append('<article><span class="num">FIELD NOTE / '+str(n).zfill(2)+'</span><h3>'+inline(cols[0])+'</h3><dl>'+''.join('<dt>'+k+'</dt><dd>'+inline(v)+'</dd>' for k,v in zip(['Observed on the source','V5 context','V6 decision and remaining gap'],cols[1:]))+'</dl></article>')
    elif line.startswith('|'):continue
    elif line.startswith('- '):body.append('<div class="leadref"><p>'+inline(line[2:])+'</p></div>')
    elif re.match(r'\d+\. ',line):
        if not ordered:body.append('<ol>');ordered=True
        body.append('<li>'+inline(re.sub(r'^\d+\. ','',line))+'</li>')
    else:body.append('<p>'+inline(line)+'</p>')
assert n==14
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fieldwork · Platform study and V6 decisions</title><style>
*{box-sizing:border-box}body{margin:0;background:#f8f3e9;color:#302936;font:16px/1.6 system-ui,sans-serif}main,header>div,nav>div{max-width:1080px;margin:auto;padding:0 clamp(18px,5vw,68px)}header{padding:clamp(34px,7vw,76px) 0;background:#302739;color:#faf5e8;border-bottom:5px solid #d9eb85}.flag,.num,dt{font:700 .71rem/1.4 ui-monospace,monospace;letter-spacing:.075em}.flag{color:#deed9d}h1,h2,h3{font-family:Georgia,serif;line-height:1.07;letter-spacing:-.035em}h1{font-size:clamp(2.5rem,7vw,4.8rem);margin:.22em 0;max-width:17ch}header p{max-width:60ch;margin:1rem 0 0;color:#e9dfe7}nav{border-bottom:1px solid #bdafa8}nav>div{display:flex;gap:8px 22px;flex-wrap:wrap}a{color:#553662;text-underline-offset:.2em}a:hover{text-decoration-thickness:2px}nav a{min-height:44px;display:inline-flex;align-items:center;font-weight:670}a:focus-visible{outline:3px solid #71527a;outline-offset:3px}main{padding-block:24px 50px}main>p,.leadref,li{max-width:77ch}h2{font-size:clamp(1.75rem,4vw,2.65rem);margin:1.6em 0 .6em}.leadref{border-left:3px solid #786481;padding-left:1rem}.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}article{padding:clamp(14px,3vw,24px);background:#fffaf2;border:1px solid #ccbdba;border-top:3px solid #826e85;break-inside:avoid}.num,dt{color:#55455c}h3{font-size:1.35rem;margin:.5rem 0 .75rem}h3 a{color:#332b3c}dl{margin:0}dt{margin:.95rem 0 .18rem}dd{margin:0;font-size:.94rem;line-height:1.5}li{margin-bottom:.6rem}@media(max-width:700px){.cards{grid-template-columns:1fr}nav>div{gap:4px 14px}}@media print{body{background:#fff;color:#000}header{background:#fff;color:#000;padding:10px 0;border-bottom:2px solid #444}header p,.flag,dt{color:#222}nav{display:none}main,header>div{padding:8px}.cards{display:block}article{margin:8px 0}h1{font-size:27pt;max-width:100%}h2{font-size:17pt}a{color:#000}}
</style></head><body><header><div><div class="flag">FIELDWORK / PRODUCT FIELD NOTES · 22 DEC 2026</div><h1>Learning platforms, compared.</h1><p>Fourteen first-party references, one gap in V5, and the precise decisions behind V6.</p></div></header><nav aria-label="Report sections"><div><a href="#sources">Named references</a><a href="#register">14-platform register</a><a href="#try">Try V6</a><a href="#next">What to test next</a></div></nav><main>'''+''.join(body)+'</main></body></html>'
out=root/'offline'/'platform-benchmark.html';out.parent.mkdir(exist_ok=True);out.write_text(page);print("Built offline/platform-benchmark.html")
