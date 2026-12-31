'use strict';
const $=id=>document.getElementById(id),cms=window.CMS,key='siteops-demo-v1';
let raw=null;try{raw=localStorage.getItem(key);}catch(_){}
let state=cms.restore(raw),selected='';
const find=id=>cms.contractors.find(c=>c.id===id);
function node(tag,text,cls){const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function opts(el,choices){el.replaceChildren(...choices.map(([value,label])=>{const o=node('option',label);o.value=value;return o;}));}
function notice(msg,error=false){$('status').textContent=msg;$('status').className='notice'+(error?' error':'');}
function update(next,msg){state=next;let persisted=true;try{localStorage.setItem(key,JSON.stringify(state));}catch(_){persisted=false;}render();notice(msg+(persisted?'':' Changes persist only in this tab.'));globalThis.PortfolioMotion?.feedback($('status'),persisted?'success':'info');}

function insight(title,detail){
 const panel=node('section',null,'insight-card');
 panel.append(node('h3',title),node('p',detail,'insight-note'));
 return panel;
}
function chartRow(panel,label,val,total,display,fillClass=''){
 const row=node('div',null,'insight-row'),head=node('div',null,'insight-label');
 head.append(node('span',label),node('strong',display));
 const track=node('div',null,'insight-track'),fill=node('span',null,'insight-fill '+fillClass);
 track.setAttribute('aria-hidden','true');fill.style.width=(total?Math.min(100,100*val/total):0)+'%';track.append(fill);row.append(head,track);panel.append(row);
}

function charts(){
 const data=cms.chartData(state),target=$('overview-charts');target.replaceChildren();
 const statuses=insight('Work order status mix','Counts from all saved work-order records.');
 const count=data.statuses.reduce((n,r)=>n+r[1],0);
 data.statuses.forEach(([label,v])=>chartRow(statuses,label,v,count,String(v),label==='Overdue'?'risk':''));
 const capacity=insight('Capacity allocation','Allocated open slots versus contractor capacity.');
 data.capacity.forEach(r=>chartRow(capacity,r.name,r.used,r.total,r.used+' / '+r.total,r.used>=r.total?'risk':''));
 const deadlines=insight('Open deadline horizon','Open orders by target date relative to the reference date.');
 const open=data.deadlines.reduce((n,r)=>n+r[1],0);
 data.deadlines.forEach(([label,v])=>chartRow(deadlines,label,v,open,String(v),label==='Overdue'?'risk':''));
 target.append(statuses,capacity,deadlines);
}
function metrics(){const d=cms.dashboard(state);$('metrics').replaceChildren(...[['Open orders',d.active+d.scheduled+d.overdue,'Across all sites'],['Overdue',d.overdue,'Not completed by target'],['Due in 7 days',d.dueSoon,'Open work orders'],['Completed',d.completed,'All milestones done'],['Available contractors',d.available,'Have open-order capacity']].map(([label,val,detail])=>{const n=node('article',null,'metric');n.append(node('span',label),node('strong',val),node('small',detail));return n;}));charts();}
function register(){const filter=$('filter').value;const body=$('rows');body.replaceChildren();const rows=state.orders.filter(o=>!filter||cms.status(o,state.asOf)===filter);
  if(!rows.length){const tr=node('tr'),td=node('td','No matching work orders.');td.colSpan=6;tr.append(td);body.append(tr);return;}
  rows.forEach(o=>{const tr=node('tr'),st=cms.status(o,state.asOf),cell=node('td'),control=node('td'),button=node('button','Open','outline');button.type='button';button.setAttribute('aria-label','Open '+o.id+' '+o.title);button.addEventListener('click',()=>{selected=o.id;tracker();$('selected').focus();});cell.append(node('span',st,'status '+st.toLowerCase()));control.append(button);
    const title=node('td');title.append(node('strong',o.id),node('br'),node('span',o.title));tr.append(title,node('td',find(o.contractorId).name),node('td',o.due),cell,node('td',Math.round(o.done.length*100/cms.milestoneNames.length)+'%'),control);body.append(tr);
  });
}
function tracker(){const el=$('selected');opts(el,state.orders.map(o=>[o.id,o.id+' — '+o.title]));if(!cms.getOrder(state,selected))selected=state.orders[0]?.id||'';el.value=selected;el.disabled=!selected;
 const target=$('milestones');target.replaceChildren();const order=cms.getOrder(state,selected);if(!order){target.append(node('p','No orders selected.'));return;}
 const summary=node('div',undefined,'summary');summary.append(node('strong',find(order.contractorId).name),node('small','Starts '+order.start+' · Target '+order.due));
 const bar=node('progress');bar.value=order.done.length;bar.max=cms.milestoneNames.length;bar.setAttribute('aria-label','Completed milestones');summary.append(bar);summary.append(node('small',order.done.length+' of '+cms.milestoneNames.length+' milestones'));target.append(summary);
 cms.milestoneNames.forEach((name,i)=>{const label=node('label',null,'milestone'),input=node('input');input.id='step-'+i;input.type='checkbox';input.checked=order.done.includes(i);input.disabled=state.asOf<order.start;
   input.addEventListener('change',()=>{try{update(cms.toggle(state,order.id,i,input.checked),'Milestone updated.');}catch(e){tracker();notice(e.message,true);}$('step-'+i)?.focus();});
   label.append(input,node('span',name));target.append(label);
 });if(state.asOf<order.start)target.append(node('p','Milestones are unavailable before the order start date.','sub'));
}
function directory(){const parent=$('contractors');parent.replaceChildren();cms.contractors.forEach(c=>{const used=cms.allocated(state,c.id),el=node('article',null,'contractor');el.append(node('h3',c.name),node('p',c.trade),node('strong',used+' / '+c.capacity+' slots allocated'),node('p',used<c.capacity?'Available':'At capacity'));parent.append(el);});}
function detailed(){
 const open=state.orders.filter(o=>cms.status(o,state.asOf)!=='Completed'),completed=state.orders.filter(o=>cms.status(o,state.asOf)==='Completed');
 function preserveOptions(el,choices){const old=el.value;opts(el,choices);if(choices.some(([id])=>id===old))el.value=old;el.disabled=!choices.length;}
 preserveOptions($('assign-order'),open.map(o=>[o.id,o.id+' — '+o.title]));
 preserveOptions($('schedule-order'),completed.map(o=>[o.id,o.id+' — '+o.title]));
 const deadlines=$('deadline-list');deadlines.replaceChildren();
 const soon=open.filter(o=>cms.dayDiff(state.asOf,o.due)<=7).sort((a,b)=>a.due.localeCompare(b.due));
 if(!soon.length)deadlines.append(node('li','No open overdue or due-soon orders.'));
 soon.forEach(o=>{const li=node('li'),delta=cms.dayDiff(state.asOf,o.due);li.append(node('strong',o.id+' · '+o.title),node('span',o.due+' — '+(delta<0?Math.abs(delta)+' days overdue':delta===0?'Due today':delta+' days remaining')));deadlines.append(li);});
 const schedules=$('schedule-list');schedules.replaceChildren();
 if(!state.recurring?.length)schedules.append(node('li','No follow-ups configured yet.'));
 (state.recurring??[]).forEach(r=>{const order=cms.getOrder(state,r.orderId),li=node('li');li.append(node('strong',r.orderId+' · '+order.title),node('span','Every '+r.interval+' days · Next '+r.next));if(state.asOf>=r.next){const b=node('button','Open maintenance order','outline');b.type='button';b.addEventListener('click',()=>{try{const next=cms.generateFollowUp(state,r.orderId);selected=next.orders.at(-1).id;update(next,'Maintenance order opened.');$('selected').focus();}catch(err){notice(err.message,true);}});li.append(b);}else li.append(node('span','Not due yet'));schedules.append(li);});
 const history=$('history');history.replaceChildren();const items=[...(state.history??[])].reverse();
 if(!items.length){const row=node('tr'),cell=node('td','No activity recorded yet. Changes will appear here.');cell.colSpan=4;row.append(cell);history.append(row);}
 items.forEach(h=>{const row=node('tr');row.append(node('td',h.date),node('td',h.orderId),node('td',h.kind),node('td',h.detail));history.append(row);});
}
const reportFilters={};
function render(){$('as-of').value=state.asOf;metrics();register();tracker();directory();detailed();globalThis.ReportKit?.mount($('rk-mount'),globalThis.ContractorReports(state,cms),reportFilters);}
opts($('contractor'),cms.contractors.map(c=>[c.id,c.name]));opts($('task'),cms.taskTypes.map(t=>[t,t]));$('start').value=state.asOf;$('due').value='2027-01-15';
$('as-of').addEventListener('change',e=>{try{update(cms.asOf(state,e.target.value),'Reference date updated.');}catch(err){render();notice(err.message,true);}});
$('filter').addEventListener('change',register);
$('selected').addEventListener('change',e=>{selected=e.target.value;tracker();$('selected').focus();});
$('create-form').addEventListener('submit',e=>{e.preventDefault();try{const next=cms.add(state,{contractorId:$('contractor').value,title:$('task').value,start:$('start').value,due:$('due').value});selected=next.orders.at(-1).id;update(next,'Work order created.');}catch(err){notice(err.message,true);}});
$('reset').addEventListener('click',()=>{if(window.confirm('Reset all sample assignment records and milestones?')){selected='';$('filter').value='';const next=cms.seed();$('start').value=next.asOf;$('due').value='2027-01-15';update(next,'Records reset.');}});
opts($('assign-contractor'),cms.contractors.map(c=>[c.id,c.name]));
$('reassign-form').addEventListener('submit',e=>{e.preventDefault();try{update(cms.reassign(state,$('assign-order').value,$('assign-contractor').value),'Assignment updated.');}catch(err){notice(err.message,true);}});
$('schedule-form').addEventListener('submit',e=>{e.preventDefault();try{update(cms.configureFollowUp(state,$('schedule-order').value,Number($('interval').value)),'Follow-up configured.');}catch(err){notice(err.message,true);}});
$('export').addEventListener('click',()=>{const blob=new Blob([cms.csv(state)],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='siteops-'+state.asOf+'.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);notice('Synthetic report exported.');});
render();
