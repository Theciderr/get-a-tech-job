/* Fieldwork / Engineering Atlas.
 * Original vector linework; no font icons, SVG IDs, images, or network assets.
 * String fragments contain fixed geometry only; all public arguments are normalized.
 */
(() => {
  "use strict";
  const ink = "var(--fv-ink,#332138)";
  const accent = "var(--fv-accent,#c9ed57)";
  const paper = "var(--fv-paper,#f5ede1)";
  const grid = "var(--fv-grid,#c6b8bc)";
  const darkStyle = "display:inline-block;flex:none;vertical-align:middle;color:"+ink;
  const node = (x,y,r=1.65) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+accent+'"/>';
  const pictograms = Object.freeze({
    "backend":
      '<path d="M5 7h12v9H5zM7.5 10h7M8 13h3M17 11.5h4a3 3 0 0 1 3 3V20"/>'+
      '<ellipse cx="28" cy="23" rx="7" ry="3"/><path d="M21 23v9c0 1.7 3.1 3 7 3s7-1.3 7-3v-9m-14 4.5c0 1.7 3.1 3 7 3s7-1.3 7-3"/>'+
      '<path d="M9 17v10h9m-3-3 3 3-3 3"/>'+node(24,20)+node(9,27),
    "fde":
      '<path d="M4 12H9V7h8l3 4v5l-3 4H9v-5H4m5 17H4v-4h5m11-1-3-3H9v12h8l3-4v-5M20 13h5m-5 17h5"/>'+
      '<path d="M26 6h10v9h-10zM26 26h10v9H26zM31 15v11m-2-15h4m-4 19h4"/>'+
      node(31,20.5,2)+node(11.5,13)+node(11.5,30),
    "ai":
      '<path d="m5 12 10-6 11 6-11 6zm0 5 10 6 11-6M5 22l10 6 11-6M5 27l10 6 11-6"/>'+
      '<path d="M16 12h15v6m-3-3 3 3 3-3m-8 9h10v10H26zM29 29h4m-2-2v4"/>'+
      '<path d="M9 11.8 15 8l6 3.8-6 3.8z" fill="'+accent+'"/>'+node(31,12),
    "data":
      '<path d="M5 7h9v7H5zM5 17h9v7H5zM5 27h9v7H5zM14 10.5h4l5 10m-9 0h9m-9 10.5h4l5-10.5m0 0h5"/>'+
      '<path d="M28 12h8v17h-8zM30.5 16h3m-3 4.5h3m-3 4.5h3"/>'+
      node(23,20.5,2.65)+node(9.5,20.5,1.25),
    "platform":
      '<path d="M4 8h32v25H4zm0 19h32M8 20h4l3-6 4 10 4-8 3 4h6"/>'+
      '<path d="M10 37h20m-15-4v4m10-4v4M8 11h2m3 0h2m3 0h2"/>'+
      '<path d="M30 9.5h4v4h-4z" fill="'+accent+'"/>'+node(26,20,1.7),
    "security":
      '<path d="M7 6h26v28H7zM12 6v28m16-28v28" stroke-dasharray="2 3"/>'+
      '<path d="M4 12h6m-6 16h6m20-16h6m-6 16h6m-16-17a5 5 0 0 0-2 9.6L17 27h6l-1-6.4A5 5 0 0 0 20 11z" fill="'+paper+'"/>'+
      '<path d="m15 31 3 3 6-6"/>'+node(20,15.5,1.8)+node(6,12,1.3),
    "embedded":
      '<path d="M9 11h22v18H9zM14 15h12v10H14zm-2-4V7m5 4V7m6 4V7m5 4V7m-16 22v4m5-4v4m6-4v4m5-4v4M9 15H5m4 5H5m4 5H5m26-10h4m-4 5h4m-4 5h4"/>'+
      '<path d="M16 21h2l2-3 2 3h2"/>'+node(20,17.5,1.4)+node(35,20,1.35),
    "fallback":
      '<path d="M5 5h30v30H5zm8 8h14v14H13zm0 0-8-8m22 8 8-8m-22 22-8 8m22-8 8 8"/>'+node(20,20,2)
  });
  const has = (id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(pictograms,id);
  const glyph = (id) => pictograms[has(id) ? id : "fallback"];
  const dim = (size, base) => typeof size === "number" && Number.isFinite(size)
    ? Math.round(Math.min(128,Math.max(12,size))) : base;
  const opening = (w,h,view,css,aria) =>
    '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+view+'" style="'+css+'" '+aria+'>';
  const decorative = 'aria-hidden="true" focusable="false"';
  const lineGroup = (fragment) => '<g stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+fragment+'</g>';
  function icon(id,size) {
    const s=dim(size,32);
    return opening(s,s,"0 0 40 40",darkStyle,decorative)+lineGroup(glyph(id))+'</svg>';
  }
  function badge(id,size) {
    const s=dim(size,48);
    const frame = '<path d="M1.5 1.5h36l9 9v36h-45z" fill="'+paper+'" stroke="currentColor"/>'+
      '<path d="M37.5 1.5v9h9M4 40v4h4M40 44h4v-4M4 8V4h4" fill="none" stroke="currentColor" stroke-width=".8"/>'+
      '<path d="M11 5v38M18 5v38M25 5v38M32 5v38M39 11v32M5 11h34M5 18h38M5 25h38M5 32h38M5 39h38" stroke="'+grid+'" stroke-width=".7" opacity=".42"/>';
    return opening(s,s,"0 0 48 48",darkStyle,decorative)+frame+'<g transform="translate(6 6) scale(.9)">'+lineGroup(glyph(id))+'</g></svg>';
  }

  function plate(options) {
    const exposed = Boolean(options && options.decorative === false);
    const shell = "display:block;width:100%;height:auto;max-height:190px;color:"+ink;
    const aria = exposed ? 'role="img" focusable="false"' : decorative;
    const naming=exposed ? '<title>From input to verified evidence</title><desc>A sample request passes through a check and yields a recorded artifact. A dashed return line shows how an unsuccessful check sends the work back for revision.</desc>' : '';
    const body = [
      '<path d="M1 1h603l15 15v151l-14 14H1z" fill="'+paper+'" stroke="currentColor"/>',
      '<path d="M19 54h582m-582 24h582m-582 24h582m-582 24h582m-582 24h582m-552-105v111m56-111v111m56-111v111m56-111v111m56-111v111m56-111v111m56-111v111m56-111v111m56-111v111m56-111v111" fill="none" stroke="'+grid+'" stroke-width=".7" opacity=".63"/>',
      '<path d="M18 29h584M18 17v10m6-10v6m6-6v10m6-10v6m6-6v10m6-10v6m6-6v10m6-10v6m6-6v10m6-10v6m6-6v10m516 141h10m-10-6h6m-6-6h10m-10-6h6m-6-6h10" fill="none" stroke="'+grid+'" stroke-width="1"/>',
      '<g stroke="currentColor" fill="none" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">',
      '<path d="M92 98h111l12-12h31m125 0h35l12 12h101" stroke="'+ink+'"/>',
      '<path d="m209 90 6-4 7 1m190 8 6 3 7-1"/>',
      '<path d="M98 66h56l17 17v37H98zm56 0v17h17M107 84h29m-29 8h22m-22 8h36M107 113h29"/>',
      '<path d="M251 60h118v62H251z" fill="'+paper+'"/><path d="M251 73h118m-97 28 14-14 11 9 11-14 18 19 12-11h11"/>',
      '<path d="M279 57v6m17-6v6m17-6v6m17-6v6m17-6v6m-68 57v6m17-6v6m17-6v6m17-6v6m17-6v6"/>',
      '<path d="M452 64h55l14 14v44h-69zM507 64v14h14m-62 36h33" fill="'+paper+'"/>',
      '<path d="m469 94 8 8 16-16" stroke-width="3"/>',
      '<path d="M492 124v21H139v-20" stroke-dasharray="4 4"/><path d="m135 133 4-7 4 7"/>',
      '<path d="M18 161h15v4H18zm20 2h14m531-2h14v4h-14z" stroke="'+grid+'"/>',
      node(181,98,3)+node(239,86,3)+node(379,86,3)+node(435,98,3),
      '<path d="M259 66h4m5 0h4m5 0h4M498 86h13v14h-13z" fill="'+accent+'"/>',
      '</g>',
      '<g fill="currentColor" font-family="ui-monospace,Consolas,monospace" font-weight="600" letter-spacing="1.55">',
      '<text x="95" y="21" font-size="11">FIELD PLATE / WORKFLOW</text>',
      '<text x="587" y="21" font-size="10" text-anchor="end">ATLAS / 01</text>',
      '<text x="136" y="55" text-anchor="middle" font-size="11">01 INPUT</text>',
      '<text x="310" y="50" text-anchor="middle" font-size="11">02 CHECK</text>',
      '<text x="487" y="55" text-anchor="middle" font-size="11">03 EVIDENCE</text>',
      '<text x="310" y="166" text-anchor="middle" font-size="10">REVISE AND RETEST</text>',
      '</g>'
    ].join("");
    return opening(620,182,"0 0 620 182",shell,aria)+naming+body+'</svg>';
  }
  window.FieldVisuals=Object.freeze({icon,badge,plate});
})();
