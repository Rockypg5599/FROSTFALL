const handlers = new Map();
export const Bus = {
  on(event, fn) {
    if (!handlers.has(event)) handlers.set(event, new Set());
    handlers.get(event).add(fn);
    return () => handlers.get(event).delete(fn);
  },
  emit(event, payload) {
    const set = handlers.get(event);
    if (set) set.forEach((fn) => { try { fn(payload); } catch (e) { console.warn(e); } });
  },
};
