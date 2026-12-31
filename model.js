(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory(); else root.CMS=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const contractors=[
    {id:'ct1',name:'Northstar Works',trade:'Facilities',capacity:2},
    {id:'ct2',name:'Fjord Engineering',trade:'Electrical',capacity:1},
    {id:'ct3',name:'Cedar Field Team',trade:'Mechanical',capacity:2},
    {id:'ct4',name:'Atlas Site Services',trade:'Inspection',capacity:1}
  ];
  const taskTypes=['Site assessment','Scheduled maintenance','Equipment inspection','System upgrade'];
  const milestoneNames=['Scope confirmed','Work performed','Quality review'];
  const seed=()=>({version:1,asOf:'2026-12-26',orders:[
    {id:'WO-001',contractorId:'ct1',title:'Site assessment',start:'2026-12-12',due:'2027-01-10',done:[0]},
    {id:'WO-002',contractorId:'ct2',title:'System upgrade',start:'2026-12-01',due:'2026-12-20',done:[0,1]},
    {id:'WO-003',contractorId:'ct3',title:'Scheduled maintenance',start:'2026-12-10',due:'2026-12-23',done:[0,1,2]},
    {id:'WO-004',contractorId:'ct4',title:'Equipment inspection',start:'2026-12-27',due:'2027-01-04',done:[]}
  ],history:[],recurring:[]});
  const clone=s=>JSON.parse(JSON.stringify(s));
  function date(s){
    if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
    const parsed=new Date(s+'T00:00:00Z');
    return !Number.isNaN(parsed.getTime())&&parsed.toISOString().slice(0,10)===s;
  }
  const status=(o,asOf)=>o.done.length===milestoneNames.length?'Completed':asOf>o.due?'Overdue':asOf<o.start?'Scheduled':'Active';
  const dayDiff=(a,b)=>(new Date(b+'T00:00:00Z')-new Date(a+'T00:00:00Z'))/86400000;
  const find=id=>contractors.find(c=>c.id===id);
  const getOrder=(s,id)=>s.orders.find(o=>o.id===id);
  const allocated=(s,id)=>s.orders.filter(o=>o.contractorId===id&&status(o,s.asOf)!=='Completed').length;
  function validate(state){
    if(!state||state.version!==1||!date(state.asOf)||!Array.isArray(state.orders))throw new Error('Invalid saved state.');
    const seen=new Set();
    state.orders.forEach(o=>{
      if(!o||typeof o.id!=='string'||!/^WO-\d{3,}$/.test(o.id)||seen.has(o.id)||!find(o.contractorId)||!taskTypes.includes(o.title)||!date(o.start)||!date(o.due)||o.start>o.due)throw new Error('Invalid work order.');
      if(!Array.isArray(o.done)||new Set(o.done).size!==o.done.length||o.done.some(x=>!Number.isInteger(x)||x<0||x>=milestoneNames.length))throw new Error('Invalid milestone record.');
      seen.add(o.id);
    });
    const history=state.history??[], recurring=state.recurring??[];
    if(!Array.isArray(history)||!Array.isArray(recurring))throw new Error('Invalid history or recurrence.');
    if(history.some(h=>!h||!seen.has(h.orderId)||!date(h.date)||!['Created','Assigned','Milestone completed','Milestone reopened','Status changed','Follow-up configured','Follow-up created'].includes(h.kind)||typeof h.detail!=='string'||h.detail.length>200))
       throw new Error('Invalid history record.');
    const schedules=new Set();
    for(const r of recurring){
      if(!r||!seen.has(r.orderId)||schedules.has(r.orderId)||![30,90,180].includes(r.interval)||!date(r.next))throw new Error('Invalid follow-up schedule.');
      schedules.add(r.orderId);
    }
    return clone({...state,history,recurring});
  }
  const restore=raw=>{if(!raw)return seed();try{return validate(JSON.parse(raw));}catch(_){return seed();}};
  function log(state,orderId,kind,detail){
    state.history??=[];state.history.push({orderId,date:state.asOf,kind,detail});return state;
  }
  function addDays(value,days){
    const d=new Date(value+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);
  }
  function add(state,{contractorId,title,start,due}){
    if(!find(contractorId)||!taskTypes.includes(title))throw new Error('Choose a valid sample contractor and task type.');
    if(!date(start)||!date(due)||start>due)throw new Error('Enter valid dates; target must be on or after start.');
    if(allocated(state,contractorId)>=find(contractorId).capacity)throw new Error('Contractor has no open-order capacity.');
    const next=clone(state), max=next.orders.reduce((n,o)=>Math.max(n,Number(o.id.slice(3))),0);
    next.orders.push({id:'WO-'+String(max+1).padStart(3,'0'),contractorId,title,start,due,done:[]});
    return log(next,next.orders.at(-1).id,'Created',title+' assigned to '+find(contractorId).name);
  }
  function toggle(state,id,index,done){
    if(!Number.isInteger(index)||index<0||index>=milestoneNames.length||typeof done!=='boolean')throw new Error('Invalid milestone.');
    const next=clone(state),order=getOrder(next,id);
    if(!order)throw new Error('Work order not found.');
    if(state.asOf<order.start&&done)throw new Error('Milestones cannot be completed before the order start date.');
    if(order.done.length===milestoneNames.length&&!done&&allocated(state,order.contractorId)>=find(order.contractorId).capacity)
      throw new Error('Cannot reopen: contractor has no available capacity.');
    const before=status(order,state.asOf),already=order.done.includes(index);
    if(already===done)return next;
    const set=new Set(order.done);done?set.add(index):set.delete(index);order.done=[...set].sort((a,b)=>a-b);
    log(next,id,done?'Milestone completed':'Milestone reopened',milestoneNames[index]);
    const after=status(order,state.asOf);
    if(before!==after)log(next,id,'Status changed',before+' → '+after);
    return next;
  }
  function asOf(state,value){
    if(!date(value))throw new Error('Choose a valid reference date.');
    const next={...clone(state),asOf:value};
    next.orders.forEach(order=>{const before=status(order,state.asOf),after=status(order,value);if(before!==after)log(next,order.id,'Status changed',before+' → '+after+' (reference date)');});
    return next;
  }
  function reassign(state,id,contractorId){
    const next=clone(state),order=getOrder(next,id),target=find(contractorId);
    if(!order||!target)throw new Error('Choose a valid work order and contractor.');
    if(status(order,state.asOf)==='Completed')throw new Error('Completed orders cannot be reassigned.');
    if(order.contractorId===contractorId)return next;
    if(allocated(state,contractorId)>=target.capacity)throw new Error('Contractor has no open-order capacity.');
    const before=find(order.contractorId).name;order.contractorId=contractorId;
    return log(next,id,'Assigned',before+' → '+target.name);
  }
  function configureFollowUp(state,id,interval){
    const next=clone(state),order=getOrder(next,id);
    if(!order||status(order,state.asOf)!=='Completed')throw new Error('Complete all milestones before scheduling a follow-up.');
    if(![30,90,180].includes(interval))throw new Error('Choose a supported follow-up interval.');
    next.recurring??=[];const existing=next.recurring.find(r=>r.orderId===id);
    const schedule={orderId:id,interval,next:addDays(state.asOf,interval)};
    if(existing)Object.assign(existing,schedule);else next.recurring.push(schedule);
    return log(next,id,'Follow-up configured','Repeat every '+interval+' days; next '+schedule.next);
  }
  function generateFollowUp(state,id){
    const schedule=state.recurring?.find(r=>r.orderId===id),order=getOrder(state,id);
    if(!schedule||!order||status(order,state.asOf)!=='Completed')throw new Error('No active recurring follow-up for a completed order.');
    if(state.asOf<schedule.next)throw new Error('This follow-up is not due yet.');
    const start=state.asOf,next=add(state,{contractorId:order.contractorId,title:'Scheduled maintenance',start,due:addDays(start,7)});
    const generated=next.orders.at(-1);
    next.recurring.find(r=>r.orderId===id).next=addDays(start,schedule.interval);
    return log(next,id,'Follow-up created',generated.id+' opened; next occurrence '+next.recurring.find(r=>r.orderId===id).next);
  }
  function csv(state){
    const cell=v=>{let s=String(v??'');if(typeof v!=='number'&&/^[\s\uFEFF]*[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};;
    return [['Reference date','Order','Contractor','Task','Start','Target','Status','Milestones completed','Milestones total'],
      ...state.orders.map(o=>[state.asOf,o.id,find(o.contractorId).name,o.title,o.start,o.due,status(o,state.asOf),o.done.length,milestoneNames.length])]
      .map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
  }
  function dashboard(state){
    const totals={total:state.orders.length,active:0,overdue:0,scheduled:0,completed:0,dueSoon:0,available:0};
    state.orders.forEach(o=>{const st=status(o,state.asOf);totals[st.toLowerCase()]++;if(st!=='Completed'&&dayDiff(state.asOf,o.due)>=0&&dayDiff(state.asOf,o.due)<=7)totals.dueSoon++;});
    totals.available=contractors.filter(c=>allocated(state,c.id)<c.capacity).length;
    return totals;
  }
  function chartData(state){
    const d=dashboard(state);
    const open=state.orders.filter(o=>status(o,state.asOf)!=='Completed');
    return {statuses:[['Scheduled',d.scheduled],['Active',d.active],['Overdue',d.overdue],['Completed',d.completed]],
      capacity:contractors.map(c=>({name:c.name,used:allocated(state,c.id),total:c.capacity})),
      deadlines:[['Overdue',d.overdue],['Due in 7 days',d.dueSoon],['Later',open.length-d.overdue-d.dueSoon]]};
  }
  return {chartData,contractors:clone(contractors),taskTypes:[...taskTypes],milestoneNames:[...milestoneNames],seed,restore,validate,add,toggle,asOf,status,allocated,dashboard,dayDiff,getOrder,reassign,configureFollowUp,generateFollowUp,csv};
});
