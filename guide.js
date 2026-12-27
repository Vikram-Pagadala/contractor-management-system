
(function(){
 'use strict';
 const steps=[["Start with project operations", "Use the dashboard to review open, overdue and completed orders, upcoming deadlines and contractor availability at the selected reference date.", "overview", "Operations dashboard"], ["Explore contractor capacity", "Review the registry for trades, allocated slots and available capacity. Capacity is modeled as open-order slots, not individual worker hours.", "directory", "Contractor directory"], ["Create and assign work", "Create a sample work order by choosing a contractor, task type and valid dates. Use the assignments form to move an open order to a contractor with capacity.", "create", "Work orders"], ["Update milestones and status", "Open a work order in the register. Tick completion milestones, or reopen a step when appropriate. Status and capacity update automatically; use the status filter to find relevant orders.", "tracker", "Milestone tracker"], ["Manage deadlines and maintenance", "Review due-soon or overdue orders. Configure 30-, 90- or 180-day follow-ups for a completed order and manually generate a maintenance order when it becomes due.", "recurring", "Recurring maintenance"], ["Review activity and export reports", "Inspect the local activity history and download the sample work order CSV. Reset the sample workspace when ready to explore again.", "reports", "Operational reports"]];
 const brand="SiteOps";
 const intro="Explore contractor operations using sample organizations and work orders. Changes stay in this browser; no legal contract drafting, payments or production system connection.";
 const key='workspace-guide-seen-v1:'+brand;
 const dialog=document.getElementById('workspace-guide'),trigger=document.getElementById('workspace-guide-open');
 const title=document.getElementById('workspace-guide-title'),description=document.getElementById('workspace-guide-description');
 const progress=document.getElementById('workspace-guide-progress'),back=document.getElementById('workspace-guide-back');
 const next=document.getElementById('workspace-guide-next'),explore=document.getElementById('workspace-guide-explore');
 let index=0,opener=null;
 function remember(){try{window.localStorage.setItem(key,'1');}catch(_){}}
 function seen(){try{return window.localStorage.getItem(key)==='1';}catch(_){return false;}}
 function render(){
   if(index===0){
     title.textContent='Welcome to '+brand;
     description.textContent=intro;
     progress.textContent='Quick tour · '+steps.length+' steps';
     explore.hidden=true;back.hidden=true;next.textContent='Start tour';
   }else{
     const step=steps[index-1];title.textContent=step[0];description.textContent=step[1];
     progress.textContent='Step '+index+' of '+steps.length;
     explore.hidden=false;explore.textContent='Explore '+step[3];back.hidden=false;next.textContent=index===steps.length?'Finish':'Next';
   }
 }
 function open(){if(dialog.open||typeof dialog.showModal!=='function')return;opener=document.activeElement;index=0;render();dialog.showModal();next.focus();}
 function close(){if(dialog.open)dialog.close();}
 trigger.addEventListener('click',open);
 document.getElementById('workspace-guide-close').addEventListener('click',close);
 document.getElementById('workspace-guide-skip').addEventListener('click',close);
 back.addEventListener('click',()=>{index=Math.max(0,index-1);render();next.focus();});
 next.addEventListener('click',()=>{if(index===steps.length){close();return;}index++;render();next.focus();});
 explore.addEventListener('click',()=>{
   if(index<1)return;const id=steps[index-1][2];close();
   window.location.hash=id;
   window.setTimeout(()=>{const target=document.getElementById(id)||document.getElementById('main');
     if(!target)return;if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
     target.focus({preventScroll:false});
   },60);
 });
 dialog.addEventListener('close',()=>{remember();const focus=opener&&opener!==document.body&&opener.isConnected?opener:trigger;focus?.focus();});
 if(!seen()&&!document.body?.classList?.contains('workspace-locked'))open();
 document.addEventListener?.('workspace:opened',()=>{if(!seen())open();});
})();
