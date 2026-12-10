/**
 * 163차 방콕의 구관조 — 사람 몸(3D로 구운 묶음) 대신 손으로 그린 작은 새 한 묶음.
 * 사람과 같은 틀(CharSet)로 만들어 걷기 · 말 걸기 · 말풍선 · 이름표를 그대로 쓴다.
 * 윤기 나는 검은 깃(보랏빛 · 청록빛 광택) · 굵은 주황 부리(끝은 노랑) · 눈 뒤에서 목덜미로 이어진 노란 살갗 · 날개의 흰 띠 · 노란 다리
 */
import { Texture } from 'pixi.js';
import type { CharSet, Frame, Anim, Dir } from './sprites.ts';

/** 그림 배율 (세계 1px = 캔버스 D px) · 걷는 몸의 크기 배율 (말풍선 · 이름표 · 누르는 칸이 이 배율로 작아진다) */
const D = 4;
export const MYNA_SIZE = 0.4;
/** 새 그림의 세계 범위 (발끝 = 0,0 · 오른쪽을 본다) */
const X0 = -12, X1 = 14, Y0 = -19, Y1 = 1.5;

type Pose = { body: number; head: number; cock: number; legs: 'stand' | 'bend' | 'tuck'; open?: boolean; shadow: number };

function drawMyna(p: Pose, flip: boolean): HTMLCanvasElement {
  const cw = Math.round((X1 - X0) * D), ch = Math.round((Y1 - Y0) * D);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d')!;
  g.translate(flip ? cw : 0, 0); g.scale(flip ? -D : D, D); g.translate(-X0, -Y0);
  // 발밑 그림자 (뛰어오르면 작고 옅게)
  g.fillStyle = `rgba(0,0,0,${0.26 * p.shadow})`; g.beginPath(); g.ellipse(0, 0, 6.2 * (0.7 + 0.3 * p.shadow), 1.5, 0, 0, Math.PI * 2); g.fill();
  const by = p.body;
  // 다리 · 발가락 (노란 주황)
  g.strokeStyle = '#e8a02a'; g.lineCap = 'round'; g.lineWidth = 0.9;
  const leg = (hx: number, fx: number) => {
    if (p.legs === 'tuck') { g.beginPath(); g.moveTo(hx, by - 5); g.lineTo(hx - 1.4, by - 3.2); g.lineTo(hx + 0.4, by - 2.6); g.stroke(); return; }
    const ky = p.legs === 'bend' ? by - 2.4 : by - 2.6, kx = p.legs === 'bend' ? hx + 1.1 : hx + 0.3;
    g.beginPath(); g.moveTo(hx, by - 5); g.lineTo(kx, ky); g.lineTo(fx, 0); g.stroke();
    g.lineWidth = 0.7; g.beginPath(); g.moveTo(fx - 0.9, 0.1); g.lineTo(fx + 1.4, 0.15); g.moveTo(fx, 0); g.lineTo(fx + 0.6, -0.5); g.stroke(); g.lineWidth = 0.9;
  };
  leg(-1.3, -1.7); leg(1.5, 1.8);
  // 꼬리
  g.fillStyle = '#0b0b12';
  g.beginPath(); g.moveTo(-6.2, by - 8.4); g.lineTo(-11.2, by - 4.8); g.lineTo(-10.4, by - 3.4); g.lineTo(-5.2, by - 6.1); g.closePath(); g.fill();
  // 몸통 (검정 — 위쪽에 보랏빛 · 청록빛 광택)
  const bg = g.createLinearGradient(0, by - 14, 0, by - 4);
  bg.addColorStop(0, '#1d1830'); bg.addColorStop(0.45, '#0e0d16'); bg.addColorStop(1, '#08080c');
  g.fillStyle = bg; g.beginPath(); g.ellipse(-0.4, by - 8.5, 6.8, 4.7, -0.3, 0, Math.PI * 2); g.fill();
  // 목
  const hy = by + p.head;
  g.fillStyle = '#0d0c14'; g.beginPath(); g.moveTo(2.2, by - 11.2); g.lineTo(3.8, hy - 16.2); g.lineTo(7.8, hy - 12.8); g.lineTo(4.8, by - 8.8); g.closePath(); g.fill();
  // 접은 날개 · 흰 띠
  g.fillStyle = '#121120'; g.beginPath(); g.ellipse(-1.6, by - 8.4, 5.3, 2.7, -0.22, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(120,96,190,0.55)'; g.lineWidth = 0.45; g.beginPath(); g.ellipse(-1.6, by - 8.4, 5.3, 2.7, -0.22, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
  g.fillStyle = '#f2f1ea'; g.beginPath(); g.ellipse(0.9, by - 7.1, 1.5, 0.62, -0.2, 0, Math.PI * 2); g.fill();
  // 등의 광택
  g.strokeStyle = 'rgba(110,80,200,0.6)'; g.lineWidth = 0.7; g.beginPath(); g.ellipse(-0.4, by - 8.5, 6.2, 4.1, -0.3, Math.PI * 1.15, Math.PI * 1.62); g.stroke();
  g.strokeStyle = 'rgba(60,170,160,0.45)'; g.lineWidth = 0.5; g.beginPath(); g.ellipse(-0.4, by - 8.5, 5.6, 3.6, -0.3, Math.PI * 1.25, Math.PI * 1.5); g.stroke();
  // 머리 (갸웃하면 목 위를 축으로 기울인다)
  g.save();
  g.translate(4.6, hy - 11); g.rotate(p.cock); g.translate(-4.6, -(hy - 11));
  const hg = g.createRadialGradient(5.2, hy - 15, 0.5, 5.6, hy - 13.8, 3.6);
  hg.addColorStop(0, '#2a2440'); hg.addColorStop(1, '#09090e');
  g.fillStyle = hg; g.beginPath(); g.arc(5.6, hy - 13.8, 3.4, 0, Math.PI * 2); g.fill();
  // 노란 살갗: 눈 뒤에서 아래로 내려오는 초승달 · 목덜미의 작은 조각
  g.fillStyle = '#f6c21a';
  g.beginPath(); g.moveTo(5.6, hy - 15.5); g.quadraticCurveTo(3.4, hy - 14.6, 4.0, hy - 11.4); g.quadraticCurveTo(4.9, hy - 12.6, 5.0, hy - 13.6); g.quadraticCurveTo(5.4, hy - 14.6, 6.3, hy - 15.0); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(3.2, hy - 15.6); g.quadraticCurveTo(2.1, hy - 14.8, 2.5, hy - 13.2); g.quadraticCurveTo(3.1, hy - 14.2, 3.9, hy - 14.8); g.closePath(); g.fill();
  // 부리: 굵은 주황 · 끝은 노랑 (말할 땐 살짝 벌린다)
  const open = p.open ? 0.7 : 0;
  g.fillStyle = '#f0781e';
  g.beginPath(); g.moveTo(8.2, hy - 15.0); g.quadraticCurveTo(10.8, hy - 15.2, 12.6, hy - 13.6 - open); g.lineTo(8.4, hy - 13.2); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(8.4, hy - 13.2 + open * 0.3); g.lineTo(12.2, hy - 13.2 + open); g.quadraticCurveTo(10.4, hy - 12.2 + open, 8.4, hy - 12.4); g.closePath(); g.fill();
  g.fillStyle = '#f8cc48'; g.beginPath(); g.moveTo(11.0, hy - 14.4 - open * 0.6); g.lineTo(12.6, hy - 13.6 - open); g.lineTo(11.0, hy - 13.2); g.closePath(); g.fill();
  // 눈
  g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(7.0, hy - 14.6, 0.78, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(7.25, hy - 14.9, 0.26, 0, Math.PI * 2); g.fill();
  g.restore();
  return c;
}

let cached: CharSet | null = null;
/** 구관조 한 묶음 (서 있기 넷 · 깡충 걷기 넷 · 대각선 넷 방향) */
export function mynaCharSet(): CharSet {
  if (cached) return cached;
  const idle: Pose[] = [
    { body: 0, head: 0, cock: 0, legs: 'stand', shadow: 1 },
    { body: 0, head: 0, cock: 0, legs: 'stand', shadow: 1 },
    { body: 0, head: -0.2, cock: -0.24, legs: 'stand', shadow: 1 }, // 고개를 갸웃
    { body: 0, head: 0, cock: 0, legs: 'stand', open: true, shadow: 1 }, // 부리를 달싹
  ];
  const walk: Pose[] = [
    { body: 1.1, head: 0.4, cock: 0.06, legs: 'bend', shadow: 1 },
    { body: -2.6, head: -0.3, cock: -0.05, legs: 'tuck', shadow: 0.55 },
    { body: -1.0, head: 0, cock: 0, legs: 'stand', shadow: 0.8 },
    { body: 0, head: 0, cock: 0, legs: 'stand', shadow: 1 },
  ];
  const frames = new Map<string, Frame>();
  const k = 1 / (D * MYNA_SIZE);
  const ax = -X0 / (X1 - X0), ay = -Y0 / (Y1 - Y0);
  const put = (anim: Anim, list: Pose[]) => {
    for (const dir of ['se', 'sw', 'ne', 'nw'] as Dir[]) {
      const flip = dir === 'sw' || dir === 'nw';
      list.forEach((ps, i) => {
        const cv = drawMyna(ps, flip);
        const tex = Texture.from(cv); tex.source.scaleMode = 'linear';
        frames.set(`${anim}-${dir}-${i}`, { tex, ax: flip ? 1 - ax : ax, ay, w: cv.width, h: cv.height, k });
      });
    }
  };
  put('idle', idle); put('walk', walk);
  cached = { mode: 'm', attack: null, frames, counts: { idle: idle.length, walk: walk.length }, eight: false, masks: new Map() };
  return cached;
}
