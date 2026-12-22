from pathlib import Path
import base64
root=Path(__file__).resolve().parent
page=(root/'offline/index.html').read_bytes()
assert b'window.FIELDWORK_HOSTED=false;' in page
board=(root/'review-template.html').read_text(encoding='utf-8').replace('__EMBEDDED_APP__',base64.b64encode(page).decode('ascii'))
(root/'offline/designer-review.html').write_text(board,encoding='utf-8')
print('Built offline/designer-review.html')
