/** 323차 지옥 바닥을 화면 밖 줄기에서 찍는다 — 셈은 hellground.ts 하나 (화면 줄기와 같은 그림) */
import { groundBox, groundRows, type GroundIn } from './hellground.ts';

const me = self as unknown as { onmessage: ((e: MessageEvent<{ id: number; q: GroundIn }>) => void) | null; postMessage(m: unknown, t?: Transferable[]): void };
me.onmessage = (e) => {
  const { id, q } = e.data;
  void (async () => {
    const { W, H } = groundBox(q), im = new ImageData(W, H), row = groundRows(q, im.data as unknown as Uint8ClampedArray);
    for (let py = 0; py < H; py++) row(py);
    // 곧바로 그래픽 칩에 올릴 수 있는 그림으로 넘긴다 (못 만드는 브라우저는 점 그대로)
    let bmp: ImageBitmap | null = null;
    try { if (typeof createImageBitmap === 'function') bmp = await createImageBitmap(im); } catch { bmp = null; }
    if (bmp) me.postMessage({ id, bmp }, [bmp]); else me.postMessage({ id, buf: im.data.buffer }, [im.data.buffer]);
  })().catch(() => me.postMessage({ id, err: 1 }));
};
