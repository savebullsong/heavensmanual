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
  const phone = Math.min(vw, vh) < 600, land = vw > vh * 1.2;
  return { top: hudBottom() + 6, bot: phone && !land ? 190 : phone ? 36 : 24 }; // 219차: 가로 휴대폰은 패드 · 단추가 양 모서리에 있어 가운데 아래가 비어 있다 — 190을 비우면 방이 위로 몰리고 아래가 텅 빈 검은 화면이었다
}
/** 한 축: 방이 띠보다 작으면 가운데, 크면 목표를 따라가되 방 밖은 보이지 않게 (lo~hi: 방, span: 띠 길이 / 배율) */
export function followIn(lo: number, hi: number, p: number, span: number) {
  return hi - lo <= span ? (lo + hi) / 2 : Math.max(lo + span / 2, Math.min(hi - span / 2, p));
}

// 195차: 휴대폰 실내 '방 전체' 단추 — 누르고 있는 동안(짧게 누르면 3초) 방 전체가 띠 안에 들어오게 물러선다
export const peek = { want: false, k: 0, /** 가게 안 · 건물 안 — 방이 띠보다 커서 단추가 쓸모 있는가 */ shop: false, room: false };
let peekT = 0;
/** 물러서는 정도 (0 = 평소 · 1 = 방 전체) — 카메라가 프레임마다 부른다 (같은 프레임에 두 번 불러도 한 번만 움직인다) */
export function peekK(): number {
  const now = performance.now(), dt = Math.min(0.1, Math.max(0, (now - peekT) / 1000));
  peekT = now;
  const to = peek.want ? 1 : 0;
  peek.k += (to - peek.k) * Math.min(1, dt * 9);
  if (Math.abs(to - peek.k) < 0.004) peek.k = to;
  return peek.k;
}
/** 방 전체가 띠에 들어가는 배율 (가장자리 4% 여유) */
export function fitZoom(roomW: number, roomH: number, vw: number, bandH: number): number {
  const phone = typeof innerWidth === 'number' && Math.min(innerWidth, innerHeight) < 600, k = phone ? 0.86 : 0.96; // 219차: 휴대폰은 여백을 더 (방 전체가 화면에 꽉 차 커 보이던 것)
  return Math.min((vw * k) / Math.max(1, roomW), (bandH * k) / Math.max(1, roomH));
}
