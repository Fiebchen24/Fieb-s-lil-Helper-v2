const { read, write, nextId } = require('../utils/jsonStore');
const STORE='events'; const defaults={events:[],registrations:[],penalties:[]};
function db(){return read(STORE,defaults)} function save(d){return write(STORE,d)}
function createEvent({name,format,region,startTime,games,maxPlayers,checkinMinutes,hostDiscordId,yuniteUrl}){ const d=db(); const e={id:nextId(d.events),name,format,region,start_time:startTime,games,max_players:maxPlayers,checkin_minutes:checkinMinutes,host_discord_id:hostDiscordId,yunite_url:yuniteUrl,status:'scheduled',created_at:new Date().toISOString()}; d.events.push(e); save(d); return e; }
function getEventById(id){return db().events.find(e=>e.id===Number(id))||null}
function updateEventStatus(id,status){const d=db(); const e=d.events.find(x=>x.id===Number(id)); if(e)e.status=status; save(d); return e;}
function setMessageIds(id, ids){const d=db(); const e=d.events.find(x=>x.id===Number(id)); if(e) Object.assign(e,ids); save(d); return e;}
function getLatestActiveEvent(){return db().events.filter(e=>!['ended','cancelled'].includes(e.status)).slice(-1)[0]||null}
function getUpcomingEvents(){return db().events.filter(e=>['scheduled','checkin_open'].includes(e.status))}
function registerPlayer(eventId,user){const d=db(); const e=d.events.find(x=>x.id===Number(eventId)); const count=d.registrations.filter(r=>r.event_id===Number(eventId)&&['registered','checked_in','confirmed'].includes(r.status)).length; const status=count<(e?.max_players||9999)?'registered':'queued'; const r={id:nextId(d.registrations),event_id:Number(eventId),discord_id:user.id,username:user.username,status,created_at:new Date().toISOString()}; d.registrations.push(r); save(d); return r;}
function getRegistration(eventId,userId){return db().registrations.find(r=>r.event_id===Number(eventId)&&r.discord_id===userId)||null}
function listRegistrations(eventId){return db().registrations.filter(r=>r.event_id===Number(eventId))}
function leaveEvent(eventId,userId){const d=db(); d.registrations=d.registrations.filter(r=>!(r.event_id===Number(eventId)&&r.discord_id===userId)); save(d)}
function setRegistrationStatus(eventId,userId,status){const d=db(); const r=d.registrations.find(x=>x.event_id===Number(eventId)&&x.discord_id===userId); if(r)r.status=status; save(d); return r;}
function openCheckin(id){return updateEventStatus(id,'checkin_open')}
function closeCheckin(id){return updateEventStatus(id,'in_progress')}
function markNoShows(id){const d=db(); const rows=d.registrations.filter(r=>r.event_id===Number(id)&&r.status==='registered'); rows.forEach(r=>r.status='no_show'); save(d); return rows;}
function promoteQueueIfNeeded(id){const d=db(); const e=d.events.find(x=>x.id===Number(id)); if(!e) return []; const main=d.registrations.filter(r=>r.event_id===Number(id)&&['registered','checked_in','confirmed'].includes(r.status)).length; const free=Math.max(0,e.max_players-main); const queued=d.registrations.filter(r=>r.event_id===Number(id)&&r.status==='queued').slice(0,free); queued.forEach(r=>r.status='registered'); save(d); return queued;}
function addPenalty({eventId,user,type,reason,severity,issuedBy}){const d=db(); const p={id:nextId(d.penalties),event_id:eventId,discord_id:user.id,username:user.username,type,reason,severity,issued_by:issuedBy,created_at:new Date().toISOString()}; d.penalties.push(p); save(d); return p;}
module.exports={createEvent,getEventById,updateEventStatus,setMessageIds,getLatestActiveEvent,getUpcomingEvents,registerPlayer,getRegistration,listRegistrations,leaveEvent,setRegistrationStatus,openCheckin,closeCheckin,markNoShows,promoteQueueIfNeeded,addPenalty};
