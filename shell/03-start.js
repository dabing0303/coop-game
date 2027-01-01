/* ───────── 首頁 ───────── */
// 邀請連結：打開就帶著房號。直接開檔案或在預覽裡時，朋友打不開那個位置，所以改用正式網址
const codeNow = () => roomCode;
const SITE = 'https://dabing0303.github.io/coop-game/';
const roomLink = () => (location.protocol === 'https:' && self === top ? location.origin + location.pathname : SITE) + '?room=' + codeNow();
const copyText = async t => { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch {} a.remove(); } };
if (inPreview) say('這是預覽畫面，只能單人玩。要連線請下載檔案，用 Chrome 或 Edge 打開');
$('btnQuit').onclick = () => leaveRoom();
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
else if (isTouch && !inPreview && lastRoom.get() && $('name').value) joinRoom(lastRoom.get());      // 手機分頁被收掉後重新打開：接回剛剛的房間
