// 318차 간판 글씨 맞춤 — 간판 면의 한 칸은 가로로 32점이다. 비스듬한 길이(약 35.8점)로 세는 바람에 모든 도시의 간판에서 긴 이름이 판 밖으로 한 글자쯤 삐져나왔다.
export const SIGN_TILE = 32;
const TAIL = /[\s\-–·,&/|(]+$|\s+(?:of|the|and|de|du|des|del|la|le|les|el|los|y|et|&)$/i;
/** 판에 다 들어가지 않는 이름은 글자 중간이 아니라 낱말 사이에서 끊는다 ('GRANDE PHARMACIE BRÉV…' → 'GRANDE PHARMACIE'). 낱말로 끊을 데가 없으면 … — 네 글자(한글 · 한자 · 태국 글자는 두 글자)도 못 쓰면 빈칸 */
export function shortName(g: CanvasRenderingContext2D, text: string, room: number): string {
  const fits = (s: string) => g.measureText(s).width <= room;
  if (fits(text)) return text;
  const ws = text.split(/(?<=[\s,/·|(])/);
  for (let n = ws.length - 1; n >= 1; n--) {
    let s = ws.slice(0, n).join('').trim(); for (let q = 0; q < 3; q++) s = s.replace(TAIL, '').trim();
    if (s.length >= 3 && s.length >= Math.min(8, text.length * 0.3) && fits(s)) return s;
  }
  let s = text; while (s.length > 1 && !fits(s + '…')) s = s.slice(0, -1);
  return s.length >= 4 && fits(s + '…') ? s + '…' : /[\u0E00-\u0E7F\u3400-\u9FFF\uAC00-\uD7A3]/.test(s) && s.length >= 2 ? s + '…' : '';
}
