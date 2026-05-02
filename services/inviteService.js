const { read, write, nextId } = require('../utils/jsonStore');
const STORE='invites'; const defaults={invites:[]};
function db(){return read(STORE,defaults)} function save(d){return write(STORE,d)}
function recordInvite({inviterId, inviterUsername, invitedId, invitedUsername, inviteCode}){ const d=db(); if(d.invites.some(x=>x.invited_id===invitedId)) return; d.invites.push({id:nextId(d.invites), inviter_id:inviterId, inviter_username:inviterUsername, invited_id:invitedId, invited_username:invitedUsername, invite_code:inviteCode, reward_processed:false, created_at:new Date().toISOString()}); save(d); }
function getInviteStats(userId){ const rows=db().invites.filter(x=>x.inviter_id===userId); return {total_invites:rows.length,pending_invites:rows.filter(x=>!x.reward_processed).length,processed_invites:rows.filter(x=>x.reward_processed).length}; }
function listRecentInvites(userId,limit=5){ return db().invites.filter(x=>x.inviter_id===userId).slice(-limit).reverse(); }
function getPendingInviteCount(userId){ return getInviteStats(userId).pending_invites; }
function markPendingInvitesProcessed(userId){ const d=db(); d.invites.forEach(x=>{ if(x.inviter_id===userId&&!x.reward_processed) x.reward_processed=true; }); save(d); }
module.exports={recordInvite,getInviteStats,listRecentInvites,getPendingInviteCount,markPendingInvitesProcessed};
