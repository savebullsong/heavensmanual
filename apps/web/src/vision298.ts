/**
 * 298차 불타는 도시의 환영 — 처음 게임을 시작하거나 다시 태어나 우주새에서 걸어 나오면, 그 거리에서 보이는 모든 건물이 잠깐 화염에 휩싸였다가 곧바로 현실로 돌아온다.
 * - 처음 = 1초. 환생할수록 0.1초씩 늘어나 가장 길면 14.4초 (환생 134번부터)
 * - 그동안 몸은 멈춰 선다. 2.2초가 넘는 환영이면 무릎을 꿇고, 6초가 넘으면 몸을 웅크린다
 * - 환생이면 먼저 혼잣말 한마디 (천국에서 왔나 · 지옥에서 왔나에 따라) → 그 뒤에 환영
 * 불꽃 그림은 여기서 한 번 굽는다 (불 번짐 셈 — 세 모양 × 10장, 한 장의 큰 그림이라 가볍게 그린다)
 */
import type { Lang } from './i18n.ts';

export type VisFrom = 'first' | 'heaven' | 'hell';
export const VIS_MIN = 1, VIS_STEP = 0.1, VIS_MAX = 14.4;
/** 이번 생의 환영이 이어지는 초 (lives = 지금까지 환생한 수) */
export const visionSec = (lives: number) => Math.min(VIS_MAX, Math.round((VIS_MIN + VIS_STEP * Math.max(0, lives)) * 10) / 10);
/** 무릎을 꿇는 때 · 웅크리는 때 (초 — 없으면 서 있는다) */
export function visionPose(total: number): { kneel: number; curl: number } {
  return { kneel: total < 2.2 ? Infinity : Math.min(1.6, total * 0.3), curl: total < 6 ? Infinity : total * 0.55 };
}

export const FLAME_W = 26, FLAME_H = 48, FLAME_N = 10, FLAME_V = 3;
let sheet: HTMLCanvasElement | null = null;
/** 불꽃 한 벌: 가로 = 장면 10 · 세로 = 모양 3 (밑변 가운데가 불의 뿌리) */
export function flameSheet(): HTMLCanvasElement {
  if (sheet) return sheet;
  const c = document.createElement('canvas'); c.width = FLAME_W * FLAME_N; c.height = FLAME_H * FLAME_V;
  const g = c.getContext('2d')!, img = g.createImageData(c.width, c.height), px = img.data;
  // 재 → 검붉음 → 주황 → 노랑 → 흰빛
  const stops: [number, number, number, number, number][] = [[0, 40, 6, 4, 0], [5, 74, 10, 6, 70], [10, 140, 22, 8, 190], [17, 214, 62, 12, 245], [24, 246, 128, 24, 255], [30, 255, 196, 64, 255], [36, 255, 246, 200, 255]];
  const pal: [number, number, number, number][] = [];
  for (let h = 0; h <= 36; h++) { let k = 0; while (k < stops.length - 2 && h > stops[k + 1][0]) k++; const a = stops[k], b = stops[k + 1], t = (h - a[0]) / (b[0] - a[0]); pal.push([1, 2, 3, 4].map((q) => Math.round(a[q] + (b[q] - a[q]) * Math.min(1, Math.max(0, t)))) as [number, number, number, number]); }
  let seed = 298; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let v = 0; v < FLAME_V; v++) {
    const heat = new Uint8Array(FLAME_W * FLAME_H), half = [9, 7.5, 11][v], cool = [2.0, 1.7, 2.3][v];
    const step = () => {
      for (let x = 0; x < FLAME_W; x++) { const d = Math.abs(x + 0.5 - FLAME_W / 2); heat[(FLAME_H - 1) * FLAME_W + x] = d < half ? Math.round(36 - (d / half) * 7 - rnd() * 4) : 0; }
      for (let y = 0; y < FLAME_H - 1; y++) for (let x = 0; x < FLAME_W; x++) {
        const sx = Math.min(FLAME_W - 1, Math.max(0, x + (rnd() < 0.62 ? 0 : rnd() < 0.5 ? -1 : 1))), src = heat[(y + 1) * FLAME_W + sx], edge = Math.abs(x + 0.5 - FLAME_W / 2) / half; // 가장자리일수록 빨리 식어 끝이 뾰족해진다
        heat[y * FLAME_W + x] = Math.max(0, src - Math.floor(rnd() * cool * (0.7 + edge * 1.5) + 0.25));
      }
    };
    for (let k = 0; k < 70; k++) step();
    for (let f = 0; f < FLAME_N; f++) {
      step(); step();
      for (let y = 0; y < FLAME_H; y++) for (let x = 0; x < FLAME_W; x++) {
        const low = FLAME_H - 1 - y, keep = low >= 6 || Math.abs(x + 0.5 - FLAME_W / 2) < half * Math.sqrt(Math.max(0, 1 - ((6 - low) / 7) ** 2)); // 뿌리는 둥글게
        const [r, gr, b, a] = keep ? pal[heat[y * FLAME_W + x]] : [0, 0, 0, 0], o = ((v * FLAME_H + y) * c.width + f * FLAME_W + x) * 4;
        px[o] = r; px[o + 1] = gr; px[o + 2] = b; px[o + 3] = a;
      }
    }
  }
  g.putImageData(img, 0, 0);
  sheet = c;
  return c;
}
/** 화면 가장자리의 검붉은 그늘 (가운데는 비어 있다) */
export function visionVeil(): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 14, 64, 64, 92);
  r.addColorStop(0, 'rgba(70,8,0,0.06)'); r.addColorStop(0.55, 'rgba(60,6,0,0.24)'); r.addColorStop(1, 'rgba(18,0,0,0.88)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return c;
}

