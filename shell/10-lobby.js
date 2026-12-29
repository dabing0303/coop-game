/* ───────── 待機室 ───────── */
let lobbyKey = '';
const pingColor = n => n < 90 ? '#7ddc7a' : n < 180 ? '#ffd35c' : '#ff8a80';
function drawLobby(m) {
  $('lobby').hidden = false; $('room').hidden = true;
  const key = JSON.stringify(m); if (key === lobbyKey) return; lobbyKey = key;
  const mine = m.hs.find(h => h[0] === myId), L = 'ABCDEFGH', el = (tag, c, s) => { const e = document.createElement(tag); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  $('lobCode').textContent = $('roomCode').textContent;
  $('sizeHint').textContent = isHost ? '每隊人數' : '每隊人數（房主設定）';
  $('sizes').replaceChildren(...[1, 2, 3, 4].map(n => { const b = el('button', n === m.size ? 'on' : '', `${n} 人`); b.disabled = !isHost; b.onclick = () => game.setSize(n); return b; }));
  /* 有真人的隊伍，加上一個可以搬過去的空隊伍 */
  const used = [...new Set(m.hs.map(h => h[2]))].sort((a, b) => a - b), free = [0, 1, 2, 3, 4, 5, 6, 7].find(t => !used.includes(t)), list = free === undefined || mine && m.hs.filter(h => h[2] === mine[2]).length < 2 ? used : [...used, free];
  $('teams').replaceChildren(...list.map(t => {
    const ps = m.hs.filter(h => h[2] === t), own = mine && mine[2] === t, d = el('div', 'team' + (own ? ' mine' : '')), hd = el('div', 'thead', used.includes(t) ? `${L[t]} 隊` : '另組一隊');
    if (!own && ps.length < m.size) { const b = el('button', '', '加入'); b.onclick = () => send({ t: 'team', n: t }); hd.append(b); } else hd.append(el('span', 'tdim', own ? '你的隊伍' : '已滿')); d.append(hd);
    for (const h of ps) { const r = el('div', 'trow'), p = el('span', 'tdim', h[0] === myId ? '你' : h[4] >= 0 ? h[4] + ' ms' : ''); if (h[0] !== myId && h[4] >= 90) p.style.color = pingColor(h[4]); r.append(el('span', '', h[1]), p, el('span', 'tst' + (h[0] === 'host' || h[3] ? ' ok' : ''), h[0] === 'host' ? '房主' : h[3] ? '準備好' : '選擇中')); d.append(r); }
    if (m.size > ps.length) { const r = el('div', 'trow'); r.append(el('span', 'tdim', `AI ${m.size - ps.length} 位`)); d.append(r); }
    return d;
  }));
  const wait = m.hs.filter(h => h[0] !== 'host' && !h[3]).length;
  $('btnStart').hidden = !isHost; $('btnStart').disabled = wait > 0; $('btnStart').textContent = wait ? `等待 ${wait} 人準備` : '開始遊戲';
  $('btnReady').hidden = isHost; if (mine) $('btnReady').textContent = mine[3] ? '已準備（按一下取消）' : '準備好'; $('btnReady').onclick = () => { $('btnReady').blur(); send({ t: 'ready', on: !(mine && mine[3]) }); };
}
// 邀請連結：打開就帶著房號。直接開檔案或在預覽裡時，朋友打不開那個位置，所以改用正式網址
const codeNow = () => $('roomCode').textContent;
const SITE = 'https://dabing0303.github.io/coop-game/';
const roomLink = () => (location.protocol === 'https:' && self === top ? location.origin + location.pathname : SITE) + '?room=' + codeNow();
const copyText = async t => { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch {} a.remove(); } };
for (const [id, get] of [['copyBtn', codeNow], ['linkBtn', roomLink]]) { const b = $(id), t = b.textContent; b.onclick = () => { copyText(get()); b.textContent = '已複製'; setTimeout(() => { b.textContent = t; }, 1500); }; }
$('btnStart').onclick = () => { $('btnStart').blur(); game.start(); };
$('btnWatch').onclick = () => { $('btnWatch').blur(); $('result').hidden = true; };
$('btnBack').onclick = () => { $('btnBack').blur(); game.toLobby(); };

let lastF = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - lastF) / 1000)); lastF = now;
  if (!playing || !snap || !world) return;
  control(dt); const es = view(); moveArrows(dt, es); draw(es, dt);
}
requestAnimationFrame(frame);
ticker(1000 / CFG.send, () => { if (alive()) sendPos(); });
addEventListener('keydown', e => { if (e.code === 'Escape' && playing && !isLost) { $('result').hidden ? showResult('暫停選單', '遊戲不會停下來') : $('result').hidden = true; } });
if (inPreview) say('這是預覽畫面，只能單人玩。要連線請下載檔案，用 Chrome 或 Edge 打開');
leaveButton($('btnLeave'), () => isHost && Object.keys(game.humans).length > 1); leaveButton($('btnQuit'), () => !isLost && playing);
drawGames();
$('btnHost').onclick = hostRoom; $('btnJoin').onclick = () => joinRoom();
$('code').addEventListener('keydown', e => { if (e.key === 'Enter' && !$('btnJoin').disabled) joinRoom(); });
$('name').value = store('coop-name') || '';
const invite = (new URLSearchParams(location.search).get('room') || '').toUpperCase();
if (/^[A-Z0-9]{5}$/.test(invite) && !inPreview) {
  try { history.replaceState(null, '', location.pathname + location.hash); } catch { /* 直接開檔案時可能不允許 */ }      // 重新整理時不要再自動加入舊房間
  $('code').value = invite;
  if ($('name').value) joinRoom();
  else { say('朋友邀請你加入房間 ' + invite + '，填好名字後按「加入」'); $('name').focus(); $('name').addEventListener('keydown', e => { if (e.key === 'Enter' && $('code').value && !$('btnJoin').disabled) joinRoom(); }); }
}
