/**
 * 320차 그림이 메모리에 끝없이 남던 것.
 * 그림 라이브러리(Pixi)는 Texture.from(캔버스)로 만든 것을 이름표 붙은 보관함에 영영 넣어 두고, 캔버스에서 온 그림은 화면에서 사라져도 스스로 내리지 않는다.
 * 그래서 손으로 부수지 않은 것(가게 간판 글씨 · 방 배경 · 가구 · 건물 조각)이 건물을 드나들 때마다 몸 쪽 · GPU 쪽에 한 벌씩 그대로 쌓였다.
 *  - 보관함을 '아무도 안 쓰면 함께 사라지는' 것으로 바꾸고 (같은 캔버스를 두 번 부르면 같은 그림이 나오는 약속은 그대로)
 *  - 캔버스 그림도 한동안 그려지지 않으면 GPU에서 내리게 한다 (다시 보이면 캔버스에서 다시 올라간다 — 원본이 없는 RenderTexture는 건드리지 않는다)
 * main.ts 맨 앞에서 부른다 (다른 파일이 그림을 만들기 전에).
 */
import { Texture } from 'pixi.js';

const weak = new WeakMap<object, Texture>();
const from0 = Texture.from;
const isPic = (r: unknown): r is object => (typeof HTMLCanvasElement !== 'undefined' && r instanceof HTMLCanvasElement) || (typeof OffscreenCanvas !== 'undefined' && r instanceof OffscreenCanvas)
  || (typeof ImageBitmap !== 'undefined' && r instanceof ImageBitmap) || (typeof HTMLImageElement !== 'undefined' && r instanceof HTMLImageElement);

Texture.from = ((id: Parameters<typeof from0>[0], skipCache = false) => {
  if (!isPic(id)) return from0(id, skipCache);
  if (!skipCache) { const t = weak.get(id); if (t && !t.destroyed && t.source && !t.source.destroyed) return t; }
  const t = from0(id, true);
  t.source.autoGarbageCollect = true;
  if (!skipCache) weak.set(id, t);
  return t;
}) as typeof from0;

/** 그림을 GPU에서 내리는 때: 30초 동안 안 그려지면 · 10초마다 살핀다 (기본은 1분 · 30초 — 휴대전화에는 길었다) */
export const TEX_GC = { gcMaxUnusedTime: 30_000, gcFrequency: 10_000 };
