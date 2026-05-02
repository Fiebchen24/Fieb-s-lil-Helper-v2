const inviteService = require('./inviteService');
const cache = new Map();
async function seedGuildInvites(guild){ await refreshGuildInvites(guild); }
async function refreshGuildInvites(guild){ const invites=await guild.invites.fetch().catch(()=>null); if(!invites) return; cache.set(guild.id, new Map(invites.map(i=>[i.code, i.uses||0]))); }
async function handleMemberJoin(member){ const before=cache.get(member.guild.id)||new Map(); const invites=await member.guild.invites.fetch().catch(()=>null); if(!invites) return null; let used=null; for(const invite of invites.values()){ const old=before.get(invite.code)||0; if((invite.uses||0)>old){ used=invite; break; } } cache.set(member.guild.id,new Map(invites.map(i=>[i.code,i.uses||0]))); if(!used?.inviter) return null; inviteService.recordInvite({inviterId:used.inviter.id, inviterUsername:used.inviter.username, invitedId:member.id, invitedUsername:member.user.username, inviteCode:used.code}); return {inviter:used.inviter, inviteCode:used.code}; }
module.exports={seedGuildInvites,refreshGuildInvites,handleMemberJoin};