interface M298 {
  /** 천국에서 다시 태어났다 · 더울 때 · 추울 때 / 지옥에서 다시 태어났다 */
  heaven: string[]; hot: string[]; cold: string[]; hell: string[];
  /** 긴 환영에서 새어 나오는 말 */ pain: string[]; /** 돌아왔다 (환영이 3초를 넘었을 때만) */ back: string[];
  ropeSave: string; ropeLine: string[];
}
export const X298: Record<Lang, M298> = {
  ko: {
    heaven: ['어디로 가야 하지.', '배가 고프다.', '보통 게임에선 떨어지면 죽는데, 나는 떨어지면 살아나는 게임을 하는 것 같다.', '아무튼 돈을 벌어서 밥을 먹자.', '발밑이 딱딱하다. 구름이 아니라서 다행이다.', '여기선 아무도 내 이름을 부르지 않는다.', '몸이 무겁다. 이 무게가 그리웠던 것도 같다.', '방금까지 누가 손을 잡아 주고 있었는데.'],
    hot: ['더워 죽겠다.'], cold: ['너무 춥다.'],
    hell: ['누구의 돈을 훔칠까.', '누구를 주님 곁으로 보낼까.', '이 고통이 익숙하다. 고통이 없던 공간이 없었으니까.', '기억은 흐릿하고, 내가 누구인지도 모르겠다.', '주먹이 먼저 쥐어진다. 이유는 모르겠다.', '하늘이 파랗다. 믿기지 않아서 한참 봤다.', '아무도 비명을 지르지 않는다. 오히려 불안하다.', '타는 냄새가 안 난다. 그게 이상하다.'],
    pain: ['(…뜨겁다.)', '(또 이 냄새다.)', '(누가 저기 안에 있다.)', '(그만. 이제 그만.)', '(내가 그랬나?)', '(셀 수 없이 본 것 같다.)', '(눈을 감아도 보인다.)'],
    back: ['…아무 일도 없었다.', '…방금 뭐였지.', '다들 아무렇지 않게 걷고 있다.', '손바닥에 아직 열기가 남아 있다.'],
    ropeSave: '밧줄이 추락을 막았다 (밧줄 1개를 썼다)', ropeLine: ['(줄이 팽팽해진다. 난간에 묶어 둔 매듭이 버텼다.)', '(허리에 감은 밧줄이 살을 파고든다. 살았다.)', '(발밑이 비었다가, 멈췄다. 밧줄을 산 내가 고맙다.)'],
  },
  th: {
    heaven: ['ต้องไปทางไหนนะ', 'หิวจัง', 'เกมทั่วไปตกลงมาก็ตาย แต่เหมือนเราเล่นเกมที่ตกลงมาแล้วฟื้น', 'เอาเถอะ หาเงินแล้วกินข้าวก่อน', 'พื้นแข็งดี โชคดีที่ไม่ใช่ก้อนเมฆ', 'ที่นี่ไม่มีใครเรียกชื่อเราเลย', 'ตัวหนักจัง เหมือนจะเคยคิดถึงน้ำหนักนี้', 'เมื่อกี้ยังมีใครจับมือเราอยู่แท้ ๆ'],
    hot: ['ร้อนจะตายอยู่แล้ว'], cold: ['หนาวเกินไปแล้ว'],
    hell: ['จะขโมยเงินใครดี', 'จะส่งใครไปอยู่กับพระเจ้าดี', 'ความเจ็บนี้คุ้นเคยดี เพราะไม่เคยมีที่ไหนที่ไม่เจ็บ', 'ความทรงจำเลือนราง ไม่รู้ด้วยซ้ำว่าตัวเองเป็นใคร', 'กำปั้นมันกำขึ้นมาเอง ไม่รู้เพราะอะไร', 'ฟ้าเป็นสีฟ้า ไม่อยากเชื่อเลยยืนมองอยู่นาน', 'ไม่มีใครกรีดร้องเลย ยิ่งน่ากังวล', 'ไม่มีกลิ่นไหม้ นั่นแหละที่แปลก'],
    pain: ['(…ร้อน)', '(กลิ่นนี้อีกแล้ว)', '(มีคนอยู่ข้างในนั้น)', '(พอ พอได้แล้ว)', '(หรือว่าเราเป็นคนทำ)', '(เหมือนเคยเห็นมานับไม่ถ้วน)', '(หลับตาก็ยังเห็น)'],
    back: ['…ไม่มีอะไรเกิดขึ้น', '…เมื่อกี้มันอะไรกัน', 'ทุกคนเดินกันเหมือนไม่มีอะไร', 'ฝ่ามือยังร้อนอยู่เลย'],
    ropeSave: 'เชือกช่วยไม่ให้ตกลงไป (ใช้เชือก 1 เส้น)', ropeLine: ['(เชือกตึงเปรี๊ยะ ปมที่ผูกกับราวยังทนไหว)', '(เชือกที่พันเอวบาดเข้าเนื้อ รอดแล้ว)', '(ใต้เท้าว่างเปล่า แล้วก็หยุด ขอบคุณตัวเองที่ซื้อเชือกไว้)'],
  },
  en: {
    heaven: ['Where am I supposed to go?', "I'm hungry.", 'In most games you fall and die. I seem to be playing one where you fall and come back.', "Anyway. Let's earn some money and eat.", "The ground is hard. Good. It isn't cloud.", 'Nobody here calls my name.', 'My body is heavy. I think I missed this weight.', 'Someone was holding my hand just a moment ago.'],
    hot: ['This heat is killing me.'], cold: ["It's freezing."],
    hell: ['Whose money should I steal?', 'Who should I send to the Lord?', 'I know this pain. There was never a place without it.', "My memory is hazy. I don't even know who I am.", "My fists close on their own. I don't know why.", 'The sky is blue. I stared at it for a while, not believing it.', 'Nobody is screaming. That worries me more.', "I can't smell anything burning. That's what's strange."],
    pain: ['(…Hot.)', '(That smell again.)', '(Someone is still in there.)', '(Stop. Please stop.)', '(Did I do this?)', '(I have seen this too many times to count.)', '(I still see it with my eyes shut.)'],
    back: ['…Nothing happened.', '…What was that?', 'Everyone keeps walking as if nothing happened.', 'My palms are still hot.'],
    ropeSave: 'The rope broke your fall (1 rope used)', ropeLine: ['(The line snaps tight. The knot on the railing held.)', '(The rope around your waist bites in. You are alive.)', '(Nothing under your feet, then a stop. You thank yourself for buying rope.)'],
  },
};
