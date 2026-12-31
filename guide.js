
(function(){
 'use strict';
 const steps=[
 ['Choose the reference date','Click the highlighted Reference date field to inspect your operations snapshot at another date.','overview','reference date','#as-of'],
 ['Explore contractor capacity','Click the highlighted contractor selector in Create order to see the sample registry options. Available slots determine assignment eligibility.','create','contractor selector','#contractor'],
 ['Create and assign work','Click the Task type selector and complete the start and target dates before pressing Create work order. The guide never submits a record.','create','task type','#task'],
 ['Update milestones and status','Click the highlighted work-order selector to open milestones. Completion changes only when you deliberately tick a milestone.','tracker','work-order selector','#selected'],
 ['Plan recurring maintenance','Click the Interval selector to choose a 30-, 90- or 180-day follow-up for a completed order.','recurring','interval selector','#interval'],
 ['Review activity and export reports','Choose the Report selector. Set inclusive dates and other filters, then click Apply filters before Download CSV or Print / Save as PDF. The guide never downloads automatically.','reports','report selector','#rk-kind']
 ];
 const brand="SiteOps";
 const intro="Explore contractor operations using sample organizations and work orders. Changes stay in this browser; no legal contract drafting, payments or production system connection.";
 const key='workspace-guide-seen-v2:'+brand;
 const dialog=document.getElementById('workspace-guide'),trigger=document.getElementById('workspace-guide-open');
 const title=document.getElementById('workspace-guide-title'),description=document.getElementById('workspace-guide-description');
 const progress=document.getElementById('workspace-guide-progress'),back=document.getElementById('workspace-guide-back');
 const next=document.getElementById('workspace-guide-next'),explore=document.getElementById('workspace-guide-explore');
  // Non-modal coachmark: routes are selected, but the guide never activates a record action.
  function makeSpotlight(doc,win,dialog){
    let token=0,target=null,marker=null,active=false;
    const real=typeof dialog.show==='function'&&typeof doc.querySelectorAll==='function';
    function clear(){token++;target?.classList?.remove('guide-spotlight-target');target=null;marker?.remove();marker=null;dialog.classList?.remove('guide-panel-upper');}
    function visible(n){return n&&n.isConnected&&!n.closest('[hidden]')&&n.getClientRects().length>0;}
    function position(){
      if(!target||!visible(target)||!marker)return;
      const rect=target.getBoundingClientRect(), vh=win.innerHeight,vw=win.innerWidth;
      // Put instructions on the opposite half from target, so users can click it.
      dialog.classList.toggle('guide-panel-upper',rect.top+rect.height/2>vh*.56);
      marker.style.top=Math.max(4,Math.min(vh-35,rect.top-35))+'px';
      marker.style.left=Math.max(6,Math.min(vw-112,rect.left+Math.min(rect.width/2,45)-35))+'px';
      marker.hidden=rect.bottom<0||rect.top>vh||rect.right<0||rect.left>vw;
    }
    function spotlight(route,selector,focus=false){
      clear();if(!real)return;
      const seq=token;
      if(win.location.hash!=='#'+route)win.location.hash='#'+route;
      let attempts=0;
      const seek=()=>{
        if(seq!==token||!dialog.open)return;
        let hit=Array.from(doc.querySelectorAll(selector)).find(visible);
        if(!hit){if(attempts++<14)win.setTimeout(seek,65);return;}
        target=hit;target.classList.add('guide-spotlight-target');
        marker=doc.createElement('span');marker.className='guide-click-marker';marker.setAttribute('aria-hidden','true');marker.textContent='Click here ↓';doc.body.append(marker);
        try{target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})}catch{target.scrollIntoView()}
        position();if(focus)target.focus({preventScroll:true});
      };
      win.setTimeout(seek,50);
    }
    if(real){
      win.addEventListener('resize',position);win.addEventListener('scroll',position,true);
      doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.open&&!doc.querySelector('dialog[open]:not(.guided-tour-panel)'))dialog.close()});
    }
    return {real,spotlight,clear,show(){if(real){dialog.classList.add('guided-tour-panel');dialog.show()}else dialog.showModal();}};
  }

 const spot=makeSpotlight(document,window,dialog);
 let index=0,opener=null;
 function remember(){try{window.localStorage.setItem(key,'1');}catch(_){}}
 function seen(){try{return window.localStorage.getItem(key)==='1';}catch(_){return false;}}
 function render(){
   if(index===0){
     spot.clear();title.textContent='Welcome to '+brand;
     description.textContent=intro;
     progress.textContent='Quick tour · '+steps.length+' steps';
     explore.hidden=true;back.hidden=true;next.textContent='Start tour';
   }else{
     const step=steps[index-1];title.textContent=step[0];description.textContent=step[1];
     progress.textContent='Step '+index+' of '+steps.length;
     explore.hidden=false;explore.textContent=spot.real?'Show me where to click':'Explore '+step[3];back.hidden=false;next.textContent=index===steps.length?'Finish':'Next';if(spot.real)spot.spotlight(step[2],step[4]);
   }
 }
 function open(){if(dialog.open||typeof dialog.showModal!=='function')return;opener=document.activeElement;index=0;spot.show();render();next.focus();}
 function close(){spot.clear();if(dialog.open)dialog.close();}
 trigger.addEventListener('click',open);
 document.getElementById('workspace-guide-close').addEventListener('click',close);
 document.getElementById('workspace-guide-skip').addEventListener('click',close);
 back.addEventListener('click',()=>{index=Math.max(0,index-1);render();next.focus();});
 next.addEventListener('click',()=>{if(index===steps.length){close();return;}index++;render();next.focus();});
 explore.addEventListener('click',()=>{
   if(index<1)return;const step=steps[index-1],id=step[2];if(spot.real){spot.spotlight(id,step[4],true);return;}close();
   window.location.hash=id;
   window.setTimeout(()=>{const target=document.getElementById(id)||document.getElementById('main');
     if(!target)return;if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
     target.focus({preventScroll:false});
   },60);
 });
 dialog.addEventListener('close',()=>{spot.clear();remember();const focus=opener&&opener!==document.body&&opener.isConnected?opener:trigger;focus?.focus();});
 if(!seen()&&!document.body?.classList?.contains('workspace-locked'))open();
 document.addEventListener?.('workspace:opened',()=>{if(!seen())open();});
})();
