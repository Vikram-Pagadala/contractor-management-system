require('./workspace.test.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),cms=require('./model.js');
test('seed produces meaningful operational metrics',()=>{
  assert.deepEqual(cms.dashboard(cms.seed()),{total:4,active:1,overdue:1,scheduled:1,completed:1,dueSoon:0,available:2});
});
test('add rejects capacity, invalid IDs and impossible/reversed dates',()=>{
  const s=cms.seed(),o={contractorId:'ct1',title:'Site assessment',start:'2026-12-26',due:'2027-01-10'};
  const added=cms.add(s,o);assert.equal(added.orders.length,5);assert.equal(s.orders.length,4);assert.equal(added.orders.at(-1).id,'WO-005');
  assert.throws(()=>cms.add(added,o),/capacity/);
  assert.throws(()=>cms.add(s,{...o,due:'2026-02-31'}),/valid dates/);
  assert.throws(()=>cms.add(s,{...o,due:'2026-12-25'}),/valid dates/);
  assert.throws(()=>cms.add(s,{...o,contractorId:'none'}),/valid sample/);
});
test('deadline status and capacity recover on completion',()=>{
  const s=cms.seed();assert.equal(cms.status(cms.getOrder(s,'WO-002'),s.asOf),'Overdue');assert.equal(cms.allocated(s,'ct2'),1);
  const done=cms.toggle(s,'WO-002',2,true);assert.deepEqual(cms.toggle(done,'WO-002',2,true),done);
  assert.equal(cms.status(cms.getOrder(done,'WO-002'),done.asOf),'Completed');assert.equal(cms.allocated(done,'ct2'),0);
  assert.equal(cms.status(cms.getOrder(cms.toggle(done,'WO-002',2,false),'WO-002'),done.asOf),'Overdue');
  assert.throws(()=>cms.toggle(s,'WO-004',0,true),/before/);
  assert.throws(()=>cms.toggle(s,'WO-003',5,true),/Invalid/);
});
test('date selector updates status and due-soon calculations',()=>{
  const s=cms.asOf(cms.seed(),'2027-01-01');assert.equal(cms.dashboard(s).dueSoon,1);
  assert.equal(cms.status(cms.getOrder(s,'WO-004'),s.asOf),'Active');
  assert.throws(()=>cms.asOf(s,'2027-02-31'),/valid/);
  assert.equal(cms.status(cms.getOrder(s,'WO-004'),'2027-01-04'),'Active');
});
test('persistence round trip and corrupt or duplicate records fall back',()=>{
  const s=cms.toggle(cms.seed(),'WO-001',1,true);assert.deepEqual(cms.restore(JSON.stringify(s)),s);
  s.orders[0].done=[99];assert.deepEqual(cms.restore(JSON.stringify(s)),cms.seed());
  const duplicates=cms.seed();duplicates.orders.push(duplicates.orders[0]);assert.throws(()=>cms.validate(duplicates),/Invalid/);
});
test('completed order cannot reopen if another order fills its capacity',()=>{
  const s=cms.toggle(cms.seed(),'WO-002',2,true);
  const next=cms.add(s,{contractorId:'ct2',title:'System upgrade',start:'2026-12-26',due:'2027-01-01'});
  assert.throws(()=>cms.toggle(next,'WO-002',2,false),/capacity/);
});
test('reassignment preserves work and verifies contractor capacity',()=>{
  const s=cms.seed(),next=cms.reassign(s,'WO-001','ct3');
  assert.equal(cms.getOrder(next,'WO-001').contractorId,'ct3');
  assert.deepEqual(cms.getOrder(next,'WO-001').done,[0]);
  assert.equal(cms.getOrder(s,'WO-001').contractorId,'ct1');
  assert.equal(next.history.at(-1).kind,'Assigned');
  assert.throws(()=>cms.reassign(s,'WO-001','ct2'),/capacity/);
  assert.throws(()=>cms.reassign(s,'WO-003','ct1'),/Completed/);
});
test('recurring maintenance generates a real order only when due',()=>{
  const scheduled=cms.configureFollowUp(cms.seed(),'WO-003',30);
  assert.equal(scheduled.recurring[0].next,'2027-01-25');
  assert.throws(()=>cms.configureFollowUp(scheduled,'WO-001',30),/Complete/);
  assert.throws(()=>cms.generateFollowUp(scheduled,'WO-003'),/not due/);
  const due=cms.asOf(scheduled,'2027-01-25'),next=cms.generateFollowUp(due,'WO-003');
  assert.equal(next.orders.at(-1).title,'Scheduled maintenance');
  assert.equal(next.orders.at(-1).due,'2027-02-01');
  assert.equal(next.recurring[0].next,'2027-02-24');
  assert.throws(()=>cms.generateFollowUp(next,'WO-003'),/not due/);
});
test('history records transitions and CSV is an accurate snapshot',()=>{
  const s=cms.seed(),done=cms.toggle(s,'WO-002',2,true);
  assert.deepEqual(done.history.map(h=>h.kind),['Milestone completed','Status changed']);
  assert.deepEqual(cms.toggle(done,'WO-002',2,true).history,done.history);
  const csv=cms.csv(done);
  assert.match(csv,/"WO-002","Fjord Engineering","System upgrade","2026-12-01","2026-12-20","Completed","3","3"/);
  assert.equal(csv.trim().split('\r\n').length,5);
  assert.deepEqual(cms.restore(JSON.stringify(done)),done);
});
test('overview chart counts reconcile and respond to completions',()=>{
 const s=cms.seed(),data=cms.chartData(s),dash=cms.dashboard(s);
 assert.equal(data.statuses.reduce((n,r)=>n+r[1],0),dash.total);
 assert.equal(data.deadlines.reduce((n,r)=>n+r[1],0),dash.active+dash.scheduled+dash.overdue);
 assert.ok(data.capacity.every(c=>c.used<=c.total));
 const done=cms.toggle(s,'WO-002',2,true);assert.equal(cms.chartData(done).statuses.find(r=>r[0]==='Completed')[1],dash.completed+1);
 assert.equal(cms.chartData(done).capacity.find(c=>c.name==='Fjord Engineering').used,0);
});
