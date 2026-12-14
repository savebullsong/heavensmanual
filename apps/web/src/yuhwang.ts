// 유황새 — 지옥의 우주새. 196차부터 우주새와 같은 몸(ujusae.ts build)을 그 층의 바위 빛 · 날씨에 맞춰 그린다
//   열기(재의 문턱 · 피의 시장 · 비명의 용광로)는 셔터 · 천 · 리벳 쇠판으로, 냉기(사슬의 감옥해 · 심연의 옥좌)는 서리 · 수정으로 창을 막는다
//   197차: 바닥 3×2 · 간판은 글자만 · 깊을수록(험할수록) 금이 가고 부서졌다 (ujusae.ts ruin · hellRuin)
import type { Building } from './zone.ts';
import type { TextLayer } from './textlayer.ts';
import { drawHellCosmic } from './ujusae.ts';

export function drawYuhwang(b: Building, floor: number, name: string): { canvas: HTMLCanvasElement; x: number; y: number; txt: TextLayer | null } {
  return drawHellCosmic(b, floor, name);
}
