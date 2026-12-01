// 89차: 전광판 그림 크기 안내 — 게임(광고 창)과 관리자 페이지가 함께 쓴다 (관리자 쪽에 게임 그림 모듈을 끌어오지 않게 따로 둔다)
/** 전광판 한 장의 픽셀 (16:9 — 입찰 그림도 이 크기로 맞춘다) */
export const AD_W = 320, AD_H = 180;
/** 89차: 글씨 · 로고를 넣어도 잘리지 않는 가운데 영역 (가장자리는 화면 테두리와 비스듬한 각도에 가려진다) */
export const AD_SAFE_W = 280, AD_SAFE_H = 140;
/** 89차: 빈 미리 보기 · 관리자 안내 그림 — 크기와 안전 영역을 그린다 */
export function drawAdGuide(g: CanvasRenderingContext2D, sub = '') {
  g.fillStyle = '#16181c'; g.fillRect(0, 0, AD_W, AD_H);
  g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 1;
  for (let x = 20; x < AD_W; x += 20) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, AD_H); g.stroke(); }
  for (let y = 20; y < AD_H; y += 20) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(AD_W, y + 0.5); g.stroke(); }
  const sx = (AD_W - AD_SAFE_W) / 2, sy = (AD_H - AD_SAFE_H) / 2;
  g.setLineDash([5, 4]); g.strokeStyle = 'rgba(242,210,122,0.75)'; g.strokeRect(sx + 0.5, sy + 0.5, AD_SAFE_W - 1, AD_SAFE_H - 1); g.setLineDash([]);
  g.fillStyle = '#c8ccd4'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 22px system-ui, sans-serif'; g.fillText(`${AD_W} × ${AD_H}`, AD_W / 2, AD_H / 2 - (sub ? 9 : 0));
  if (sub) { g.font = '600 11px system-ui, sans-serif'; g.fillStyle = '#f2d27a'; g.fillText(sub, AD_W / 2, AD_H / 2 + 15); }
}
