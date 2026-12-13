import { artUrl } from './art.ts';
// 미리 구운 우주새 상점 안 (tools/sprite3d/shop.py): 방(낮·밤), 카운터, 앵무새 두 장면, 매달린 등
// 170차: 바닥에 홀로 선 진열대들 (과자 · 무기 유리장 · 탄약과 총 거치대 · 옷걸이 둘) — gy = 그 진열대가 놓인 가운데 줄(j)
import { Rectangle, Texture } from 'pixi.js';

export interface ShopPiece { tex: Texture; x: number; y: number; w: number; h: number }
/** gy = 진열대가 놓인 가운데 줄 j (i를 따라 놓인 것) · gx = 가운데 칸 i (184차: j를 따라 놓인 것 — 옷걸이) */
export interface ShopProp { piece: ShopPiece; gy: number; gx?: number }
export interface ShopKit { day: ShopPiece; night: ShopPiece; counter: ShopPiece; parrot: [ShopPiece, ShopPiece]; lamp: ShopPiece; props: ShopProp[] }
/** 170차: 진열대 이름 → 가운데 줄 j (shop.py 의 GONDOLA · VITRINE · ARMS · RACKS 와 같은 자리) */
const PROPS: [string, number, number?][] = [['shop-gondola', 2.525], ['shop-vitrine', 4.675], ['shop-arms', 6.55], ['shop-rack-a', 0, 3.3], ['shop-rack-b', 0, 3.3]]; // 184차: 옷걸이 둘은 북동-남서(j를 따라 · 가운데 i 3.3)

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
}

export const shopKitReady: Promise<ShopKit | null> = (async () => {
  try {
    const meta: Record<string, number[]> = await fetch(await artUrl('sprites/shop.json')).then((r) => r.json());
    const piece = async (name: string): Promise<ShopPiece> => {
      const im = await loadImg(await artUrl(`sprites/${name}.png`));
      const tex = Texture.from(im);
      tex.source.scaleMode = 'nearest';
      const [x, y, w, h] = meta[name];
      return { tex, x, y, w, h };
    };
    const [day, night, counter, p0, p1, lamp] = await Promise.all(['shop-room-day', 'shop-room-night', 'shop-counter', 'shop-parrot-0', 'shop-parrot-1', 'shop-lamp'].map(piece));
    // 진열대는 하나가 없어도 방은 연다 (없는 것만 빠진다)
    const props = (await Promise.all(PROPS.filter(([n]) => meta[n]).map(async ([n, gy, gx]) => { try { return { piece: await piece(n), gy, gx } as ShopProp; } catch { return null; } }))).filter((x): x is ShopProp => !!x);
    return { day, night, counter, parrot: [p0, p1], lamp, props };
  } catch {
    return null;
  }
})();

/** 카운터 그림을 32px 세로 띠로 자른다 (띠마다 사람과 앞뒤를 따로 맞춘다) */
export function counterStrips(c: ShopPiece): { tex: Texture; x: number; y: number; sx: number }[] {
  const out: { tex: Texture; x: number; y: number; sx: number }[] = [];
  for (let u = 0; u < c.w; u += 32) {
    const w = Math.min(32, c.w - u);
    out.push({ tex: new Texture({ source: c.tex.source, frame: new Rectangle(u, 0, w, c.h) }), x: c.x + u, y: c.y, sx: c.x + u + w / 2 });
  }
  return out;
}
