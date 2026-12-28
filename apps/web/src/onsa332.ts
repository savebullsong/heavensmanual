// 332차 온사: 어비스의 사도 · 13층 아래의 군단장. 13층과 24층 사이를 떠돈다 (열린 층까지만 — 층이 열릴수록 길이 길어진다)
// 어느 층에 있는지는 시각이 정한다 (모두에게 같다). 몸은 저마다의 것 — 나를 지켜보는 온사는 나만의 온사다.
import { OPEN_FLOORS } from './hell.ts';
import type { Look } from './character.ts';

const SLOT = 12 * 60e3, TOP = 13, BOTTOM = 24;
/** 지금 온사가 걷는 층 — 12분마다 한 층을 오르내린다 (끝에 닿으면 돌아선다) */
export function onsaFloor(now = Date.now()): number {
  const n = Math.min(BOTTOM, OPEN_FLOORS) - TOP + 1; if (n <= 1) return TOP;
  const per = (n - 1) * 2, k = Math.floor(now / SLOT) % per; return TOP + (k < n ? k : per - k);
}
export const ONSA_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'onsa', cols: { 1: '#c8a088', 2: '#3a2a22', 3: '#4a3a2a', 4: '#3a2c24', 5: '#3a2a1e', 6: '#0a0808', 7: '#8a765c', 9: '#7a684e', 10: '#b0a48e', 11: '#0a0808', 12: '#0a0808', 13: '#6a4a2a', 14: '#c8ccd0', 15: '#0c0a0c' } };
export const MORA_LOOK: Look = { sex: 'f', build: 0, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mora', cols: { 1: '#d8b088', 2: '#8a8884', 3: '#4a5262', 4: '#44464e', 5: '#2a282a', 6: '#1a1210', 7: '#c8b48a', 9: '#a8926a', 10: '#e8dcc0', 11: '#8a4a3a', 12: '#1a1210', 13: '#8a7048', 14: '#8a8a88', 15: '#2a2a30' } };

/** 차려진 상: 낮은 소반 · 밥 한 그릇 · 국 한 그릇 · 나물 · 숟가락 (배율 3으로 그려 줄인다) */
export function drawMeal332(): HTMLCanvasElement {
  const K = 3, W = 58, H = 40, c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const g = c.getContext('2d')!; g.scale(K, K);
  const E = (x: number, y: number, rx: number, ry: number, f: string | CanvasGradient) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  E(29, 34, 24, 5, 'rgba(0,0,0,0.35)');
  g.fillStyle = '#3a2214'; for (const [x, y] of [[10, 24], [46, 24], [19, 28], [37, 28]] as const) { g.beginPath(); g.moveTo(x - 1.6, y); g.lineTo(x + 1.8, y); g.lineTo(x + 1.2, y + 9); g.lineTo(x - 1, y + 9); g.fill(); }
  E(29, 22.6, 24, 9.4, '#3e2415'); const wood = g.createLinearGradient(6, 12, 52, 30); wood.addColorStop(0, '#9a6236'); wood.addColorStop(0.5, '#7a4826'); wood.addColorStop(1, '#5a321a'); E(29, 20, 24, 9.4, wood);
  g.strokeStyle = 'rgba(40,20,10,0.5)'; g.lineWidth = 0.7; g.beginPath(); g.ellipse(29, 20, 21.4, 8, 0, 0, 7); g.stroke();
  const bowl = (x: number, y: number, r: number, body: string, lip: string, fill: string) => { E(x, y + r * 0.62, r * 0.7, r * 0.28, 'rgba(20,8,4,0.45)'); g.fillStyle = body; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r * 0.8, y + r * 0.8, x, y + r * 0.8); g.quadraticCurveTo(x + r * 0.8, y + r * 0.8, x + r, y); g.fill(); E(x, y, r, r * 0.42, lip); E(x, y, r * 0.82, r * 0.32, fill); };
  bowl(20, 17.5, 7, '#d8d2c4', '#f0ebe0', '#c8c0b0'); g.fillStyle = '#faf6ea'; g.beginPath(); g.ellipse(20, 16.4, 5.4, 4.2, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(190,180,150,0.7)'; for (const [x, y] of [[17, 15.4], [20, 13.6], [22.6, 15], [19, 16]] as const) g.fillRect(x, y, 1, 0.6); // 고봉밥
  bowl(36, 17.5, 7, '#4a4038', '#6a5c4e', '#8a5a30'); E(34.5, 17.2, 1.6, 0.7, '#4a7a3a'); E(38, 18, 1.4, 0.6, '#e8d8b8'); // 국
  bowl(28.5, 24, 4.2, '#c8c0b0', '#e8e2d4', '#5a7a3a');
  g.strokeStyle = '#c8b06a'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(44.6, 24.6); g.lineTo(48, 17.4); g.stroke(); E(44.2, 25.4, 1.7, 1.1, '#d8c27e');
  return c;
}
