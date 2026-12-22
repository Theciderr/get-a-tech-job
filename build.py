"""Build Fieldwork, with a standalone offline HTML and private, single-module Sites Worker.
Uses standard Python and Node libraries; no installation of third-party dependencies. Keep file order; every classroom script is dependency-free.
"""
from pathlib import Path
import json, shutil, runpy, subprocess
ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
OFF = ROOT / "offline"
OFF.mkdir(exist_ok=True)
runpy.run_path(str(ROOT/'make-program-kit.py'),run_name='__main__')
(OUT/"server").mkdir(parents=True,exist_ok=True)
(OUT/".openai").mkdir(parents=True,exist_ok=True)
scripts=("data.js","learning.js","validation.js","sync.js","atlas.js","course.js","labs.js","operations.js","visuals.js","navigation.js","interactions.js","challenges.js","rehearsal.js","planner.js","pilot.js","sessions.js","quickfind.js","rhythm.js","practice-bank.js","counterfactual.js","practice.js","today.js","home-state.js","home-return.js","welcome.js","starter-context.js","career-data.js","application-brief.js","zero-data.js","fundamentals.js","bridge.js","zero.js","career.js","curriculum-guides.js","curriculum-projects.js","curriculum-sources.js","curriculum-practice.js","curriculum-notes.js","curriculum-traces.js","curriculum-workshops.js","program-backend-fde.js","program-ai-data.js","program-platform-security.js","program-embedded.js","program-apprenticeship.js","study-backend-fde.js","study-ai-data.js","study-platform-security.js","study-embedded.js","foundation-web.js","foundation-ai-data.js","foundation-platform-security.js","foundation-embedded.js","fluency-web.js","fluency-ai-data.js","fluency-platform-security.js","fluency-embedded.js","program-career.js","program-core.js","program-plan.js","program-kit-data.js","program-kit.js","program-ui.js","program-planner-ui.js","curriculum-ui.js","path-tools.js","task-hubs.js","app.js")
html=(ROOT/"index.html").read_text(encoding="utf-8")
for name in ("styles.css","design-system.css","editorial.css","interactions.css","navigation.css","startup.css","planner.css","pilot.css","sessions.css","quickfind.css","practice.css","counterfactual.css","today.css","home-return.css","welcome.css","starter-context.css","career.css","zero.css","studio.css","curriculum-ui.css","curriculum-notes.css","application-brief.css","path-tools.css","task-hubs.css","program-ui.css","program-planner-ui.css"):
    tag='<link rel="stylesheet" href="'+name+'">'
    assert tag in html, "Missing style: "+name
    html=html.replace(tag,"<style>\n"+(ROOT/name).read_text(encoding="utf-8")+"\n</style>")
for s in scripts:
    tag='<script defer src="'+s+'"></script>'
    if tag not in html: raise ValueError('Script missing from index.html: '+s)
    html=html.replace(tag,'')
source='\n;\n'.join((ROOT/s).read_text(encoding='utf-8').replace('</script','<\\/script') for s in scripts)
def make_html(hosted):
    flag="window.FIELDWORK_HOSTED="+("true" if hosted else "false")+";\n"
    return html.replace("</body>","<script>\n"+flag+source+"\n</script>\n</body>")
(OFF/"index.html").write_text(make_html(False),encoding="utf-8")
w=(ROOT/"worker.mjs").read_text(encoding="utf-8")
assert w.count('/*__FIELDWORK_HTML__*/null')==1
w=(ROOT/"validation.js").read_text(encoding="utf-8")+'\n'+w.replace('/*__FIELDWORK_HTML__*/null',json.dumps(make_html(True),ensure_ascii=True))
(OUT/"server"/"index.js").write_text(w,encoding="utf-8")
src=ROOT/'.openai'/'hosting.json'
if src.exists(): shutil.copy2(src,OUT/'.openai'/'hosting.json')
for f in (ROOT/'drizzle').glob('*.sql'):
    (OUT/'drizzle').mkdir(exist_ok=True)
    shutil.copy2(f,OUT/'drizzle'/f.name)
if (ROOT/'make-review.py').is_file(): runpy.run_path(str(ROOT/'make-review.py'),run_name='__main__')
if (ROOT/'make-benchmark.py').is_file(): runpy.run_path(str(ROOT/'make-benchmark.py'),run_name='__main__')
if all((ROOT/s).is_file() for s in ('fluency-web.js','fluency-ai-data.js','fluency-platform-security.js','fluency-embedded.js','make-program-audit.mjs')):subprocess.run(['node',str(ROOT/'make-program-audit.mjs')],cwd=ROOT,check=True)
if (ROOT/'editorial'/'catalog-v10.0.json').is_file(): subprocess.run(['node',str(ROOT/'make-curriculum-audit.mjs')],cwd=ROOT,check=True)
pin=ROOT/'editorial'/'program-v11.0.json'
if pin.is_file() and json.loads(pin.read_text()).get('pinState')=='frozen': subprocess.run(['node',str(ROOT/'program-catalog.mjs')],cwd=ROOT,check=True)
print('Built offline/index.html and dist/server/index.js.')

