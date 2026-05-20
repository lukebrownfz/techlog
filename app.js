const $ = id => document.getElementById(id);
const fields = ['reg','date','flight','station','from','to','tlpRef','tpNo','defect','ata','amos','action','addRequired','melRef','melCat','deferredTo','rieNo','name','auth'];
let path = 'plaer';
const paths = {
  plaer: {label:'PIC / PLAER', headline:'OUTSTATION PLAER', hint:'PIC maintenance action or MEL application under PIC capability. Crew complete the relevant TLP/ADD entries as guided.'},
  fzauth: {label:'FZ Auth AMO', headline:'OUTSTATION FZ AUTH', hint:'Sub-contracted AMO engineer with FZ authorisation. Engineer certification fields are required.'},
  car145: {label:'CAR 145 AMO', headline:'OUTSTATION CAR 145', hint:'Contracted CAR 145 AMO with UAE CAR 145 approval on B737 NG/MAX. Engineer certification fields are required.'},
  oneoff: {label:'FZ One-Off', headline:'OUTSTATION FZ ONE-OFF', hint:'One-off authorisation route. Confirm approval and retain supporting evidence before certification.'}
};
function val(id){ return $(id).type === 'checkbox' ? $(id).checked : ($(id).value || '').trim(); }
function upper(s){ return (s||'').toUpperCase(); }
function fmtDate(d){ if(!d) return ''; const [y,m,day]=d.split('-'); return `${day}/${m}/${y}`; }
function lines(text, max=170){ return text.length>max ? text.slice(0,max-1)+'…' : text; }
function update(){
  const add = val('addRequired');
  const defect = upper(val('defect'));
  const action = upper(val('action')) || (add ? `DEFERRED IAW ${upper(val('melRef')) || 'MEL/CDL REF'}; TP ${upper(val('tpNo')) || '[TP NO]'}; REFER ADD PAGE.` : 'ENTER RECTIFICATION / MAINTENANCE ACTION.');
  const date = fmtDate(val('date'));
  $('pathHint').textContent = paths[path].hint;
  $('oDefect').textContent = lines(defect || 'ENTER PILOT REPORTED DEFECT HERE');
  $('oAction').textContent = lines(action);
  $('oAta').textContent = upper(val('ata')) || 'ATA';
  $('oAmos').textContent = upper(val('amos')) || 'AMOS';
  $('oSign').textContent = `${upper(val('name')) || paths[path].label}\n${upper(val('auth')) || 'AUTH / STAFF NO'}\nSIGN & DATE`;
  $('oReg').textContent = upper(val('reg')) || 'A6-';
  $('oDate').textContent = date || 'DD/MM/YYYY';
  $('oFlight').textContent = upper(val('flight')) || 'FLIGHT';
  $('oRoute').textContent = `${upper(val('from')) || 'FROM'} → ${upper(val('to')) || 'TO'}\nSTN: ${upper(val('station')) || '-'}`;
  $('oCrs').textContent = path === 'plaer' ? 'PIC / PLAER PATH: complete applicable commander acceptance / sign-off areas as directed by Maintrol.' : `${paths[path].label}: certifying engineer completes CRS / sign/date / authority areas as applicable.`;
  $('addPage').classList.toggle('hidden', !add);
  $('aAmos').textContent = upper(val('amos')) || `${paths[path].headline}, ${defect || '[DEFECT]'}`;
  $('aDate').textContent = date || 'DD/MM/YYYY';
  $('aTlp').textContent = upper(val('tlpRef')) || '[TLP REF]';
  $('aDefect').textContent = lines(defect || '[DEFECT]', 70);
  $('aDetails').textContent = `TP: ${upper(val('tpNo')) || '[TP NO]'}\n${defect || '[DEFECT DETAILS]'}\n${action}`;
  $('aMelRef').textContent = upper(val('melRef')) || 'MEL REF';
  $('aCat').textContent = val('melCat') ? `CAT ${val('melCat')}` : 'CAT A/B/C/D';
  $('aDeferred').textContent = upper(val('deferredTo')) || '[DEFERRED TO]';
  $('aName').textContent = `${upper(val('name')) || '[NAME]'}\n${upper(val('auth')) || '[AUTH]'}\nSIGN`;
  $('aNote').textContent = `RIE: ${upper(val('rieNo')) || 'N/A'}\nDefect clearing must also be recorded and certified on the current Sector Record Page. TP number required on ADD.`;
  validate(add);
}
function validate(add){
  const missing=[];
  if(!val('defect')) missing.push('Defect text');
  if(!val('ata')) missing.push('ATA');
  if(add && !val('tpNo')) missing.push('TP number required for ADD');
  if(add && !val('melRef')) missing.push('MEL/CDL reference');
  if(path !== 'plaer' && !val('auth')) missing.push('Engineer authority / staff number');
  $('validation').innerHTML = missing.length ? `<strong>Before sending, complete:</strong><ul>${missing.map(m=>`<li>${m}</li>`).join('')}</ul>` : '<strong>Ready:</strong> required guidance fields are complete.';
}
function summary(){
  return `TECH LOG GUIDANCE\n\nPath: ${paths[path].label}\nAircraft: ${upper(val('reg'))}\nFlight: ${upper(val('flight'))}\nStation: ${upper(val('station'))}\nTLP Ref: ${upper(val('tlpRef'))}\nTP No: ${upper(val('tpNo'))}\n\nDefect:\n${upper(val('defect'))}\n\nAction Taken:\n${upper(val('action'))}\n\nATA: ${upper(val('ata'))}\nAMOS: ${upper(val('amos'))}\nMEL/CDL: ${upper(val('melRef'))} Cat ${val('melCat')}\nDeferred To: ${upper(val('deferredTo'))}\n\nName/Auth: ${upper(val('name'))} / ${upper(val('auth'))}`;
}
document.addEventListener('DOMContentLoaded',()=>{
  $('date').valueAsDate = new Date();
  fields.forEach(id=>$(id).addEventListener('input', update));
  $('pathButtons').addEventListener('click', e=>{ if(e.target.matches('button[data-path]')){ path=e.target.dataset.path; document.querySelectorAll('#pathButtons button').forEach(b=>b.classList.toggle('selected', b.dataset.path===path)); update(); }});
  $('pilotViewBtn').addEventListener('click',()=>{ document.body.classList.toggle('pilot-mode'); $('pilotViewBtn').textContent = document.body.classList.contains('pilot-mode') ? 'Exit Pilot View' : 'Pilot View'; });
  $('printBtn').addEventListener('click',()=>window.print());
  $('copySummaryBtn').addEventListener('click',async()=>{ try{ await navigator.clipboard.writeText(summary()); $('copySummaryBtn').textContent='Copied'; setTimeout(()=>$('copySummaryBtn').textContent='Copy Text Summary',1200);}catch{ alert(summary()); }});
  update();
});
