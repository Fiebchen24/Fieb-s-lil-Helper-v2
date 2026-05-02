const { read, write, nextId } = require('../utils/jsonStore');
const STORE='payments'; const defaults={payments:[]};
function db(){return read(STORE,defaults)} function save(d){return write(STORE,d)}
function addPayment({user,amount,currency,eventName,method,note,addedBy}){const d=db(); const p={id:nextId(d.payments),discord_id:user.id,username:user.username,amount:Number(amount),currency,event_name:eventName,method,note,status:'open',added_by:addedBy.id,created_at:new Date().toISOString()}; d.payments.push(p); save(d); return p;}
function markPaid(id, paidBy){const d=db(); const p=d.payments.find(x=>x.id===Number(id)); if(p){p.status='paid'; p.paid_by=paidBy.id; p.paid_at=new Date().toISOString();} save(d); return p;}
function list(status='open'){return db().payments.filter(p=>status==='all'||p.status===status).sort((a,b)=>b.id-a.id);}
function summary(){const rows=list('all'); const open=rows.filter(p=>p.status==='open'); const paid=rows.filter(p=>p.status==='paid'); return {open_count:open.length,open_total:open.reduce((a,b)=>a+b.amount,0),paid_count:paid.length,paid_total:paid.reduce((a,b)=>a+b.amount,0)};}
function exportCsv(status='all'){const rows=list(status); const header='id,username,discord_id,amount,currency,status,event_name,method,note,created_at,paid_at'; return [header,...rows.map(p=>[p.id,p.username,p.discord_id,p.amount,p.currency,p.status,p.event_name,p.method,p.note,p.created_at,p.paid_at||''].map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(','))].join('\n');}
module.exports={addPayment,markPaid,list,summary,exportCsv};
