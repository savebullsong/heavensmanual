// 194차: 실내 카메라가 방 경계까지 보이게 — 화면 위 막대(HUD) 아래 · 휴대폰 아래쪽 조작 단추 위를 '보이는 띠'로 본다
let hb = 0, hbT = -1e9;
/** 위 막대의 아래 끝 (CSS px · 0.5초마다 다시 잰다 · 숨어 있으면 0) */
export function hudBottom(): number {
  const now = performance.now();
  if (now - hbT > 500) {
    hbT = now;
    const el = document.getElementById('hud');
    const r = el && !el.hidden ? el.getBoundingClientRect() : null;
    hb = r && r.height > 0 ? r.bottom : 0;
  }
  return hb;
}
/** 보이는 띠: 위 · 아래 여백 (휴대폰은 아래 모서리의 이동 패드 · 공격 단추 높이만큼 비운다) */
export function viewBand(vw: number, vh: number): { top: number; bot: number } {
  const phone = Math.min(vw, vh) < 600;
  return { top: hudBottom() + 6, bot: phone ? 190 : 24 };
}
/** 한 축: 방이 띠보다 작으면 가운데, 크면 목표를 따라가되 방 밖은 보이지 않게 (lo~hi: 방, span: 띠 길이 / 배율) */
export function followIn(lo: number, hi: number, p: number, span: number) {
  return hi - lo <= span ? (lo + hi) / 2 : Math.max(lo + span / 2, Math.min(hi - span / 2, p));
}
