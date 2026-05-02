const { read, write } = require('../utils/jsonStore');
const config = require('../config');
const STORE = 'users';
const defaults = { users: [] };
function db(){ return read(STORE, defaults); }
function save(data){ return write(STORE, data); }
function ensureUser(user){ const data=db(); let row=data.users.find(x=>x.discord_id===user.id); if(!row){ row={discord_id:user.id, username:user.username, reputation:0,total_events:0,total_no_shows:0,total_penalties:0,created_at:new Date().toISOString()}; data.users.push(row); save(data);} else if(row.username!==user.username){row.username=user.username; save(data);} return row; }
function getUser(id){ return db().users.find(x=>x.discord_id===id)||null; }
function incrementField(id, field, amount){ const data=db(); let row=data.users.find(x=>x.discord_id===id); if(!row){ row={discord_id:id, username:'Unknown', reputation:0,total_events:0,total_no_shows:0,total_penalties:0,created_at:new Date().toISOString()}; data.users.push(row);} row[field]=(Number(row[field])||0)+amount; save(data); return row; }
function isTrusted(id){ const row=getUser(id); return !!row && Number(row.reputation)>=5 && Number(row.total_no_shows||0)<3; }
async function syncTrustedRole(member){ if(!config.roles.trusted) return; const should=isTrusted(member.id); const has=member.roles.cache.has(config.roles.trusted); if(should&&!has) await member.roles.add(config.roles.trusted).catch(()=>{}); if(!should&&has) await member.roles.remove(config.roles.trusted).catch(()=>{}); }
async function applyReputationDelta(member, delta){ ensureUser(member.user); incrementField(member.id,'reputation',delta); await syncTrustedRole(member); }
module.exports={ensureUser,getUser,incrementField,isTrusted,syncTrustedRole,applyReputationDelta};
