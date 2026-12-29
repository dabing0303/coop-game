import * as nostr from '@trystero-p2p/nostr';
import * as mqtt from '@trystero-p2p/mqtt';
import * as torrent from '@trystero-p2p/torrent';
/* 同時走三種公開配對服務，任何一個通了就能連上；連上後資料直接在玩家之間傳 */
const WAYS = { nostr, mqtt, torrent };
const open = (code, onRoom) => Object.entries(WAYS).flatMap(([k, w]) => {
  try {
    const room = w.joinRoom({ appId: 'coop-mob-test', identity: 'none',
      relayConfig: { redundancy: k === 'nostr' ? 6 : 4, warnOnRelayFailure: false } }, code + '-' + k);
    const act = room.makeAction('m');
    const send = (m, target) => act.send(m, { target }).catch(() => {});
    onRoom(k, room, act, send);
    return [[k, room]];
  } catch (e) { console.warn(k, e); return []; }
});
export const status = () => {
  let up = 0, all = 0;
  for (const w of Object.values(WAYS)) for (const s of Object.values(w.getRelaySockets())) { all++; if (s && s.readyState === 1) up++; }
  return { up, all };
};
export function host(code, ver, { onJoin, onMsg, onLeave }) {
  const guests = {};
  const rooms = open(code, (k, room, act, send) => {
    room.onPeerJoin(({ peerId }) => send({ t: 'host', v: ver }, peerId));
    room.onPeerLeave(({ peerId }) => drop(k + peerId));
    act.onMessage((m, { peerId }) => {
      const id = k + peerId;
      if (m.t === 'join') {
        if (guests[id]) drop(id);                       // 同一個人斷線後重來：先清掉舊的
        const no = onJoin(id, m);
        if (no) return send(no, peerId);
        guests[id] = { send: x => send(x, peerId), seen: performance.now() };
        guests[id].send({ t: 'you', id });
      } else if (guests[id]) {
        guests[id].seen = performance.now();
        if (m.t === 'bye') drop(id); else onMsg(id, m);
      }
    });
  });
  const drop = id => { if (guests[id]) { delete guests[id]; onLeave(id); } };
  return {
    leave: () => { for (const [, r] of rooms) r.leave(); },
    age: id => guests[id] ? performance.now() - guests[id].seen : Infinity, drop,
    to: (id, m) => { if (guests[id]) guests[id].send(m); },
    broadcast: m => { for (const g of Object.values(guests)) g.send(m); },
    prune: ms => { for (const [id, g] of Object.entries(guests)) if (performance.now() - g.seen > ms) drop(id); }
  };
}
export function join(code, hello, { onReady, onMsg, onLost, onHost }) {
  let chosen = null;
  const rooms = open(code, (k, room, act, send) => {
    act.onMessage((m, { peerId }) => {
      if (m.t === 'host' && !chosen) {
        chosen = { k, peerId, send: x => send(x, peerId) };
        if (!onHost(m.v)) return;
        chosen.send({ t: 'join', ...hello });
        onReady(chosen.send);
        for (const [n, r] of rooms) if (n !== k) r.leave();
      } else if (chosen && chosen.k === k && chosen.peerId === peerId) onMsg(m);
    });
    room.onPeerLeave(({ peerId }) => { if (chosen && chosen.k === k && chosen.peerId === peerId) onLost(); });
  });
  return { leave: () => { for (const [, r] of rooms) r.leave(); } };
}
