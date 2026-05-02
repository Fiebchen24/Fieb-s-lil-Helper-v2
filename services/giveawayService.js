const { read, write, nextId } = require('../utils/jsonStore');
const STORE='giveaways'; const defaults={giveaways:[],entries:[]};
function db(){return read(STORE,defaults)} function save(d){return write(STORE,d)}
function createGiveaway({title,prize,winnerCount,notes,createdBy}){ const d=db(); const g={id:nextId(d.giveaways),title,prize,winner_count:winnerCount||1,notes,status:'open',created_by:createdBy.id,created_at:new Date().toISOString()}; d.giveaways.push(g); save(d); return g; }
function getGiveawayById(id){ if(!id) return null; return db().giveaways.find(x=>x.id===Number(id))||null; }
function getLatestOpenGiveaway(){ return db().giveaways.filter(x=>x.status==='open').slice(-1)[0]||null; }
function closeGiveaway(id){ const d=db(); const g=d.giveaways.find(x=>x.id===Number(id)); if(g) g.status='closed'; save(d); return g; }
function addEntry({giveawayId,user,invitesCount,proofNote,verifiedBy}){ const d=db(); d.entries.push({id:nextId(d.entries),giveaway_id:Number(giveawayId),discord_id:user.id,username:user.username,entries:Number(invitesCount),invites_count:Number(invitesCount),proof_note:proofNote,verified_by:verifiedBy.id,created_at:new Date().toISOString()}); save(d); }
function entries(id){ return db().entries.filter(x=>x.giveaway_id===Number(id)); }
function buildWheelLines(id){ return entries(id).flatMap(e=>Array.from({length:e.entries},()=>e.username)); }
function getSummary(id){ const es=entries(id); return {participant_count:new Set(es.map(e=>e.discord_id)).size,total_entries:es.reduce((a,b)=>a+(b.entries||0),0),total_invites:es.reduce((a,b)=>a+(b.invites_count||0),0)}; }
function getParticipantBreakdown(id){ const map=new Map(); for(const e of entries(id)){ const row=map.get(e.discord_id)||{discord_id:e.discord_id,username:e.username,entries:0,invites:0}; row.entries+=e.entries||0; row.invites+=e.invites_count||0; map.set(e.discord_id,row);} return [...map.values()].sort((a,b)=>b.entries-a.entries); }
module.exports={createGiveaway,getGiveawayById,getLatestOpenGiveaway,closeGiveaway,addEntry,buildWheelLines,getSummary,getParticipantBreakdown};
