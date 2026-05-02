const { read, write, nextId } = require('../utils/jsonStore');
const STORE='eventbans'; const defaults={bans:[]};
function db(){return read(STORE,defaults)} function save(d){return write(STORE,d)}
function addBan({user,days,reason,addedBy}){const d=db(); const expires=days?new Date(Date.now()+days*86400000).toISOString():null; let b=d.bans.find(x=>x.discord_id===user.id&&x.active); if(b){Object.assign(b,{reason,expires_at:expires,updated_at:new Date().toISOString()});} else {b={id:nextId(d.bans),discord_id:user.id,username:user.username,reason,expires_at:expires,active:true,added_by:addedBy.id,created_at:new Date().toISOString()}; d.bans.push(b);} save(d); return b;}
function removeBan(userId){const d=db(); let count=0; d.bans.forEach(b=>{if(b.discord_id===userId&&b.active){b.active=false; count++;}}); save(d); return count;}
function active(){return db().bans.filter(b=>b.active)}
function expired(){return active().filter(b=>b.expires_at&&new Date(b.expires_at).getTime()<=Date.now())}
module.exports={addBan,removeBan,active,expired};
