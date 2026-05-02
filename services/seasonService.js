const { read, write, nextId } = require('../utils/jsonStore');
const STORE='season'; const defaults={points:[]};
function db(){return read(STORE,defaults)} function save(d){return write(STORE,d)}
function addPoints({eventId,user,points,source,note,awardedBy}){const d=db(); d.points.push({id:nextId(d.points),event_id:eventId,discord_id:user.id,username:user.username,points,source,note,awarded_by:awardedBy,created_at:new Date().toISOString()}); save(d)}
function getTotalPoints(id){return db().points.filter(x=>x.discord_id===id).reduce((a,b)=>a+(b.points||0),0)}
function getLeaderboard(limit=10){const map=new Map(); for(const p of db().points){const r=map.get(p.discord_id)||{discord_id:p.discord_id,username:p.username,total_points:0}; r.total_points+=p.points||0; map.set(p.discord_id,r);} return [...map.values()].sort((a,b)=>b.total_points-a.total_points).slice(0,limit)}
module.exports={addPoints,getTotalPoints,getLeaderboard};
