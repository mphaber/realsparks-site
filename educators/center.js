/* Progressive enhancement only. Covers and PDFs are ordinary links.
   The question screen is for talking about; the book does the guessing. */
(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const $$ = selector => [...document.querySelectorAll(selector)];
 const menu = $('menukey'), nav = $('primary');
 // Aggregate download counting on this adult page only: file name, nothing about the reader.
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[download]'); if(!a || typeof gtag!=='function') return;
   gtag('event','file_download',{file_name:a.getAttribute('href').split('/').pop(),link_url:a.href});
 });
 const narrow = matchMedia('(max-width:980px)');
 function toggleMenu(show){
   nav.hidden = narrow.matches && !show;
   menu.setAttribute('aria-expanded',String(narrow.matches && show));
   menu.querySelector('span').textContent = show ? '−' : '+';
 }
 menu.hidden = false;
 toggleMenu(false);
 narrow.addEventListener('change',()=>toggleMenu(false));
 menu.addEventListener('click',()=>toggleMenu(nav.hidden));
 document.addEventListener('keydown',e=>{
   if (e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus();}
 });
 const plans = $$('.plan');
 function showPlan(id, jump){
   if(!plans.some(el=>el.id===id)) return;
   plans.forEach(p=>{p.hidden=p.id!==id});
   $$('.groups a').forEach(a=>{
     if(a.hash==='#'+id) a.setAttribute('aria-current','true');
     else a.removeAttribute('aria-current');
   });
   if(jump) {
     $('plans').scrollIntoView({block:'start'});
     const choice=document.querySelector('.groups [aria-current]');
     choice.focus({preventScroll:true});
   }
 }
 function followHash(){showPlan(location.hash.slice(1),true)}
 showPlan('teachers',false);
 window.addEventListener('hashchange',followHash);
 if(location.hash) window.addEventListener('load',followHash);
 document.addEventListener('click',e=>{
   const link=e.target.closest('a[href^="#"]');
   if(!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
   if(nav.contains(link)) toggleMenu(false);
   const id=link.hash.slice(1);
   if(!plans.some(p=>p.id===id))return;
   e.preventDefault();
   if(location.hash!==link.hash) location.hash=link.hash;
   showPlan(id,true);
 });
 const dlg=$('projector'), expand=$('expand');
 if(typeof dlg.showModal!=='function' || !window.makeDot) return;
 const openers=$$('[data-project]');
 $('dot').closest('.flight').hidden=false;
 ['dot','wing'].forEach(id=>makeDot($(id)));
 openers.forEach(btn=>{
   btn.hidden=false;
   btn.setAttribute('aria-haspopup','dialog');
   btn.addEventListener('click',()=>openQuestion(btn.dataset.project));
 });
 const starters={
   size:'Which way would you line them up?',
   tech:'What would you draw under the glass?',
   life:'Would you count the tail?',
   deep:'Where would you start measuring?',
   go:'Where will the fourth one end?',
   fast:'When one racer reaches the tree, where will the other be?'
 };
 let slug='life';
 function openQuestion(name){
   slug=name;
   const parent=$('book-'+slug);
   $('question').textContent=parent.querySelector('h3').textContent;
   $('prompt').textContent=starters[slug]||'What do you think?';
   $('book-name').textContent=slug[0].toUpperCase()+slug.slice(1);
   $('read').href=parent.querySelector('a').href;
   $('opening').classList.toggle('life',slug==='life');
   $('project-image').src=slug==='life'?document.querySelector('.painting').src:parent.querySelector('img').src;
   $('project-image').alt=slug==='life'?'A cat in a gold collar touches its nose to a giant dinosaur claw.':parent.querySelector('img').alt;
   $('read').textContent='Read '+slug[0].toUpperCase()+slug.slice(1);dlg.showModal();dlg.scrollTop=0;$('question').focus({preventScroll:true});
 }
 $('close-projector').onclick=()=>dlg.close();
 // Dialogs cannot themselves enter fullscreen. Expand the document, keeping
 // the modal on top and keyboard focus inside it.
 let owned=false;
 const updateSize=()=>{
  if (!document.fullscreenElement) owned=false;
  expand.setAttribute('aria-pressed',String(!!document.fullscreenElement));
  const label=document.fullscreenElement?'Exit full screen':'Full screen';
  expand.setAttribute('aria-label',label);expand.querySelector('span').textContent=label;
 };
 if(document.fullscreenEnabled && document.documentElement.requestFullscreen) {
   expand.hidden=false;updateSize();
   document.addEventListener('fullscreenchange',updateSize);
   expand.onclick=async()=>{
    try{
     if(document.fullscreenElement) await document.exitFullscreen();
     else {await document.documentElement.requestFullscreen();owned=true}
    }catch{expand.hidden=true}
   };
 }
 dlg.addEventListener('close',()=>{
   if(owned&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   owned=false;
 });
})();
