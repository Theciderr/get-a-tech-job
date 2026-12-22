"""Build the learner's original-source-only ZIP, never a third-party module or compiled binary."""
import base64, hashlib, io, json, zipfile
from pathlib import Path
root=Path(__file__).resolve().parent
permitted={'.py','.cpp','.cc','.c','.hpp','.h','.csv','.json','.md','.txt','.sql','.js','.mjs','.toml'}
buffer=io.BytesIO();files=[]
with zipfile.ZipFile(buffer,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for p in sorted((root/'learner-labs').rglob('*')):
        if not p.is_file() or p.is_symlink() or p.suffix.lower() not in permitted or any(x.startswith('.') or x=='__pycache__' for x in p.relative_to(root).parts):continue
        name=p.relative_to(root).as_posix();data=p.read_bytes();info=zipfile.ZipInfo(name,(2026,12,22,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o644<<16;z.writestr(info,data,compresslevel=9)
        files.append(name)
blob=buffer.getvalue();target=root/'offline';target.mkdir(exist_ok=True)
(target/'fieldwork-learner-labs.zip').write_bytes(blob)
(root/'program-kit-data.js').write_text('window.FieldLearnerKit='+json.dumps({'sha256':hashlib.sha256(blob).hexdigest(),'size':len(blob),'files':files,'content':base64.b64encode(blob).decode()})+';\n',encoding='utf8')
