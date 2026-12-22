/* Fieldwork foundations: one predictable browser-only run, with no file or shell access. */
(function(root){
"use strict";
const values=["0","2","3","4"];
const mounted=new WeakSet();
function evaluate(value){
 if(!values.includes(value))return null;
 const ready=Number(value)>=3;
 return {input:value,ready,message:ready?"Enough kits.":"Need more kits."};
}
function view(){
 return '<section class="panel" data-field-basics aria-labelledby="field-basics-title">'+
 '<p class="eyebrow">TRY IT / NO INSTALLS</p><h3 id="field-basics-title">Change the input. Run the program.</h3>'+
 '<p>Imagine a shelf needs at least three kits. Before you run it, predict what the program says with 2 kits, then check what changes at exactly 3.</p>'+
 '<ol><li><strong>File:</strong> a named item that stores information. Our pretend file <code>kits.txt</code> stores one number.</li>'+
 '<li><strong>Input:</strong> what the program reads. Choose a number to put in the pretend file.</li>'+
 '<li><strong>Program:</strong> a set of instructions. This one checks whether the number is 3 or more.</li>'+
 '<li><strong>Output:</strong> what the program produces. Run it to see the message.</li></ol>'+
 '<label for="basics-kit-count">Number in kits.txt</label><select id="basics-kit-count" data-basics-value>'+
 '<option value="0">0 kits</option><option value="2" selected>2 kits</option><option value="3">3 kits</option><option value="4">4 kits</option></select>'+
 '<div class="actions"><button class="button primary" type="button" data-basics-run>Run the check</button></div>'+
 '<p class="callout" data-basics-output role="status" aria-live="polite" aria-atomic="true">Output will appear here after you run it.</p>'+
 '<p class="muted">This changes nothing on your device. You are testing a model of a file and a program, not opening a real file or terminal.</p>'+
 '<details><summary>Later: try the file on your own computer</summary>'+
 '<p>A <strong>terminal</strong> is a window where you type commands, like “show me this folder.” <strong>Version control</strong> keeps a history of chosen changes so you can see what changed and recover a saved version. Git is one tool for that. Saving a file and recording its version in Git are separate actions.</p>'+
 '<ol><li>Make an empty practice folder in File Explorer or Finder. In a plain text editor, save a file named <code>kits.txt</code> containing just <code>3</code>. Keep this separate from important files.</li>'+
 '<li>Use the <a rel="noopener noreferrer" target="_blank" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line">MDN command line guide</a> to open a terminal in that folder. Check which folder it opened: use <code>Get-Location</code> in PowerShell or <code>pwd</code> on macOS/Linux.</li>'+
 '<li>Read the file: <code>Get-Content kits.txt</code> in PowerShell or <code>cat kits.txt</code> on macOS/Linux. You should see <code>3</code>. If the file is not found, check the folder and filename before trying again.</li>'+
 '<li>When you are ready to track changes, try <code>git --version</code> to check whether Git is available. If it is, use the <a rel="noopener noreferrer" target="_blank" href="https://git-scm.com/docs/gittutorial">official Git tutorial</a> in a separate disposable folder. You do not need Git now.</li></ol></details></section>';
}
function mount(container){
 if(!container)return;
 const labs=container.matches?.("[data-field-basics]")?[container]:[...(container.querySelectorAll?.("[data-field-basics]")||[])];
 for(const lab of labs){
  if(mounted.has(lab))continue;
  const select=lab.querySelector("[data-basics-value]"), button=lab.querySelector("[data-basics-run]"), output=lab.querySelector("[data-basics-output]");
  if(!select||!button||!output)continue;
  mounted.add(lab);
  const changed=()=>{output.textContent="Input changed. Run the check to get a new result.";};
  select.addEventListener("change",changed);
  button.addEventListener("click",()=>{
   const result=evaluate(select.value);
   if(!result)return;
   output.textContent="Input was "+result.input+". Is it at least 3? "+(result.ready?"Yes. ":"No. ")+result.message;
  });
 }
}
root.FieldBasics=Object.freeze({view,mount,evaluate});
})(typeof window==="object"?window:globalThis);
