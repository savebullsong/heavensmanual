/**
 * 162차 파리 거리의 손그림 — 방송 마이크 · 어깨 카메라 · 사진기 · 이젤 · 접이 의자 (사람 곁에 붙여 그린다)
 */
import type { Graphics } from 'pixi.js';

/** 방송 마이크: 검은 손잡이 · 둥근 바람막이 · 방송국 네모 깃 (이름 없이 색만) */
export function drawMic(g: Graphics) {
  g.rect(-0.7, -1, 1.4, 8).fill(0x16161a);
  g.rect(-2.1, 0.6, 4.2, 3.2).fill(0xb82c2a);
  g.rect(-1.2, 1.5, 2.4, 1.2).fill(0xf2efe6);
  g.circle(0, -2.2, 2.4).fill(0x2a2b30);
  g.circle(-0.7, -2.9, 0.8).fill(0x45464c);
}

/** 어깨에 얹는 방송 카메라 (오른쪽이 렌즈 — 왼쪽을 볼 때는 뒤집는다) */
export function drawShoulderCam(g: Graphics) {
  g.roundRect(-7, -4, 13, 8, 1.6).fill(0x2c2e33);
  g.rect(-7, -1, 13, 1).fill(0x3c3f46);
  g.rect(6, -3, 4, 6).fill(0x18181c);          // 렌즈 통
  g.rect(9.4, -3.6, 1.6, 7.2).fill(0x0e0e10);   // 렌즈 후드
  g.circle(8.6, 0, 1.3).fill(0x3a5a7a);         // 유리 빛
  g.roundRect(-4, -7.5, 8, 2.2, 1).fill(0x1c1d21); // 손잡이
  g.rect(-3.2, -5.6, 1, 1.8).fill(0x1c1d21); g.rect(2.2, -5.6, 1, 1.8).fill(0x1c1d21);
  g.rect(-6.4, -6.2, 3.2, 2.6).fill(0x111114);  // 뷰파인더
  g.circle(-5.6, -2.4, 0.8).fill(0xe2322e);     // 녹화 불
}

/** 사진기 (몸통 · 렌즈 · 플래시 다리) — 오른쪽이 렌즈 */
export function drawCamera(g: Graphics) {
  g.roundRect(-3.6, -2.6, 7, 5.2, 1).fill(0x1a1a1e);
  g.rect(-2.6, -4, 3, 1.6).fill(0x1a1a1e);
  g.rect(3.2, -2, 3.2, 4).fill(0x101012);
  g.circle(5.6, 0, 1.3).fill(0x4a6a8a);
  g.rect(-3.6, -0.6, 7, 0.8).fill(0x2e2e34);
}

/** 이젤: 세 다리 · 받침 · 종이 (sketch: 목탄 밑그림 / painted: 다 그린 초상화) */
export function drawEasel(g: Graphics, kind: 'sketch' | 'painted') {
  const wood = 0x8a5a32, dark = 0x5e3a1e;
  g.moveTo(0, -36).lineTo(0, -2).stroke({ color: dark, width: 1.6 });
  g.moveTo(-1.5, -40).lineTo(-8, 0).stroke({ color: wood, width: 1.8 });
  g.moveTo(1.5, -40).lineTo(8, 0).stroke({ color: wood, width: 1.8 });
  g.rect(-10, -18, 20, 2).fill(wood);
  g.rect(-9, -40, 18, 22).fill(0xd6c9ac);
  g.rect(-8.2, -39.2, 16.4, 20.4).fill(0xf4ecda);
  if (kind === 'sketch') {
    g.ellipse(0, -29.5, 4.6, 5.8).stroke({ color: 0x3a332e, width: 0.8 });
    g.moveTo(-4.8, -31).quadraticCurveTo(-3.5, -37.5, 0.5, -36.2).quadraticCurveTo(4.6, -35.6, 4.9, -30).stroke({ color: 0x2a2420, width: 1.1 });
    g.rect(-2.2, -30.4, 1.2, 0.6).fill(0x2a2420); g.rect(1.0, -30.4, 1.2, 0.6).fill(0x2a2420);
    g.moveTo(-1.2, -26.6).quadraticCurveTo(0, -25.8, 1.2, -26.6).stroke({ color: 0x3a332e, width: 0.6 });
    g.moveTo(-3.5, -24).lineTo(-6, -20).stroke({ color: 0x5a524c, width: 0.6 }); g.moveTo(3.5, -24).lineTo(6, -20).stroke({ color: 0x5a524c, width: 0.6 });
  } else {
    g.rect(-8.2, -39.2, 16.4, 20.4).fill(0xa9bccd);
    g.ellipse(0, -25, 6.5, 6).fill(0x3a4a5e);          // 어깨 (짙은 옷)
    g.ellipse(0, -30, 3.8, 4.8).fill(0xe0b694);         // 얼굴
    g.moveTo(-4, -30.5).quadraticCurveTo(-3.6, -37.4, 0.4, -35.8).quadraticCurveTo(4.4, -35.2, 4.2, -29).quadraticCurveTo(3, -33.6, -1.8, -33.4).closePath().fill(0x5a3a26);
    g.rect(-1.8, -30.6, 1, 0.6).fill(0x2a1e18); g.rect(0.9, -30.6, 1, 0.6).fill(0x2a1e18);
    g.rect(-0.8, -27.4, 1.6, 0.5).fill(0xb05a4a);
  }
}

/** 접이 의자 (앉은 사람 아래) */
export function drawStool(g: Graphics) {
  g.moveTo(-4, 0).lineTo(3.5, -8).stroke({ color: 0x4a3a2a, width: 1.3 });
  g.moveTo(4, 0).lineTo(-3.5, -8).stroke({ color: 0x4a3a2a, width: 1.3 });
  g.rect(-4.6, -9.4, 9.2, 2).fill(0x8a2a2a);
}
