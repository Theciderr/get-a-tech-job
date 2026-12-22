"""Create portable user assets from final built artifacts without access to any learner's private data."""
import json,shutil,sys,zipfile
from pathlib import Path
r=Path(__file__).resolve().parent
if len(sys.argv)!=2: raise SystemExit('Usage: python3 package-private-release.py OUTPUT_DIRECTORY_OUTSIDE_SOURCE')
o=Path(sys.argv[1]).resolve()
if o==r or r in o.parents:raise SystemExit('Choose output outside source.')
o.mkdir(exist_ok=True,parents=True)
for name,src in {'Fieldwork-Engineering-Program-v11.html':'offline/index.html','Fieldwork-Designer-Review-v11.html':'offline/designer-review.html','Fieldwork-Program-Coverage-v11.html':'offline/program-audit.html','Fieldwork-Learner-Labs-v11.zip':'offline/fieldwork-learner-labs.zip'}.items():shutil.copyfile(r/src,o/name)
skip={'.git','.dev-data','node_modules','__pycache__','.pytest_cache','.DS_Store'}
target=o/'Fieldwork-Engineering-Program-v11-Source.zip'
with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for f in sorted(r.rglob('*')):
  if not f.is_file() or f.is_symlink() or any(n in skip for n in f.relative_to(r).parts) or f.suffix in {'.pyc','.o','.out','.exe','.db','.sqlite','.tmp'}:continue
  rel=f.relative_to(r).as_posix();raw=f.read_bytes()
  if rel in {'.openai/hosting.json','dist/.openai/hosting.json'}:
   cfg=json.loads(raw);cfg['project_id']='YOUR_PRIVATE_SITE_ID';raw=(json.dumps(cfg,indent=2)+'\n').encode()
  info=zipfile.ZipInfo('fieldwork-v11/'+rel,(2026,12,22,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o644<<16
  z.writestr(info,raw,compresslevel=9)
with zipfile.ZipFile(target) as z:
 if z.testzip():raise ValueError('Invalid archive')
 for k in z.namelist():
  if k.startswith('/') or '..' in Path(k).parts:raise ValueError(k)
print('Portable release prepared; no deployment performed.')
