import {regions,services,priceValue,formatPrice} from './config.js';
const syncHeader=()=>document.querySelector('header')?.classList.toggle('is-scrolled',window.scrollY>36);
window.addEventListener('scroll',syncHeader,{passive:true});syncHeader();
let region='ROW';let saved=false;try{const r=localStorage.getItem('ss-region');if(regions[r]){region=r;saved=true}}catch{}
let rates=null;
function update(){document.querySelectorAll('#form-region').forEach(s=>s.value=region);document.querySelectorAll('[data-region-trigger]').forEach(b=>{b.querySelector('[data-region-label]').textContent={US:'US',GB:'UK',PK:'PK',IN:'IN',AE:'UAE',CA:'CA',AU:'AU',EU:'EU',ROW:'Global'}[region];b.querySelector('[data-region-code]').textContent=regions[region][1];b.setAttribute('aria-label',(b.id==='header-region'?'Header':'Footer')+' region and currency: '+regions[region][0]+', '+regions[region][1])});document.querySelectorAll('[data-region-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.regionChoice===region)));document.querySelectorAll('[data-currency]').forEach(x=>x.textContent=regions[region][1]);document.querySelectorAll('[data-region-name]').forEach(x=>x.textContent=regions[region][0]);document.querySelectorAll('[data-price]').forEach(x=>{const value=priceValue(x.dataset.price,x.dataset.tier||'foundation',region,rates);x.textContent=value===null?'Request a quote':'Starting from '+formatPrice(value,region)});estimate();}
function select(r){if(!regions[r])return;region=r;try{localStorage.setItem('ss-region',r)}catch{}update();document.querySelector('#region-suggestion').classList.add('hidden')}
document.querySelectorAll('#form-region').forEach(x=>x.addEventListener('change',()=>select(x.value)));
const regionModal=document.querySelector('#region-dialog');let regionOpener=null;let regionBodyOverflow='';let regionBodyPadding='';let regionRootGutter='';
function positionRegionModal(){if(!regionModal.open||!regionOpener)return;if(innerWidth<=760){regionModal.style.removeProperty('top');regionModal.style.removeProperty('left');return;}const box=regionOpener.getBoundingClientRect();const width=regionModal.offsetWidth,height=regionModal.offsetHeight;regionModal.style.left=Math.max(16,Math.min(innerWidth-width-16,box.right-width))+'px';const below=box.bottom+12;regionModal.style.top=(below+height<=innerHeight-16?below:Math.max(16,box.top-height-12))+'px';}
document.querySelectorAll('[data-region-trigger]').forEach(button=>button.addEventListener('click',()=>{regionOpener=button;document.querySelector('nav').classList.remove('open');document.querySelector('.menu').setAttribute('aria-expanded','false');button.setAttribute('aria-expanded','true');regionBodyOverflow=document.body.style.overflow;regionBodyPadding=document.body.style.paddingRight;regionRootGutter=document.documentElement.style.scrollbarGutter;const scrollbarGap=innerWidth-document.documentElement.clientWidth;const bodyPadding=parseFloat(getComputedStyle(document.body).paddingRight)||0;document.documentElement.style.scrollbarGutter='auto';document.body.style.paddingRight=(bodyPadding+scrollbarGap)+'px';document.body.style.overflow='hidden';regionModal.showModal();positionRegionModal();regionModal.querySelector('[data-region-choice="'+region+'"]').focus({preventScroll:true});}));
function closeRegionPicker(){if(!regionModal.open)return;regionModal.close();document.body.style.overflow=regionBodyOverflow;document.body.style.paddingRight=regionBodyPadding;document.documentElement.style.scrollbarGutter=regionRootGutter;document.querySelectorAll('[data-region-trigger]').forEach(b=>b.setAttribute('aria-expanded','false'));regionOpener?.focus({preventScroll:true});}
regionModal.querySelector('.region-close').addEventListener('click',closeRegionPicker);
regionModal.addEventListener('cancel',e=>{e.preventDefault();closeRegionPicker();});
regionModal.addEventListener('click',e=>{if(e.target===regionModal){const b=regionModal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeRegionPicker();}});
regionModal.querySelectorAll('[data-region-choice]').forEach(button=>button.addEventListener('click',()=>{select(button.dataset.regionChoice);document.querySelector('#region-status').textContent='Region updated to '+regions[region][0]+'. Prices are displayed in '+regions[region][1]+'.';closeRegionPicker();}));
regionModal.querySelector('.region-options').addEventListener('keydown',e=>{const options=Array.from(regionModal.querySelectorAll('[data-region-choice]'));const i=options.indexOf(document.activeElement);if(i<0)return;let target=i;if(e.key==='ArrowRight')target=(i+1)%options.length;else if(e.key==='ArrowLeft')target=(i+options.length-1)%options.length;else if(e.key==='ArrowDown')target=(i+2)%options.length;else if(e.key==='ArrowUp')target=(i+options.length-2)%options.length;else if(e.key==='Home')target=0;else if(e.key==='End')target=options.length-1;else return;e.preventDefault();options[target].focus();});
window.addEventListener('resize',positionRegionModal,{passive:true});
document.querySelector('.menu').addEventListener('click',e=>{const expanded=e.currentTarget.getAttribute('aria-expanded')!=='true';e.currentTarget.setAttribute('aria-expanded',String(expanded));document.querySelector('nav').classList.toggle('open',expanded)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('nav').classList.remove('open');document.querySelector('.menu').setAttribute('aria-expanded','false')}});
document.querySelectorAll('[data-service]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-service]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('[data-package-panel]').forEach(x=>x.classList.toggle('hidden',x.dataset.packagePanel!==b.dataset.service));}));
document.querySelector('#compare-toggle')?.addEventListener('click',e=>{const show=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',String(show));e.currentTarget.textContent=show?'Hide comparison table':'Show comparison table';document.querySelectorAll('[data-comparison]').forEach(x=>x.classList.toggle('hidden',!show))});
function estimate(){const result=document.querySelector('#estimate-result');if(!result)return;const id=document.querySelector('#estimate-service').value;const p=priceValue(id,'foundation',region,rates);const factor=Number(document.querySelector('#estimate-complexity').value)+(document.querySelector('#estimate-extra').checked?.25:0);result.textContent=p===null?'A tailored quote is needed.':formatPrice(Math.ceil(p*factor),region)+(services.find(s=>s.id===id).monthly?' / month':' one-time');}
document.querySelectorAll('[id^="estimate-"]').forEach(x=>x.addEventListener('change',estimate));
let attribution={landing_path:location.pathname,referrer:document.referrer,utm_source:new URLSearchParams(location.search).get('utm_source')||'',utm_medium:new URLSearchParams(location.search).get('utm_medium')||'',utm_campaign:new URLSearchParams(location.search).get('utm_campaign')||''};
try{const existing=sessionStorage.getItem('ss-attribution');if(existing)attribution=JSON.parse(existing);else sessionStorage.setItem('ss-attribution',JSON.stringify(attribution));}catch{}
const form=document.querySelector('#inquiry');let delivery=form?.querySelector('button[type=submit]')?.textContent.includes('Send project inquiry')||false;let started=Date.now();
if(form){const requested=new URLSearchParams(location.search).get('service');if(services.some(s=>s.id===requested))document.querySelector('#form-service').value=requested;
fetch('/api/status').then(r=>r.json()).then(s=>{delivery=s.inquiries;if(delivery){document.querySelector('#form-notice').textContent='Tell us about your project. Your inquiry is securely submitted to SOFT SOLUTIONS.';form.querySelector('button[type=submit]').textContent='Send project inquiry ↗'}}).catch(()=>{});
form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;const data=Object.fromEntries(new FormData(form));const status=document.querySelector('#form-status');if(data.fax)return;if(!delivery){const brief='SOFT SOLUTIONS — PROJECT BRIEF\n\n'+Object.entries(data).filter(([k])=>!['fax','consent'].includes(k)).map(([k,v])=>k.toUpperCase()+': '+v).join('\n\n')+'\n\nDraft only. This brief has not been sent to SOFT SOLUTIONS.';const url=URL.createObjectURL(new Blob([brief],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='soft-solutions-project-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Your brief is ready to download. It has not been sent to the agency.';return;}const button=form.querySelector('button[type=submit]');button.disabled=true;status.textContent='Sending your inquiry…';try{const r=await fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,attribution,elapsed:Date.now()-started})});const result=await r.json();if(!r.ok)throw Error(result.error||'Unable to send. Please try again.');status.textContent='Your inquiry has been accepted. Thank you for sharing your project.';form.reset();update()}catch(err){status.textContent=err.message}finally{button.disabled=false}});}
update();if(!saved)fetch('/api/region').then(r=>r.json()).then(data=>{if(!regions[data.region]||data.region==='ROW')return;const el=document.querySelector('#region-suggestion');el.textContent='It looks like you’re in '+regions[data.region][0]+'. View your regional currency?';const yes=document.createElement('button');yes.textContent='Use '+regions[data.region][1];yes.onclick=()=>select(data.region);const no=document.createElement('button');no.textContent='Keep USD';no.onclick=()=>select('ROW');el.append(document.createElement('br'),yes,no);el.classList.remove('hidden')}).catch(()=>{});



for(const frame of document.querySelectorAll('[data-redesign]')){
  const range=frame.querySelector('input');
  let activePointer=null, pendingValue, frameRequest;
  const updateComparison=()=>{
    const before=Number(range.value);
    frame.style.setProperty('--redesign-split',before+'%');
    range.setAttribute('aria-valuetext',before+'% before, '+(100-before)+'% after');
  };
  const setPosition=event=>{
    const bounds=frame.getBoundingClientRect();
    pendingValue=Math.round(Math.min(1,Math.max(0,(event.clientX-bounds.left)/bounds.width))*100);
    if(frameRequest)return;
    frameRequest=requestAnimationFrame(()=>{
      frameRequest=0;
      range.value=pendingValue;
      updateComparison();
    });
  };
  frame.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0)return;
    activePointer=event.pointerId;
    frame.setPointerCapture(activePointer);
    setPosition(event);
  });
  frame.addEventListener('pointermove',event=>{if(event.pointerId===activePointer)setPosition(event);});
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    frame.addEventListener(name,event=>{if(event.pointerId===activePointer)activePointer=null;});
  }
  range.addEventListener('input',updateComparison);
  updateComparison();
}
