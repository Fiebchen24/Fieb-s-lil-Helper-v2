const lobbyCodes = new Map();
module.exports = {
  setLobbyCode(eventId, code) { lobbyCodes.set(String(eventId), code); },
  getLobbyCode(eventId) { return lobbyCodes.get(String(eventId)); },
  clearLobbyCode(eventId) { lobbyCodes.delete(String(eventId)); }
};
