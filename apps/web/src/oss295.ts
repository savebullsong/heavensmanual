/**
 * 295차 — 도시 인스턴스 4: 파리 '이름 없는 자들의 납골당'
 *   샹젤리제 뒤편, 간판을 떼어 낸 술 창고. 환기구에서 여름에도 찬 바람이 올라온다 — 그 아래로 지도에 없는 납골당이 이어진다.
 *   지하 1층 닫힌 술 창고(도굴꾼들이 뼈를 달아 판다) → 지하 2층 뼈의 회랑 → 지하 3층 이름 없는 자들의 홀.
 *   규칙 — 촛대: 어둠 속에서 쓰러진 유골은 얼마 뒤 다시 일어선다. 촛대 곁(OSS_LIGHT칸)에서 쓰러지면 눕는다. 촛대에 다가서면 불이 붙고, 그 둘레에 흩어져 있던 유골도 함께 눕는다.
 *     층의 촛대를 다 켜면 그 층에서는 아무도 다시 일어서지 않는다. (다시 일어선 유골은 경험치 · 돈을 주지 않는다)
 *   끝 — 이름 돌려주기: 층마다 하나씩 남은 자취 셋(벽에 긁은 글 · 회랑의 석판 · 해골 자신)을 읽고, 뼈 수집가가 품고 다니던 명부에서 이름 없는 해골의 이름을 찾는다.
 *     넷 중 하나 (둘씩 자취가 겹쳐 셋을 다 읽어야 하나로 좁혀진다). 맞히면 선업 0.2와 사례금 · 틀릴 때마다 유골이 일어서고 사례금이 반으로.
 *     명부를 팔아 버릴 수도 있다 (돈은 많지만 악업). 하루 한 번 · 이름은 날마다 다르다.
 */
import type { Lang } from './i18n.ts';
import type { Look } from './character.ts';
import type { Furn } from './zone.ts';
import type { FCtx } from './furn120.ts';
import type { CiDef, CiFoeDef, CiMark, CiMob, CiPlan, CiTx, CiWallCtx } from './cityinst.ts';
import { MONSTERS, type MonsterDef } from './hell.ts';

export const OSS_ID = 'parisOssuary';
export const OSS_ZONE = 'paris-champs';
/** 촛대 빛이 닿는 칸 · 어둠 속 유골이 다시 일어서는 데 걸리는 초 (사이 무작위) · 일어설 때의 체력 몫 */
export const OSS_LIGHT = 6.5, OSS_RISE: [number, number] = [11, 17], OSS_RISE_HP = 0.65;
/** 이름을 돌려준 사례금 (방콕 바트 값 — 유로로 보인다) · 틀릴 때마다 반 · 명부를 팔아넘긴 값 */
export const OSS_PAY = 18_000, OSS_SELL = 34_000;
/** 틀렸을 때 해골 둘레에서 일어서는 수 */
export const OSS_WRONG_RISE = 5;

type L3 = Record<Lang, string>;
const L = (ko: string, th: string, en: string): L3 => ({ ko, th, en });
function bones(key: string, name: L3, hp: number, dmg: [number, number], extra: Partial<MonsterDef> = {}): MonsterDef {
  const b = MONSTERS.bonewalker;
  return { ...b, key, name, hp, dmg, notes: [0, 0], ghost: false, meek: false, swarm: undefined, ...extra, cols: { ...(b.cols ?? {}), 6: '#a8d8ff', 12: '#a8d8ff', ...(extra.cols ?? {}) } };
}
const SKEL = bones('osSkel', L('이름 없는 유골', 'โครงกระดูกไร้ชื่อ', 'Nameless bones'), 360, [12, 18], { skin: '#d8d0bc', cloth: '#4a4238', speed: 1.08, notice: 6 });
const OLD = bones('osOld', L('묵은 유골', 'โครงกระดูกเก่าแก่', 'Old bones'), 620, [16, 24], { skin: '#a89a7c', cloth: '#2e2a30', speed: 0.94, notice: 6.5, scale: 1.08 });
const BIG = bones('osBig', L('뼈 무더기', 'กองกระดูก', 'The heap'), 1150, [22, 32], { skin: '#c4b898', cloth: '#3a3226', speed: 0.8, notice: 6.5, scale: 1.28 });

export const OSS_FOES: Record<string, CiFoeDef> = {
  digger: { hp: 560, wp: 'shovel', look: 'digger', speed: 1, dmg: [14, 21], rate: 0.84 },
  porter: { hp: 640, wp: 'crowbar', look: 'porter', speed: 0.98, dmg: [15, 23], rate: 0.82, size: 1.04 },
  lampman: { hp: 480, wp: 'knife', look: 'lamp', speed: 1.12, dmg: [12, 18], rate: 0.64, armor: ['cap'] },
  sawman: { hp: 820, wp: 'cleaver', look: 'saw', speed: 1, dmg: [18, 27], rate: 0.8 },
  broker: { hp: 700, wp: 'pistol', look: 'broker', speed: 1, dmg: [18, 26], rate: 1.3 },
  auguste: { hp: 3600, wp: 'saber', look: 'auguste', speed: 1.02, dmg: [32, 46], rate: 0.8, size: 1.12 },
  skel: { hp: 360, wp: 'femur', look: '', speed: 1, dmg: [12, 18], rate: 0.8, mon: SKEL },
  old: { hp: 620, wp: 'femur', look: '', speed: 1, dmg: [16, 24], rate: 0.8, mon: OLD },
  big: { hp: 1150, wp: 'femur', look: '', speed: 1, dmg: [22, 32], rate: 0.9, mon: BIG },
};
/** 다시 일어서는 것들 */
export const ossBone = (key: string | undefined) => key === 'skel' || key === 'old' || key === 'big';

function plan(floor: number): CiPlan {
  const furn: Furn[] = [], marks: CiMark[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, k: string, v = 0) => furn.push({ i, j, w, d, h, kind: k, v });
  /** 촛대: 곁(1.7칸)에 다가서면 켜진다 */
  const C = (n: number, i: number, j: number) => { F(i, j, 1, 1, 30, 'osscandle', n); marks.push({ id: `c${n}`, i: i + 0.5, j: j + 0.5, r: 1.7 }); };
  const M = (pre: string, list: [string, number, number][]): CiMob[] => list.map(([key, i, j], n) => ({ id: `${pre}${n}`, key, i, j }));
  if (floor === 0) {
    // 지하 1층 닫힌 술 창고: 뒤 벽 커다란 술통 셋 · 먼지 앉은 병 선반 · 가운데 뼈를 다는 탁자(저울 · 금니 단지) · 손수레(천 밑의 뼈) · 자루 · 작은 통
    //   뒤 왼쪽 벽을 헐어 낸 구멍 — 납골당으로 내려가는 돌계단 · 그 옆 벽에 긁은 글
    const W = 24, H = 15;
    F(2, 1, 3, 2, 1, 'ossstair', 1);
    F(5, 1, 2, 1, 40, 'hangscratch');
    F(8, 1, 2, 2, 40, 'osscask', 0); F(11, 1, 2, 2, 40, 'osscask', 1); F(14, 1, 2, 2, 40, 'osscask', 2);
    F(17, 1, 3, 1, 58, 'wineshelf'); F(20, 1, 3, 1, 58, 'wineshelf');
    F(14, 6, 3, 1, 20, 'ossdesk');
    F(7, 7, 2, 1, 20, 'osscart');
    F(4, 9, 1, 1, 12, 'osssack', 0); F(20, 12, 1, 1, 12, 'osssack', 1); F(17, 9, 1, 1, 12, 'osssack', 2);
    F(22, 5, 1, 1, 18, 'osskeg', 0); F(22, 6, 1, 1, 18, 'osskeg', 1); F(1, 7, 1, 1, 18, 'osskeg', 2); F(1, 13, 1, 1, 18, 'osskeg', 3);
    C(0, 9, 11); C(1, 19, 9); C(2, 6, 5);
    marks.push({ id: 'p0', i: 6, j: 2.4, r: 1.1 });
    return { W, H, floor: 'osscellar', wall: '#6e6658', trim: '#4a3a2a', furn, marks, up: { i: 3, j: 2 }, exit: { i: 12, j: 13 },
      fromBelow: { i: 12, j: 12 }, fromAbove: { i: 4, j: 4 },
      mobs: M('o0', [
        ['porter', 10, 5], ['digger', 13, 4], ['digger', 17, 4], ['sawman', 15, 7], ['lampman', 18, 6], ['broker', 20, 3],
        ['porter', 21, 8], ['digger', 22, 11], ['digger', 18, 13], ['lampman', 11, 3], ['porter', 2, 11], ['skel', 2, 13], ['skel', 21, 13],
      ]) };
  }
  if (floor === 1) {
    // 지하 2층 뼈의 회랑: 두개골 줄과 넓적다리뼈 마구리를 쌓은 벽이 길을 접는다 · 뼈로 감싼 기둥 · 천장에서 떨어진 물웅덩이 · 석판 하나
    const W = 28, H = 16;
    F(23, 1, 4, 2, 96, 'ossstair', 0);
    F(2, 1, 3, 2, 1, 'ossstair', 1);
    F(20, 4, 1, 7, 46, 'osswall', 0); F(14, 1, 1, 6, 46, 'osswall', 1); F(14, 10, 1, 5, 46, 'osswall', 2); F(8, 4, 1, 7, 46, 'osswall', 3); F(22, 9, 4, 1, 46, 'osswall', 4); F(2, 9, 4, 1, 46, 'osswall', 5);
    F(17, 4, 1, 1, 66, 'osspillar', 0); F(17, 12, 1, 1, 66, 'osspillar', 1); F(11, 4, 1, 1, 66, 'osspillar', 2); F(11, 12, 1, 1, 66, 'osspillar', 3);
    F(16, 1, 2, 1, 44, 'hangplaque');
    F(18, 8, 2, 2, 1, 'osspuddle', 0); F(9, 8, 2, 2, 1, 'osspuddle', 1); F(24, 12, 2, 1, 1, 'osspuddle', 2);
    C(3, 24, 13); C(4, 17, 8); C(5, 11, 7); C(6, 5, 12);
    marks.push({ id: 'p1', i: 17, j: 2.4, r: 1.1 });
    return { W, H, floor: 'ossgravel', wall: '#5a5346', trim: '#3a3226', furn, marks, up: { i: 3, j: 2 }, exit: { i: 24, j: 3 },
      fromBelow: { i: 24, j: 5 }, fromAbove: { i: 4, j: 4 },
      mobs: M('o1', [
        ['skel', 17, 6], ['skel', 18, 10], ['skel', 16, 13], ['old', 16, 3], ['skel', 22, 12], ['skel', 26, 12], ['digger', 21, 13], ['skel', 12, 3],
        ['skel', 12, 9], ['old', 10, 13], ['skel', 10, 6], ['skel', 6, 10], ['skel', 2, 12], ['big', 4, 13], ['sawman', 12, 13], ['skel', 7, 13],
      ]) };
  }
  // 지하 3층 이름 없는 자들의 홀: 가운데 돌 원판 · 둘레 뼈 기둥 여섯 · 뒤 벽 앞 명부대(이름 없는 해골) · 왼쪽 뒤 수집가의 책상 · 뼈 벽 둘
  const W = 25, H = 18;
  F(20, 1, 4, 2, 96, 'ossstair', 0);
  F(9, 6, 7, 7, 1, 'osscircle');
  F(11, 3, 3, 1, 24, 'ossped');
  F(3, 3, 3, 1, 20, 'ossdesk', 1);
  F(7, 5, 1, 1, 66, 'osspillar', 0); F(17, 5, 1, 1, 66, 'osspillar', 1); F(7, 10, 1, 1, 66, 'osspillar', 2); F(17, 10, 1, 1, 66, 'osspillar', 3); F(7, 15, 1, 1, 66, 'osspillar', 4); F(17, 15, 1, 1, 66, 'osspillar', 5);
  F(1, 12, 4, 1, 46, 'osswall', 6); F(20, 12, 4, 1, 46, 'osswall', 7);
  F(1, 6, 1, 1, 12, 'osssack', 1); F(22, 15, 1, 1, 12, 'osssack', 0); F(2, 16, 1, 1, 18, 'osskeg', 1);
  C(7, 4, 8); C(8, 20, 9); C(9, 9, 14); C(10, 15, 14); C(11, 15, 4);
  marks.push({ id: 'skull', i: 12.5, j: 4.6, r: 1.1 });
  return { W, H, floor: 'osshall', wall: '#4e483e', trim: '#2e281e', furn, marks, exit: { i: 21, j: 3 },
    fromBelow: { i: 21, j: 5 },
    mobs: M('o2', [
      ['auguste', 12, 7], ['sawman', 9, 5], ['broker', 5, 5], ['sawman', 14, 8], ['skel', 10, 10], ['skel', 13, 11], ['skel', 5, 10], ['old', 18, 13],
      ['skel', 21, 14], ['skel', 12, 14], ['old', 10, 12], ['skel', 6, 15], ['skel', 3, 14], ['big', 13, 16], ['skel', 19, 16],
    ]) };
}

// ───────── 이름 없는 해골 (날마다 다른 셋의 자취) ─────────
/** 생업 여섯 · 떠난 날 넷 · 지녔던 것 여섯 — 자취(clue)는 돌려 말하고 명부(row)에는 그대로 적혀 있다 */
export interface OssTrait { row: L3; clue: L3 }
export const OSS_TRADE: OssTrait[] = [
  { row: L('세탁부', 'คนซักผ้า', 'laundress'), clue: L('손톱으로 긁은 글: “강물에 손을 담그지 않은 날이 없었다. 겨울에도.”', 'ข้อความที่ขูดด้วยเล็บ: “ไม่มีวันไหนที่ไม่ได้จุ่มมือลงแม่น้ำ แม้แต่ฤดูหนาว”', 'Scratched with a nail: “Not one day without my hands in the river. Not even in winter.”') },
  { row: L('등불지기', 'คนจุดโคมไฟ', 'lamplighter'), clue: L('손톱으로 긁은 글: “해가 지면 나의 하루가 시작됐다. 거리 끝까지, 하나씩.”', 'ข้อความที่ขูดด้วยเล็บ: “พอตะวันตก วันของฉันจึงเริ่ม ทีละดวง จนสุดถนน”', 'Scratched with a nail: “My day began at sunset. One by one, to the end of the street.”') },
  { row: L('물장수', 'คนขายน้ำ', 'water carrier'), clue: L('손톱으로 긁은 글: “양어깨에 통 하나씩. 여섯 층까지 몇 계단인지 나만 안다.”', 'ข้อความที่ขูดด้วยเล็บ: “ถังข้างละใบบนบ่า ขึ้นไปหกชั้นกี่ขั้น มีแต่ฉันที่รู้”', 'Scratched with a nail: “A pail on each shoulder. Only I know how many steps to the sixth floor.”') },
  { row: L('제본공', 'ช่างเย็บหนังสือ', 'bookbinder'), clue: L('손톱으로 긁은 글: “내가 꿰맨 것을 나는 읽지 못했다. 그래도 등은 늘 곧았다.”', 'ข้อความที่ขูดด้วยเล็บ: “สิ่งที่ฉันเย็บ ฉันอ่านไม่ออก แต่สันของมันตรงเสมอ”', 'Scratched with a nail: “I could not read what I sewed. But the spines were always straight.”') },
  { row: L('굴뚝 청소부', 'คนกวาดปล่องไฟ', 'chimney sweep'), clue: L('손톱으로 긁은 글: “나는 하늘을 네모나게만 보고 자랐다.”', 'ข้อความที่ขูดด้วยเล็บ: “ฉันโตมาโดยเห็นท้องฟ้าเป็นสี่เหลี่ยมเท่านั้น”', 'Scratched with a nail: “I grew up seeing the sky only as a square.”') },
  { row: L('가면 장인', 'ช่างทำหน้ากาก', 'mask maker'), clue: L('손톱으로 긁은 글: “내가 만든 얼굴이 나보다 많이 웃었다.”', 'ข้อความที่ขูดด้วยเล็บ: “ใบหน้าที่ฉันทำ หัวเราะบ่อยกว่าฉัน”', 'Scratched with a nail: “The faces I made laughed more than I did.”') },
];
export const OSS_DAY: OssTrait[] = [
  { row: L('첫눈 온 날', 'วันหิมะแรก', 'day of the first snow'), clue: L('석판의 남은 글: “…창틀이 하얘지던 아침, 숨도 하얬고, 이윽고 하얗지 않았다.”', 'อักษรที่เหลือบนแผ่นหิน: “…เช้าที่กรอบหน้าต่างขาวโพลน ลมหายใจก็ขาว แล้วก็ไม่ขาวอีก”', 'What is left on the slab: “…the morning the sills turned white, the breath was white too, and then it was not.”') },
  { row: L('강이 넘친 봄', 'ฤดูใบไม้ผลิที่น้ำท่วม', 'spring of the flood'), clue: L('석판의 남은 글: “…골목으로 강이 들어왔다. 신발이 먼저 떠올랐다.”', 'อักษรที่เหลือบนแผ่นหิน: “…แม่น้ำเข้ามาในตรอก รองเท้าลอยขึ้นก่อน”', 'What is left on the slab: “…the river came into the lane. The shoes floated first.”') },
  { row: L('종이 멎은 여름', 'ฤดูร้อนที่ระฆังหยุด', 'summer the bells stopped'), clue: L('석판의 남은 글: “…더위에 종지기마저 누웠다. 그날 몇 시였는지 아무도 모른다.”', 'อักษรที่เหลือบนแผ่นหิน: “…ร้อนจนคนตีระฆังก็ล้มลง ไม่มีใครรู้ว่าวันนั้นกี่โมง”', 'What is left on the slab: “…even the bell-ringer lay down in the heat. No one knows what hour it was.”') },
  { row: L('낙엽 쌓인 가을', 'ฤดูใบไม้ร่วงที่ใบไม้ท่วม', 'autumn of deep leaves'), clue: L('석판의 남은 글: “…쓸어도 쓸어도 문 앞이 노랬다. 그 밑에서 찾았다.”', 'อักษรที่เหลือบนแผ่นหิน: “…กวาดเท่าไรหน้าประตูก็ยังเหลือง พบอยู่ใต้นั้น”', 'What is left on the slab: “…sweep as they might, the doorstep stayed yellow. They found them underneath.”') },
];
export const OSS_KEEP: OssTrait[] = [
  { row: L('은 골무', 'ปลอกนิ้วเงิน', 'silver thimble'), clue: L('해골 곁의 손가락뼈 하나만 끝이 반들반들하다. 무언가를 평생 끼고 있었다.', 'กระดูกนิ้วข้าง ๆ มีอยู่ข้อเดียวที่ปลายเรียบวาว สวมอะไรบางอย่างไว้ทั้งชีวิต', 'One finger bone beside the skull is polished at the tip. Something was worn there for a lifetime.') },
  { row: L('말린 제비꽃', 'ดอกไวโอเล็ตแห้ง', 'dried violet'), clue: L('갈비뼈 사이에 보랏빛 가루가 한 줌 남아 있다. 가슴에 품고 있던 것.', 'ระหว่างซี่โครงมีผงสีม่วงเหลืออยู่หยิบมือ เคยกอดไว้แนบอก', 'A pinch of violet dust is left between the ribs. It was kept against the heart.') },
  { row: L('나팔 조각', 'ชิ้นส่วนแตร', 'piece of a horn'), clue: L('앞니에 둥글게 눌린 자국이 있다. 날마다 숨을 불어 넣던 자국.', 'ฟันหน้ามีรอยกดเป็นวงกลม รอยของลมหายใจที่เป่าเข้าไปทุกวัน', 'A round dent is worn into the front teeth. The mark of breath blown every day.') },
  { row: L('파란 유리구슬', 'ลูกแก้วสีฟ้า', 'blue glass marble'), clue: L('들여다보자 눈구멍 속에서 파란 빛이 한 번 구르고 멎는다.', 'พอก้มมอง แสงสีฟ้าก็กลิ้งอยู่ในเบ้าตาหนึ่งครั้งแล้วหยุด', 'As you lean in, something blue rolls once inside the eye socket and stops.') },
  { row: L('카드 한 장', 'ไพ่ใบเดียว', 'a single playing card'), clue: L('손뼈가 얇고 네모난 것을 쥔 모양 그대로 굳었다. 마지막까지 내지 않은 패.', 'กระดูกมือแข็งค้างในท่าถืออะไรบาง ๆ สี่เหลี่ยม ไพ่ที่ไม่ยอมลงจนวาระสุดท้าย', 'The hand bones froze around something thin and square. A card never played.') },
  { row: L('놋쇠 열쇠', 'กุญแจทองเหลือง', 'brass key'), clue: L('목뼈 둘레에 끈이 파고든 자국이 있다. 끝에 문 하나만큼 무거운 것이 달려 있었다.', 'รอบกระดูกคอมีรอยเชือกกดลึก ปลายเชือกเคยมีของที่หนักเท่าประตูหนึ่งบาน', 'A cord has worn a groove in the neck bones. Something as heavy as a door hung from it.') },
];
export const OSS_NAMES: L3[] = [
  L('마들렌', 'มาเดอแลน', 'Madeleine'), L('뤼시앵', 'ลูเซียง', 'Lucien'), L('오데트', 'โอแด็ต', 'Odette'), L('바질', 'บาซิล', 'Basile'), L('클레망스', 'เกลม็องส์', 'Clémence'), L('에밀', 'เอมิล', 'Émile'),
  L('조제핀', 'โฌเซฟีน', 'Joséphine'), L('가스파르', 'กัสปาร์', 'Gaspard'), L('로잘리', 'โรซาลี', 'Rosalie'), L('테오', 'เตโอ', 'Théo'), L('아델', 'อแดล', 'Adèle'), L('쥘', 'ฌูลส์', 'Jules'),
];
/** 오늘의 해골: 자취 셋과 명부의 네 줄 [이름, 생업, 떠난 날, 지녔던 것] — ok 가 참 */
export interface OssRiddle { day: string; ok: number; rows: [number, number, number, number][] }
export function ossRiddle(day: string, rnd: () => number = Math.random): OssRiddle {
  const r = (n: number) => Math.floor(rnd() * n), other = (n: number, not: number) => (not + 1 + r(n - 1)) % n;
  const a = r(OSS_TRADE.length), b = r(OSS_DAY.length), c = r(OSS_KEEP.length);
  const names: number[] = []; while (names.length < 4) { const k = r(OSS_NAMES.length); if (!names.includes(k)) names.push(k); }
  // 미끼 셋은 저마다 한 가지만 다르다 — 셋을 다 읽어야 하나가 남는다
  const rows: [number, number, number, number][] = [[names[0], a, b, c], [names[1], other(OSS_TRADE.length, a), b, c], [names[2], a, other(OSS_DAY.length, b), c], [names[3], a, b, other(OSS_KEEP.length, c)]];
  const order = [0, 1, 2, 3]; for (let k = 3; k > 0; k--) { const q = r(k + 1); [order[k], order[q]] = [order[q], order[k]]; }
  return { day, ok: order.indexOf(0), rows: order.map((k) => rows[k]) };
}
export const ossRow = (row: [number, number, number, number], l: Lang) => `${OSS_NAMES[row[0]][l]} — ${OSS_TRADE[row[1]].row[l]} · ${OSS_DAY[row[2]].row[l]} · ${OSS_KEEP[row[3]].row[l]}`;

// ───────── 글 ─────────
export interface TxOss extends CiTx {
  riseHint: string; candleOn: string[]; candleAll: string; rise: string[];
  noClue: [string, string]; bookGone: string; doneToday: string;
  open: string; ask: string; sell: string; later: string; clueHead: string;
  right: string[]; wrong: string[]; sold: string[]; soulLines: string[]; rightToast: string; wrongToast: string; soldToast: string;
}
const KO: TxOss = {
  bldg: '이름 없는 납골당', plate: 'CAVE FERMÉE', floors: ['지하 1층 술 창고', '지하 2층 뼈의 회랑', '지하 3층 둥근 홀'],
  find: [
    '(발밑 환기구에서 찬 바람이 올라온다. 젖은 돌 냄새, 그리고 촛농 냄새.)',
    '(간판을 떼어 낸 자국만 남은 술 창고. 닫힌 지 오래인데 문손잡이는 반들반들하다.)',
    '…자루를 멘 사내들이 이 문으로 들어가는 걸 봤다. 나올 때는 자루가 더 무거웠다.',
  ],
  findToast: '닫힌 술 창고 — 납골당으로 내려가는 문을 찾았다',
  locked: '간판을 떼어 낸 술 창고다. 문은 잠겨 있고, 안쪽에서 찬 기운이 샌다.',
  enterAsk: '닫힌 술 창고로 내려갈까? 아래에는 이름 없는 유골이 쌓여 있고, 그 뼈를 파내 파는 자들이 있다. 불을 켜지 않으면 쓰러진 유골이 다시 일어선다고 한다.',
  floorIn: [
    ['(술통에서는 술 냄새 대신 흙냄새가 난다.)', '저울 위에 이가 한 줌 올려져 있다. 누군가 값을 매기던 중이다.', '벽 한쪽을 헐어 냈다. 그 너머는 창고가 아니다.'],
    ['(벽이 전부 뼈다. 넓적다리뼈를 장작처럼 쌓고, 그 사이에 두개골을 한 줄씩 끼웠다.)', '발밑의 자갈이 자갈이 아닐지도 모른다는 생각이 든다.', '몇만 명일까. 아무도 이름을 적어 두지 않았다.'],
    ['(둥근 홀. 기둥마다 두개골이 바깥을 보고 있다. 누군가 올 것을 알고 있었다는 듯이.)', '명부대 위에 해골이 하나 놓여 있다. 이 홀에서 그것만 깨끗하다.', '촛농이 겹겹이 굳었다. 한때는 누군가 날마다 불을 켰다.'],
  ],
  title: { digger: '도굴꾼', porter: '짐꾼', lampman: '등잔잡이', sawman: '톱장이', broker: '뼈 중개인', auguste: '뼈 수집가 오귀스트', skel: '이름 없는 유골', old: '묵은 유골', big: '뼈 무더기' },
  bark: {
    digger: ['죽은 사람은 신고를 안 해.', '자루 하나에 사흘 치야. 비켜.', '(삽날로 돌바닥을 긁는다)', '여긴 우리가 먼저 팠어.', '무서우면 불이나 들고 있어.'],
    porter: ['허리가 끊어지겠네. 조상님들 무게가 보통이 아냐.', '너도 자루에 들어갈래?', '계단이 백마흔 개야. 다 나른다고.', '(쇠지렛대를 어깨에 멘다)'],
    lampman: ['불 꺼지면 다들 큰일 나. 진짜로.', '뒤에서 딸깍 소리 났지? 났다니까.', '빛 밖으로 나가지 마. 우리도 안 나가.', '(등잔 심지를 돋운다)'],
    sawman: ['통째로는 안 팔려. 나눠야 팔리지.', '금니부터 뺀다. 그게 순서야.', '산 뼈는 톱질 소리가 달라. 들려줄까?', '(톱날을 손가락으로 튕긴다)'],
    broker: ['예술가, 의사, 수집가. 사겠다는 사람은 늘 있어.', '두개골은 짝이 맞아야 값이 나가지.', '이름? 이름이 있으면 못 팔아.', '총알값은 네 뼈로 받겠다.'],
    auguste: ['이름을 아는 순간 그건 물건이 아니게 돼. 그러니 내가 명부를 갖고 있지.', '사만 구를 모았다. 마지막 한 자리가 비어 있었는데.', '저들은 불평하지 않아. 산 사람들보다 훨씬 점잖지.', '네 두개골은 이마가 좋군. 앞줄에 놓아 주마.', '불을 끄러 온 게 아니라면 내려오지 말았어야지.'],
    skel: ['(턱뼈가 딱딱 부딪는다)', '…내 이름… 뭐였더라…', '…추워… 문 좀… 닫아 줘…', '…거기… 내 자리야…', '(갈비뼈 사이로 바람이 샌다)', '…누가… 나를… 불렀나…'],
    old: ['…몇 번째… 겨울이지…', '(낡은 천 조각이 어깨에서 흘러내린다)', '…순서를… 지켜라… 뒤에… 서…', '…우리는… 이사를… 왔다… 밤마다… 수레로…'],
    big: ['(여러 개의 턱이 제각각 움직인다)', '…우리는… 우리는… 우리는…', '(뼈 부딪는 소리가 웃음처럼 들린다)', '…섞여서… 누군지… 모르겠어…'],
  },
  hurt: ['큭!', '이런 제기!', '등잔! 등잔 지켜!', '으악!'],
  spot: ['누구야, 불 비춰!', '산 사람이다!', '자루 내려놔, 손님이야!', '위에서 샜다!'],
  bossDown: '오귀스트가 쓰러졌다 — 외투 안쪽에서 두꺼운 명부가 떨어진다',
  resetNote: '납골당을 나왔다 — 30분이 지나면 도굴꾼도 유골도 다시 자리에 선다',
  floorClear: '이 층은 고요해졌다', floorLeft: '이 층에 {n} 남았다',
  riseHint: '어둠 속에서 쓰러진 유골은 다시 일어선다 — 촛대에 불을 켜면 눕는다',
  candleOn: ['촛대에 불이 붙는다. 가까운 뼈들이 달그락거리다 멎는다.', '심지가 오래 말라 있었다. 불꽃이 한 번 크게 숨을 쉰다.', '불빛이 번지자 두개골들의 그림자가 일제히 고개를 돌린다.', '촛농이 흐른다. 이 자리에 불이 켜진 게 얼마 만일까.'],
  candleAll: '이 층의 촛대를 모두 켰다 — 유골은 더 일어서지 않는다',
  rise: ['(뒤에서 뼈 맞춰지는 소리가 난다)', '(흩어진 뼈가 제자리를 찾아 굴러간다)'],
  noClue: ['지하 1층 벽에 긁힌 글을 아직 읽지 않았다.', '지하 2층 석판을 아직 읽지 않았다.'],
  bookGone: '명부대가 비어 있다. 누군가 명부를 품고 다닌다.',
  doneToday: '(해골 앞에 이름표가 놓여 있다. 촛불이 하나 타고 있다.)',
  open: '명부를 편다. 오늘 이 해골의 자리에 해당하는 줄은 넷이다.',
  ask: '이 사람의 이름은 무엇이었을까.', sell: '명부를 판다 (이름은 영영 사라진다)', later: '조금 더 살펴본다', clueHead: '지금까지 읽은 자취',
  right: ['({name}. 소리 내어 부르자 촛불들이 한꺼번에 곧게 선다.)', '(이름표에 이름을 적어 해골 앞에 놓는다. 이 홀에서 처음으로 이름이 생긴 사람이다.)'],
  wrong: ['({name}. 소리 내어 부른다. 아무 일도 없다. …그러다 기둥 뒤에서 뼈가 일어선다.)', '({name}. 그 이름은 다른 사람의 것이었다. 부르지 않은 이들이 대답한다.)'],
  sold: ['(명부를 외투에 넣는다. 사겠다는 사람의 연락처는 표지 안쪽에 적혀 있다.)', '(등 뒤에서 촛불이 하나 꺼진다. 돌아보지 않는다.)'],
  soulLines: ['…맞아요. 그게 내 이름이었어요.', '오래 불리지 않으면 자기도 잊어요. 고마워요.', '이제 줄을 서지 않아도 되겠네요.', '불은 켜 두고 가요. 다른 이들도 기다리니까.'],
  rightToast: '이름을 돌려줬다 — 사례 {p}', wrongToast: '그 이름이 아니다 — 유골이 일어선다', soldToast: '명부를 팔아넘겼다 — {p}',
};
const TH: TxOss = {
  bldg: 'สุสานกระดูกไร้ชื่อ', plate: 'CAVE FERMÉE', floors: ['ใต้ดิน 1 โกดังเหล้า', 'ใต้ดิน 2 ระเบียงกระดูก', 'ใต้ดิน 3 โถงกลม'],
  find: [
    '(ลมเย็นลอยขึ้นมาจากช่องระบายใต้เท้า กลิ่นหินเปียก แล้วก็กลิ่นเทียน)',
    '(โกดังเหล้าที่เหลือแต่รอยป้ายถูกถอด ปิดมานานแล้ว แต่ลูกบิดประตูยังเงาวับ)',
    '…เห็นพวกผู้ชายแบกกระสอบเข้าประตูนี้ ตอนออกมากระสอบหนักกว่าเดิม',
  ],
  findToast: 'โกดังเหล้าที่ปิดแล้ว — พบประตูลงสู่สุสานกระดูก',
  locked: 'โกดังเหล้าที่ถูกถอดป้าย ประตูล็อก และมีไอเย็นรั่วออกมาจากข้างใน',
  enterAsk: 'จะลงไปในโกดังเหล้าที่ปิดแล้วไหม ข้างล่างมีกระดูกไร้ชื่อกองอยู่ และมีคนขุดกระดูกนั้นไปขาย เขาว่าถ้าไม่จุดไฟ กระดูกที่ล้มแล้วจะลุกขึ้นมาใหม่',
  floorIn: [
    ['(ถังเหล้าไม่มีกลิ่นเหล้า มีแต่กลิ่นดิน)', 'บนตาชั่งมีฟันวางอยู่กำมือหนึ่ง ใครบางคนกำลังตีราคาค้างไว้', 'ผนังด้านหนึ่งถูกทุบออก ข้างหลังนั้นไม่ใช่โกดังแล้ว'],
    ['(ผนังทั้งหมดคือกระดูก กระดูกต้นขาซ้อนกันเหมือนฟืน คั่นด้วยกะโหลกทีละแถว)', 'เริ่มคิดว่ากรวดใต้เท้าอาจไม่ใช่กรวด', 'กี่หมื่นคนกันนะ ไม่มีใครจดชื่อไว้เลย'],
    ['(โถงกลม กะโหลกบนเสาทุกต้นหันออกมาข้างนอก ราวกับรู้ว่าจะมีคนมา)', 'บนแท่นทะเบียนมีกะโหลกวางอยู่หนึ่งใบ ในโถงนี้มีแค่ใบนั้นที่สะอาด', 'น้ำตาเทียนแข็งซ้อนกันเป็นชั้น เคยมีคนมาจุดไฟที่นี่ทุกวัน'],
  ],
  title: { digger: 'โจรขุดกระดูก', porter: 'คนแบกของ', lampman: 'คนถือตะเกียง', sawman: 'มือเลื่อย', broker: 'นายหน้าค้ากระดูก', auguste: 'นักสะสมกระดูก โอกุสต์', skel: 'โครงกระดูกไร้ชื่อ', old: 'โครงกระดูกเก่าแก่', big: 'กองกระดูก' },
  bark: {
    digger: ['คนตายไม่แจ้งความหรอก', 'กระสอบนี้ค่าแรงสามวัน หลบไป', '(เอาพลั่วขูดพื้นหิน)', 'ที่ตรงนี้พวกเราขุดก่อน', 'กลัวก็ถือไฟไว้เฉย ๆ'],
    porter: ['หลังจะหัก บรรพบุรุษหนักไม่ใช่เล่น', 'อยากลงกระสอบด้วยไหม', 'บันไดร้อยสี่สิบขั้น แบกเองทุกขั้น', '(พาดชะแลงบนบ่า)'],
    lampman: ['ไฟดับเมื่อไรซวยกันหมด พูดจริงนะ', 'ข้างหลังมีเสียงกึกใช่ไหม บอกแล้วว่ามี', 'อย่าออกไปนอกแสง พวกเรายังไม่ออกเลย', '(ไขไส้ตะเกียงขึ้น)'],
    sawman: ['ทั้งตัวขายไม่ออก ต้องแบ่งถึงขายได้', 'ถอนฟันทองก่อน นั่นคือลำดับ', 'กระดูกคนเป็นเสียงเลื่อยไม่เหมือนกัน อยากฟังไหม', '(ดีดใบเลื่อยด้วยนิ้ว)'],
    broker: ['ศิลปิน หมอ นักสะสม คนซื้อมีเสมอ', 'กะโหลกต้องครบคู่ถึงจะได้ราคา', 'ชื่อเหรอ ถ้ามีชื่อก็ขายไม่ได้สิ', 'ค่ากระสุนจะคิดเป็นกระดูกแก'],
    auguste: ['พอรู้ชื่อ มันก็ไม่ใช่สิ่งของอีกต่อไป ข้าถึงเก็บทะเบียนไว้เอง', 'ข้ารวบรวมไว้สี่หมื่นร่าง เหลือที่ว่างอยู่ที่สุดท้ายพอดี', 'พวกเขาไม่บ่น สุภาพกว่าคนเป็นเยอะ', 'กะโหลกแกหน้าผากสวยดี จะวางไว้แถวหน้าให้', 'ถ้าไม่ได้มาดับไฟ ก็ไม่ควรลงมาตั้งแต่แรก'],
    skel: ['(กรามกระทบกันกึก ๆ)', '…ชื่อฉัน… อะไรนะ…', '…หนาว… ช่วยปิด… ประตูที…', '…ตรงนั้น… ที่ของฉัน…', '(ลมลอดผ่านซี่โครง)', '…ใคร… เรียกฉัน… หรือ…'],
    old: ['…ฤดูหนาว… ครั้งที่เท่าไรแล้ว…', '(เศษผ้าเก่าเลื่อนหลุดจากบ่า)', '…เข้าแถว… ไปต่อ… ข้างหลัง…', '…พวกเรา… ย้ายบ้านมา… ทุกคืน… ด้วยเกวียน…'],
    big: ['(กรามหลายอันขยับไม่พร้อมกัน)', '…พวกเรา… พวกเรา… พวกเรา…', '(เสียงกระดูกกระทบกันเหมือนเสียงหัวเราะ)', '…ปนกันหมด… ไม่รู้แล้วว่า… ใครเป็นใคร…'],
  },
  hurt: ['อึก!', 'บ้าเอ๊ย!', 'ตะเกียง! รักษาตะเกียงไว้!', 'อ๊าก!'],
  spot: ['ใครน่ะ ส่องไฟ!', 'คนเป็นนี่!', 'วางกระสอบก่อน มีแขก!', 'ข้างบนรั่วแล้ว!'],
  bossDown: 'โอกุสต์ล้มลงแล้ว — ทะเบียนเล่มหนาหล่นออกมาจากเสื้อโค้ต',
  resetNote: 'ออกจากสุสานกระดูกแล้ว — อีก 30 นาทีทั้งโจรและกระดูกจะกลับมายืนที่เดิม',
  floorClear: 'ชั้นนี้เงียบสงบลงแล้ว', floorLeft: 'ชั้นนี้เหลืออีก {n}',
  riseHint: 'กระดูกที่ล้มในความมืดจะลุกขึ้นมาใหม่ — จุดไฟที่เชิงเทียนแล้วมันจะนอนลง',
  candleOn: ['ไฟติดที่เชิงเทียน กระดูกใกล้ ๆ กระทบกันแล้วเงียบไป', 'ไส้เทียนแห้งมานาน เปลวไฟสูดหายใจลึกหนึ่งครั้ง', 'พอแสงแผ่ออกไป เงาของกะโหลกก็หันหน้าพร้อมกัน', 'น้ำตาเทียนไหล นานเท่าไรแล้วที่ตรงนี้ไม่มีไฟ'],
  candleAll: 'จุดเชิงเทียนครบทั้งชั้นแล้ว — กระดูกจะไม่ลุกขึ้นอีก',
  rise: ['(ข้างหลังมีเสียงกระดูกต่อเข้าหากัน)', '(กระดูกที่กระจายกลิ้งกลับเข้าที่)'],
  noClue: ['ยังไม่ได้อ่านข้อความที่ขูดไว้บนผนังชั้นใต้ดิน 1', 'ยังไม่ได้อ่านแผ่นหินที่ชั้นใต้ดิน 2'],
  bookGone: 'แท่นทะเบียนว่างเปล่า มีใครบางคนพกทะเบียนติดตัวไว้',
  doneToday: '(หน้ากะโหลกมีป้ายชื่อวางอยู่ เทียนเล่มหนึ่งยังลุกไหม้)',
  open: 'เปิดทะเบียน บรรทัดที่ตรงกับที่ของกะโหลกนี้มีอยู่สี่บรรทัด',
  ask: 'คนคนนี้เคยชื่ออะไรกันนะ', sell: 'ขายทะเบียน (ชื่อจะหายไปตลอดกาล)', later: 'ขอดูต่ออีกหน่อย', clueHead: 'ร่องรอยที่อ่านมาแล้ว',
  right: ['({name} พอเอ่ยออกเสียง เปลวเทียนทุกเล่มก็ตั้งตรงพร้อมกัน)', '(เขียนชื่อลงป้ายแล้ววางไว้หน้ากะโหลก เป็นคนแรกในโถงนี้ที่มีชื่อ)'],
  wrong: ['({name} เอ่ยออกเสียง ไม่มีอะไรเกิดขึ้น …แล้วกระดูกก็ลุกขึ้นจากหลังเสา)', '({name} ชื่อนั้นเป็นของคนอื่น คนที่ไม่ได้ถูกเรียกพากันขานรับ)'],
  sold: ['(เก็บทะเบียนเข้าเสื้อโค้ต ที่ติดต่อของคนซื้อเขียนอยู่ข้างในปก)', '(เทียนเล่มหนึ่งข้างหลังดับลง ไม่หันกลับไปมอง)'],
  soulLines: ['…ใช่แล้ว นั่นคือชื่อของฉัน', 'ถ้าไม่มีใครเรียกนาน ๆ ตัวเองก็ลืม ขอบคุณนะ', 'ต่อไปนี้คงไม่ต้องเข้าแถวแล้ว', 'ทิ้งไฟไว้เถอะ คนอื่นก็ยังรออยู่'],
  rightToast: 'คืนชื่อให้แล้ว — สินน้ำใจ {p}', wrongToast: 'ไม่ใช่ชื่อนั้น — กระดูกลุกขึ้นมา', soldToast: 'ขายทะเบียนไปแล้ว — {p}',
};
const EN: TxOss = {
  bldg: 'Nameless Ossuary', plate: 'CAVE FERMÉE', floors: ['B1 Wine cellar', 'B2 Gallery of bones', 'B3 Round hall'],
  find: [
    '(Cold air rises from the vent underfoot. Wet stone, and candle wax.)',
    '(A wine cellar with only the ghost of its sign left. Closed for years, yet the door handle is polished bright.)',
    '…Men with sacks went in through this door. When they came out the sacks were heavier.',
  ],
  findToast: 'Closed wine cellar — you found the way down to the ossuary',
  locked: 'A wine cellar stripped of its sign. The door is locked, and cold leaks from inside.',
  enterAsk: 'Go down into the closed wine cellar? Nameless bones are stacked below, and there are men who dig them up to sell. They say that without a light, fallen bones stand up again.',
  floorIn: [
    ['(The barrels smell of earth, not wine.)', 'A handful of teeth sits on the scale. Someone was in the middle of pricing them.', 'One wall has been knocked through. What lies beyond is not a cellar.'],
    ['(The walls are all bone. Thighbones stacked like firewood, with a row of skulls between.)', 'It occurs to you that the gravel underfoot may not be gravel.', 'How many tens of thousands? Nobody wrote down a single name.'],
    ['(A round hall. The skulls on every pillar face outward, as if they knew someone would come.)', 'One skull rests on the register stand. It is the only clean thing in the hall.', 'Wax has hardened in layers. Someone used to light these every day.'],
  ],
  title: { digger: 'Grave digger', porter: 'Porter', lampman: 'Lamp bearer', sawman: 'Sawyer', broker: 'Bone broker', auguste: 'Auguste the Collector', skel: 'Nameless bones', old: 'Old bones', big: 'The heap' },
  bark: {
    digger: ['The dead don\'t file complaints.', 'One sack is three days\' pay. Move.', '(Scrapes the shovel on the flagstones)', 'We dug here first.', 'If you\'re scared, hold the lamp.'],
    porter: ['My back. The ancestors weigh more than they look.', 'Want to ride in the sack too?', 'A hundred and forty steps. I carry every one.', '(Shoulders the crowbar)'],
    lampman: ['If the lamp goes out we\'re all in trouble. I mean it.', 'You heard that click behind you? I told you.', 'Stay in the light. We do.', '(Turns up the wick)'],
    sawman: ['Nobody buys them whole. You have to divide them.', 'Gold teeth first. That\'s the order.', 'Live bone sounds different under a saw. Want to hear?', '(Flicks the blade with a finger)'],
    broker: ['Artists, doctors, collectors. There is always a buyer.', 'Skulls sell better in pairs.', 'Names? With a name I can\'t sell it.', 'I\'ll take the price of the bullet in bone.'],
    auguste: ['Once you know the name it stops being an object. That is why I keep the register.', 'Forty thousand collected. One place was still empty.', 'They never complain. Far better mannered than the living.', 'You have a good forehead. I\'ll set you in the front row.', 'Unless you came to put out the lights, you should have stayed upstairs.'],
    skel: ['(The jaw clacks)', '…my name… what was it…', '…cold… shut the… door…', '…that is… my place…', '(Air whistles between the ribs)', '…did someone… call me…'],
    old: ['…which winter… is this…', '(A rag slides off the shoulder)', '…keep… your turn… stand… behind…', '…we were… moved here… by night… in carts…'],
    big: ['(Several jaws move out of time)', '…we… we… we…', '(The rattle sounds like laughter)', '…all mixed… can\'t tell… who is who…'],
  },
  hurt: ['Ngh!', 'Damn it!', 'The lamp! Guard the lamp!', 'Argh!'],
  spot: ['Who\'s there? Light!', 'That one\'s alive!', 'Drop the sacks, we have company!', 'Someone talked upstairs!'],
  bossDown: 'Auguste is down — a thick register slides out of his coat',
  resetNote: 'You left the ossuary — in 30 minutes the diggers and the bones take their places again',
  floorClear: 'This floor has fallen silent', floorLeft: '{n} left on this floor',
  riseHint: 'Bones that fall in the dark stand up again — light a candle stand and they will rest',
  candleOn: ['The candles catch. Nearby bones rattle, then stop.', 'The wick has been dry a long time. The flame takes one deep breath.', 'As the light spreads, the shadows of the skulls turn their heads together.', 'Wax runs. How long since anyone lit this one?'],
  candleAll: 'Every candle on this floor is lit — the bones will not rise again',
  rise: ['(Behind you, bones click into place)', '(Scattered bones roll back to where they belong)'],
  noClue: ['You haven\'t read the scratches on the B1 wall yet.', 'You haven\'t read the slab on B2 yet.'],
  bookGone: 'The register stand is empty. Someone carries the book on him.',
  doneToday: '(A name tag lies before the skull. One candle is burning.)',
  open: 'You open the register. Four lines could belong to this place.',
  ask: 'What was this person\'s name?', sell: 'Sell the register (the names are gone for good)', later: 'Look around a little more', clueHead: 'Traces read so far',
  right: ['({name}. As you say it aloud, every flame stands straight.)', '(You write the name on a tag and set it before the skull. The first in this hall to have one.)'],
  wrong: ['({name}. You say it aloud. Nothing. …Then bones rise behind the pillars.)', '({name}. That name was someone else\'s. Those you did not call are answering.)'],
  sold: ['(The register goes into your coat. The buyer\'s address is written inside the cover.)', '(A candle goes out behind you. You don\'t look back.)'],
  soulLines: ['…Yes. That was my name.', 'If no one calls you long enough, you forget it yourself. Thank you.', 'I suppose I don\'t have to stand in line any more.', 'Leave the light on. The others are waiting too.'],
  rightToast: 'You gave back a name — {p} in thanks', wrongToast: 'Not that name — the bones are rising', soldToast: 'You sold the register — {p}',
};
export const XO: Record<Lang, TxOss> = { ko: KO, th: TH, en: EN };

// ───────── 옷 ─────────
function look(def: CiFoeDef, _key: string, seed: number): Look {
  const sk = seed % 3, skin = ['#e6c0a0', '#d2a07a', '#8a5e42'][sk];
  const base = { sex: 'm' as const, build: (seed % 2 + 1) as 1 | 2, skin: sk, hair: [0, 1, 5][seed % 3], hairColor: seed % 2, top: 0, bottom: 0, outfit: 'casual' as const };
  const C = (top: string, bottom: string, shoes = '#1c1814') => ({ ...base, cols: { 1: skin, 10: skin, 2: ['#1a1412', '#4a3222'][seed % 2], 3: top, 9: top, 4: bottom, 5: shoes } }) as Look;
  const suit = (jacket: string, pants: string, shirt: string, tie: string, gold = '#c9a23e') => ({ sex: 'm', build: 1, skin: sk, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: jacket, 4: pants, 5: '#0e0c0c', 10: shirt, 12: tie, 14: gold, 15: '#0a0808' } }) as Look;
  if (def.look === 'auguste') return { ...suit('#3a1a2a', '#1a1216', '#e8dcc4', '#c9a23e', '#e2c45a'), build: 2 }; // 자줏빛 벨벳 외투 · 누런 셔츠
  if (def.look === 'broker') return suit('#2a2e2a', '#1a1c1a', '#d8d0bc', '#4a5a3a');
  if (def.look === 'saw') return C('#c8bca0', '#2e2822', '#141210'); // 얼룩진 가죽 앞치마빛
  if (def.look === 'lamp') return C('#4a5a6a', '#2e2a26'); // 바랜 푸른 작업복
  if (def.look === 'porter') return C('#6a4a32', '#3a3630');
  return C(['#5a5a4a', '#4e4436', '#5e5648'][seed % 3], '#2e2a26'); // 흙 묻은 작업복
}

// ───────── 그림 ─────────
type G = CanvasRenderingContext2D;
/** 두개골 하나 (정면, 폭 6~7px) */
function skull(g: G, x: number, y: number, s = 1, tone = 0) {
  const X = Math.round(x), Y = Math.round(y), c = ['#dcd2ba', '#cabd9e', '#b8ab8c'][tone % 3];
  g.fillStyle = 'rgba(20,14,8,0.55)'; g.fillRect(X - 3 * s, Y - 5 * s, 7 * s, 7 * s);
  g.fillStyle = c; g.fillRect(X - 2 * s, Y - 6 * s, 5 * s, 1 * s); g.fillRect(X - 3 * s, Y - 5 * s, 7 * s, 4 * s); g.fillRect(X - 2 * s, Y - 1 * s, 5 * s, 2 * s);
  g.fillStyle = '#efe7d2'; g.fillRect(X - 2 * s, Y - 5 * s, 2 * s, 1 * s);
  g.fillStyle = '#1e1610'; g.fillRect(X - 2 * s, Y - 4 * s, 2 * s, 2 * s); g.fillRect(X + 1 * s, Y - 4 * s, 2 * s, 2 * s); g.fillRect(X, Y - 2 * s, 1 * s, 1 * s);
  g.fillStyle = '#6a5c44'; g.fillRect(X - 1 * s, Y, 1 * s, 1 * s); g.fillRect(X + 1 * s, Y, 1 * s, 1 * s);
}
/** 넓적다리뼈 마구리 (둥근 두 점) */
function knob(g: G, x: number, y: number, tone: number) {
  const X = Math.round(x), Y = Math.round(y);
  g.fillStyle = '#2a2016'; g.fillRect(X - 2, Y - 2, 5, 4);
  g.fillStyle = ['#cbbf9f', '#b9ac8b', '#d6ccb0', '#a89b7a'][tone % 4]; g.fillRect(X - 2, Y - 2, 2, 3); g.fillRect(X + 1, Y - 2, 2, 3); g.fillRect(X - 1, Y - 1, 3, 1);
}
/** 뼈를 쌓은 벽면: 마구리 네 줄 · 두개골 한 줄이 번갈아 (at: 벽 위 좌표) */
function boneFace(g: G, at: (u: number, z: number) => [number, number], u0: number, u1: number, z0: number, z1: number, rr: () => number) {
  let z = z0 + 2, row = 0;
  while (z < z1 - 2) {
    if (row % 5 === 3) { for (let u = u0 + 0.14; u < u1 - 0.08; u += 0.27) { const [x, y] = at(u + (rr() - 0.5) * 0.03, z + 2); skull(g, x, y, 1, Math.floor(rr() * 3)); } z += 8.5; }
    else { for (let u = u0 + 0.09 + (row % 2) * 0.09; u < u1 - 0.05; u += 0.18) { const [x, y] = at(u, z); knob(g, x, y, Math.floor(rr() * 4)); } z += 4; }
    row++;
  }
}
const EXTRA: Record<string, number> = { osscask: 14, osscart: 14, ossdesk: 26, osscandle: 14, osspillar: 8, ossped: 30, osswall: 8, ossstair: 26, osssack: 8, osskeg: 4, hangscratch: 34, hangplaque: 34, osscircle: 2, osspuddle: 2 };
function drawFurn(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  let sd = 61 + v * 113 + i * 29 + j * 43;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const flat = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.5); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  const line = (a: [number, number], b: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const dot = (p: [number, number], col: string, w = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(p[0]), Math.round(p[1]), w, hh); };
  const ell = (p: [number, number], rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(p[0], p[1], rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const cx = (i + i1) / 2, cy = (j + j1) / 2;
  switch (kind) {
    case 'osscask': {
      // 커다란 술통: 받침목 둘 · 앞을 보고 누운 통(널 줄 · 쇠테 넷 · 마구리 원판) · 놋쇠 꼭지 · 분필로 적은 해 · 거미줄
      box(i + 0.15, j + 0.3, i1 - 0.15, j + 0.5, 0, 8, '#4a3422', '#3a281a', '#2e2014'); box(i + 0.15, j1 - 0.4, i1 - 0.15, j1 - 0.2, 0, 8, '#4a3422', '#3a281a', '#2e2014');
      const R = 17, zc = 8 + R;
      for (let s = 0; s <= 18; s++) { const y = j + 0.15 + (j1 - 0.25 - j - 0.15) * (s / 18), bulge = 1 + Math.sin((s / 18) * Math.PI) * 0.09, [x, py] = P(cx, y, zc); const band = s === 2 || s === 6 || s === 12 || s === 16; ell([x, py], R * bulge * 0.92, R * bulge, band ? '#3a3a3e' : s % 2 ? '#7a4a2a' : '#704324'); }
      { const [x, y] = P(cx, j1 - 0.24, zc); ell([x, y], R * 0.92, R, '#3a3a3e'); ell([x, y], R * 0.84, R * 0.92, '#8a5a34'); g.save(); g.beginPath(); g.ellipse(x, y, R * 0.84, R * 0.92, 0, 0, Math.PI * 2); g.clip(); for (let q = -3; q <= 3; q++) { g.fillStyle = 'rgba(50,28,14,0.6)'; g.fillRect(Math.round(x + q * 4.6), y - R, 1, R * 2); } g.fillStyle = 'rgba(255,220,170,0.10)'; g.fillRect(x - R, y - R, R * 0.9, R * 2); g.restore();
        box(cx - 0.35, j1 - 0.26, cx + 0.35, j1 - 0.2, zc - 2, zc + 2, '#6a4426', '#5a3820', '#4a2e1a');
        g.fillStyle = '#c9a23e'; g.fillRect(Math.round(x) - 1, Math.round(y) + 8, 3, 6); g.fillRect(Math.round(x) - 3, Math.round(y) + 8, 7, 2);
        g.save(); g.translate(x, y - 7); g.font = '700 7px serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(240,235,220,0.7)'; g.fillText(['1786', '1810', '1871'][v % 3], 0, 0); g.restore(); }
      { const [x, y] = P(i + 0.2, j1 - 0.3, h + 4); g.strokeStyle = 'rgba(230,230,230,0.25)'; g.lineWidth = 1; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 + q * 4, y + 12 - q * 3); g.stroke(); } }
      return true;
    }
    case 'osskeg': {
      // 작은 통: 세워 둔 참나무 통 · 쇠테 둘 · 위에 식은 양초 토막
      for (let z = 0; z < h; z++) { const k = Math.sin((z / h) * Math.PI) * 1.4; ell(P(cx, cy, z), 9 + k, 4.6 + k * 0.5, z === 3 || z === h - 4 ? '#3a3a3e' : z % 2 ? '#7a4e2e' : '#6e4628'); }
      ell(P(cx, cy, h), 9, 4.6, '#8a5e38'); ell(P(cx, cy, h), 7.4, 3.6, '#6a4426');
      { const [x, y] = P(cx, cy, h); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(x) - 1, Math.round(y) - 4, 3, 4); g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 5, 2); }
      return true;
    }
    case 'osscart': {
      // 도굴꾼의 손수레: 나무 바퀴 · 젖혀진 천 밑으로 드러난 뼈와 두개골 · 끌채 · 꽂아 둔 삽
      box(i + 0.1, j + 0.15, i1 - 0.35, j1 - 0.15, 7, 13, '#6a4a2e', '#5a3e26', '#4a321e');
      for (const x of [i + 0.5, i1 - 0.8]) { const p = P(x, j1 - 0.08, 6); g.strokeStyle = '#2e2014'; g.lineWidth = 2; g.beginPath(); g.ellipse(p[0], p[1], 6, 6.5, 0, 0, Math.PI * 2); g.stroke(); for (let a = 0; a < 4; a++) { const t = (a / 4) * Math.PI; line([p[0] - Math.cos(t) * 5, p[1] - Math.sin(t) * 5.5], [p[0] + Math.cos(t) * 5, p[1] + Math.sin(t) * 5.5], '#4a3220', 1); } }
      for (let q = 0; q < 14; q++) { const [x, y] = P(i + 0.25 + rr() * (i1 - i - 0.85), j + 0.3 + rr() * 0.4, 14 + rr() * 5); knob(g, x, y, q); }
      for (let q = 0; q < 3; q++) { const [x, y] = P(i + 0.45 + q * 0.4, j + 0.45, 19 + (q % 2) * 2); skull(g, x, y, 1, q); }
      poly([P(i + 0.05, j + 0.1, 16), P(i + 0.75, j + 0.1, 22), P(i + 0.7, j1 - 0.1, 18), P(i + 0.05, j1 - 0.1, 12)], '#8a7c62', 0.95); poly([P(i + 0.05, j1 - 0.1, 12), P(i + 0.7, j1 - 0.1, 18), P(i + 0.6, j1 - 0.02, 9), P(i + 0.1, j1 - 0.02, 6)], '#74674e');
      line(P(i1 - 0.35, j + 0.25, 10), P(i1 + 0.15, j + 0.25, 15), '#5a3e26', 2); line(P(i1 - 0.35, j1 - 0.25, 10), P(i1 + 0.15, j1 - 0.25, 15), '#5a3e26', 2);
      line(P(i1 - 0.6, j + 0.4, 14), P(i1 - 0.75, j + 0.3, 36), '#8a6a44', 1.5); { const [x, y] = P(i1 - 0.75, j + 0.3, 36); g.fillStyle = '#8a8e92'; g.fillRect(Math.round(x) - 2, Math.round(y) - 6, 5, 7); }
      return true;
    }
    case 'osssack': {
      // 뼈 자루: 터진 마대 · 위로 삐져나온 뼈와 두개골 · 새끼줄
      ell(P(cx, cy, 0), 12, 5, 'rgba(0,0,0,0.3)');
      for (let z = 0; z < h; z++) { const k = 10 - z * 0.25 + Math.sin(z) * 0.5; ell(P(cx, cy, z), k, k * 0.5, z % 3 ? '#8a7650' : '#7c6946'); }
      for (let q = 0; q < 5; q++) { const [x, y] = P(cx - 0.18 + q * 0.09, cy, h); line([x, y], [x - 4 + q * 2.4, y - 7 - rr() * 5], '#cfc3a4', 2); knob(g, x - 4 + q * 2.4, y - 8 - rr() * 3, q); }
      { const [x, y] = P(cx + (v % 2 ? 0.12 : -0.12), cy + 0.12, h); skull(g, x, y - 1, 1, v); }
      { const p = P(cx, cy, h - 3); g.strokeStyle = '#c8b484'; g.lineWidth = 1; g.beginPath(); g.ellipse(p[0], p[1], 8, 4, 0, 0, Math.PI); g.stroke(); }
      if (v === 2) for (let q = 0; q < 3; q++) { const [x, y] = P(i1 + 0.1 + q * 0.1, cy + 0.2 + rr() * 0.4, 0); knob(g, x, y, q); }
      return true;
    }
    case 'ossdesk': {
      // 뼈 다는 탁자 (v=1 수집가의 책상): 두꺼운 널 · 놋쇠 양팔 저울(한쪽 접시에 이 · 한쪽에 추) · 금니 단지 · 장부 · 기름등잔(빛)
      for (const x of [i + 0.12, i1 - 0.22]) for (const y of [j + 0.15, j1 - 0.25]) B3(x, y, x + 0.1, y + 0.1, 0, h - 3, '#3a281a');
      box(i + 0.04, j + 0.08, i1 - 0.04, j1 - 0.08, h - 3, h, v === 1 ? '#5a2e22' : '#7a5636', v === 1 ? '#4a241a' : '#654628', v === 1 ? '#3c1c14' : '#543a20');
      const sx = i + (v === 1 ? 2.2 : 0.8), [bx, by] = P(sx, cy, h);
      line([bx, by], [bx, by - 20], '#c9a23e', 2); line([bx - 11, by - 17], [bx + 11, by - 21], '#c9a23e', 1.5); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(bx) - 4, Math.round(by) - 1, 9, 2);
      for (const [ox, oy] of [[-11, -17], [11, -21]] as const) { line([bx + ox, by + oy], [bx + ox - 4, by + oy + 9], '#a8842e', 1); line([bx + ox, by + oy], [bx + ox + 4, by + oy + 9], '#a8842e', 1); ell([bx + ox, by + oy + 10], 5, 2, '#d8b44e'); }
      for (let q = 0; q < 6; q++) dot([bx - 14 + rr() * 6, by - 9 + rr() * 2], q % 3 ? '#efe7d2' : '#e8c24a', 2, 1);
      { const [x, y] = P(cx + 0.1, cy + 0.1, h); g.fillStyle = 'rgba(190,220,215,0.35)'; g.fillRect(Math.round(x) - 3, Math.round(y) - 9, 7, 9); for (let q = 0; q < 9; q++) dot([x - 2 + rr() * 5, y - 1 - rr() * 4], '#e8c24a', 1, 1); g.fillStyle = '#8a6a3a'; g.fillRect(Math.round(x) - 3, Math.round(y) - 10, 7, 2); }
      flat(i1 - 1.15, j + 0.3, i1 - 0.7, j1 - 0.3, h + 0.6, '#e4d8ba'); for (let q = 0; q < 4; q++) { const a = P(i1 - 1.1, j + 0.38 + q * 0.09, h + 0.8), b = P(i1 - 0.8, j + 0.38 + q * 0.09, h + 0.8); line(a, b, '#5a4a34', 0.7); }
      { const [x, y] = P(i1 - 0.35, cy, h); g.fillStyle = '#8a6a2a'; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 7, 3); g.fillStyle = 'rgba(255,230,160,0.55)'; g.fillRect(Math.round(x) - 2, Math.round(y) - 11, 5, 8); g.fillStyle = '#ffd87a'; g.fillRect(Math.round(x), Math.round(y) - 9, 2, 5); g.fillStyle = '#6a4e1e'; g.fillRect(Math.round(x) - 2, Math.round(y) - 12, 5, 1); glow(x, y - 7, 34, 'rgba(255,196,96,0.95)', night ? 0.6 : 0.35); }
      if (v === 1) { const [x, y] = P(i + 0.6, cy, h); skull(g, x, y - 2, 2, 0); }
      return true;
    }
    case 'osscandle': {
      // 촛대: 돌 받침 · 검은 쇠 기둥 · 세 갈래 가지 · 꺼진 초 셋(불꽃은 켜지면 world 가 얹는다) · 겹겹이 흘러 굳은 촛농
      box(i + 0.28, j + 0.28, i1 - 0.28, j1 - 0.28, 0, 4, '#7a7264', '#6a6256', '#5a5348');
      const [bx, by] = P(cx, cy, 4); line([bx, by], [bx, by - 20], '#26242a', 3); line([bx - 1, by], [bx - 1, by - 20], '#4a4850', 1);
      g.strokeStyle = '#26242a'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 9, by - 20); g.quadraticCurveTo(bx - 8, by - 13, bx, by - 13); g.quadraticCurveTo(bx + 8, by - 13, bx + 9, by - 20); g.stroke();
      for (const [ox, oy, ch] of [[-9, -20, 6], [0, -21, 8], [9, -20, 5]] as const) { ell([bx + ox, by + oy], 3.6, 1.8, '#3a383e'); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(bx + ox) - 1, Math.round(by + oy) - ch, 3, ch); g.fillStyle = '#cfc09c'; g.fillRect(Math.round(bx + ox) + 1, Math.round(by + oy) - ch + 1, 1, ch - 1); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(bx + ox) - 2, Math.round(by + oy), 1, 4); g.fillRect(Math.round(bx + ox) + 2, Math.round(by + oy), 1, 3); dot([bx + ox, by + oy - ch - 2], '#2a2018', 1, 2); }
      for (let q = 0; q < 7; q++) ell(P(cx - 0.18 + rr() * 0.36, cy - 0.18 + rr() * 0.36, 4), 2.4, 1.2, '#dccfae');
      return true;
    }
    case 'osswall': {
      // 뼈 벽: 넓적다리뼈 마구리와 두개골 줄을 두 면에 빈틈없이 · 위는 고르지 않게 얹은 뼈 · 아래 돌 턱
      const inset = 0.08;
      box(i + inset, j + inset, i1 - inset, j1 - inset, 0, h, '#4a4030', '#3a3226', '#2e281e');
      box(i + 0.02, j + 0.02, i1 - 0.02, j1 - 0.02, 0, 5, '#7a7264', '#6a6256', '#5a5348');
      boneFace(g, (u, z) => P(u, j1 - inset + 0.01, z), i + inset, i1 - inset, 5, h, rr);
      boneFace(g, (u, z) => P(i1 - inset + 0.01, u, z), j + inset, j1 - inset, 5, h, rr);
      poly([P(i1 - inset, j + inset, 5), P(i1 - inset, j1 - inset, 5), P(i1 - inset, j1 - inset, h), P(i1 - inset, j + inset, h)], '#0c0a08', 0.28);
      const n = Math.round((i1 - i) * (j1 - j) * 5); for (let q = 0; q < n; q++) { const [x, y] = P(i + 0.18 + rr() * (i1 - i - 0.36), j + 0.18 + rr() * (j1 - j - 0.36), h + rr() * 2); if (q % 4 === 0) skull(g, x, y - 1, 1, q); else knob(g, x, y, q); }
      return true;
    }
    case 'osspillar': {
      // 뼈 기둥: 돌 주춧돌 · 두개골이 바깥을 보는 줄 셋 · 사이는 마구리 · 돌 갓
      box(i + 0.06, j + 0.06, i1 - 0.06, j1 - 0.06, 0, 7, '#8a8272', '#746c5e', '#625a4e');
      box(i + 0.16, j + 0.16, i1 - 0.16, j1 - 0.16, 7, h - 7, '#4a4030', '#3a3226', '#2e281e');
      boneFace(g, (u, z) => P(u, j1 - 0.15, z), i + 0.16, i1 - 0.16, 7, h - 7, rr);
      boneFace(g, (u, z) => P(i1 - 0.15, u, z), j + 0.16, j1 - 0.16, 7, h - 7, rr);
      poly([P(i1 - 0.15, j + 0.16, 7), P(i1 - 0.15, j1 - 0.16, 7), P(i1 - 0.15, j1 - 0.16, h - 7), P(i1 - 0.15, j + 0.16, h - 7)], '#0c0a08', 0.25);
      box(i + 0.04, j + 0.04, i1 - 0.04, j1 - 0.04, h - 7, h, '#938b7a', '#7c7465', '#686054');
      return true;
    }
    case 'osscircle': {
      // 홀 가운데 돌 원판: 어두운 테 · 두 겹 고리 · 방사 줄눈 열둘 · 가운데 불꽃 무늬 (글자는 없다 — 이름을 적지 못한 자리)
      const R = (i1 - i) / 2 - 0.1; const ring = (r: number, col: string) => { g.fillStyle = col; g.beginPath(); for (let a = 0; a <= 48; a++) { const t = (a / 48) * Math.PI * 2, [x, y] = P(cx + Math.cos(t) * r, cy + Math.sin(t) * r, 0.5); if (a === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.closePath(); g.fill(); };
      ring(R, '#3a342a'); ring(R - 0.14, '#8a8068'); ring(R - 0.7, '#4a4234'); ring(R - 0.8, '#9a9078'); ring(1.5, '#4a4234'); ring(1.38, '#7a705a');
      for (let a = 0; a < 12; a++) { const t = (a / 12) * Math.PI * 2; line(P(cx + Math.cos(t) * 1.5, cy + Math.sin(t) * 1.5, 0.6), P(cx + Math.cos(t) * (R - 0.8), cy + Math.sin(t) * (R - 0.8), 0.6), '#5e5644', 1); }
      for (let a = 0; a < 8; a++) { const t = (a / 8) * Math.PI * 2; poly([P(cx, cy, 0.6), P(cx + Math.cos(t - 0.16) * 0.6, cy + Math.sin(t - 0.16) * 0.6, 0.6), P(cx + Math.cos(t) * 1.15, cy + Math.sin(t) * 1.15, 0.6), P(cx + Math.cos(t + 0.16) * 0.6, cy + Math.sin(t + 0.16) * 0.6, 0.6)], '#c9b88a'); }
      for (let q = 0; q < 12; q++) { const t = rr() * 6.28, r = rr() * R; ell(P(cx + Math.cos(t) * r, cy + Math.sin(t) * r, 0.6), 1.5 + rr() * 2, 0.8 + rr(), 'rgba(40,34,24,0.4)'); }
      return true;
    }
    case 'ossped': {
      // 명부대: 세 단 돌 받침 · 가운데 벨벳 방석 위의 깨끗한 두개골(크게) · 왼쪽 펼쳐진 명부 받침(비어 있다) · 오른쪽 꺼지지 않는 작은 초 · 빈 이름표
      box(i, j, i1, j1, 0, 6, '#8a8272', '#746c5e', '#625a4e'); box(i + 0.12, j + 0.1, i1 - 0.12, j1 - 0.1, 6, 12, '#989080', '#807868', '#6c6456'); box(i + 0.24, j + 0.18, i1 - 0.24, j1 - 0.18, 12, h, '#a89f8c', '#8c8474', '#766e60');
      box(cx - 0.32, cy - 0.2, cx + 0.32, cy + 0.2, h, h + 4, '#7a1e2a', '#641822', '#52121a'); { const [x, y] = P(cx, cy, h + 4); skull(g, x, y - 1, 3, 0); glow(x, y - 8, 40, 'rgba(255,226,160,0.9)', 0.4); }
      box(i + 0.35, cy - 0.18, i + 0.85, cy + 0.2, h, h + 5, '#5a3a26', '#4a2e1e', '#3c2418'); flat(i + 0.4, cy - 0.12, i + 0.8, cy + 0.14, h + 5.2, '#2e1c12');
      { const [x, y] = P(i1 - 0.55, cy, h); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(x) - 1, Math.round(y) - 9, 4, 9); g.fillRect(Math.round(x) - 3, Math.round(y) - 1, 8, 2); g.fillStyle = '#ffb84a'; g.fillRect(Math.round(x), Math.round(y) - 14, 2, 4); g.fillStyle = '#fff2c0'; g.fillRect(Math.round(x), Math.round(y) - 12, 1, 2); glow(x, y - 11, 44, 'rgba(255,190,90,0.95)', 0.6); }
      { const a = P(cx - 0.2, j1 - 0.17, h - 4); g.fillStyle = '#e4d8ba'; g.fillRect(Math.round(a[0]) - 1, Math.round(a[1]) - 3, 12, 5); }
      return true;
    }
    case 'osspuddle': {
      const e = (rx: number, ry: number, col: string, a = 1) => { g.save(); g.globalAlpha = a; ell(P(cx, cy, 0.3), rx, ry, col); g.restore(); };
      e((i1 - i) * 15, (j1 - j) * 7.5, '#1c2026', 0.8); e((i1 - i) * 12, (j1 - j) * 5.6, '#2a323c', 0.8);
      { const [x, y] = P(cx, cy, 0.4); g.strokeStyle = 'rgba(190,210,230,0.35)'; g.lineWidth = 1; for (const r of [4, 8]) { g.beginPath(); g.ellipse(x + 3, y - 1, r, r * 0.5, 0, 0, Math.PI * 2); g.stroke(); } }
      return true;
    }
    case 'ossstair': {
      if (v === 1) {
        // 내려가는 돌계단: 벽을 헐어 낸 구멍 · 닳은 돌 단 여섯(아래로 갈수록 어둡다) · 허물어진 돌 테 · 아래에서 새는 촛불 빛
        flat(i, j, i1, j1, 0.2, '#0e0b08');
        for (let s = 0; s < 6; s++) { const y0 = j + 0.12 + s * 0.31, z = -3 - s * 7, col = ['#8a8272', '#746c5e', '#5e574b', '#48423a', '#342f29', '#221e1a'][s]; poly([P(i + 0.25, y0, z), P(i1 - 0.25, y0, z), P(i1 - 0.25, y0 + 0.31, z), P(i + 0.25, y0 + 0.31, z)], col); poly([P(i + 0.25, y0 + 0.31, z), P(i1 - 0.25, y0 + 0.31, z), P(i1 - 0.25, y0 + 0.31, z - 7), P(i + 0.25, y0 + 0.31, z - 7)], '#1a1612'); }
        for (let q = 0; q < 9; q++) { const s = q % 3 === 0 ? 0.36 : 0.26, x = i - 0.05 + (q / 9) * (i1 - i), hh = 5 + rr() * 7; box(x, j - 0.02, x + s, j + 0.16, 0, hh, '#9a9282', '#827a6a', '#6c6456'); }
        for (let q = 0; q < 5; q++) { const y = j + 0.1 + q * 0.38, hh = 4 + rr() * 6; box(i - 0.04, y, i + 0.2, y + 0.32, 0, hh, '#9a9282', '#827a6a', '#6c6456'); box(i1 - 0.2, y, i1 + 0.04, y + 0.32, 0, hh, '#9a9282', '#827a6a', '#6c6456'); }
        { const [x, y] = P(cx, j1 - 0.5, -22); glow(x, y, 46, 'rgba(255,170,80,0.9)', 0.35); }
        return true;
      }
      // 올라가는 돌계단실: 두꺼운 돌 옆벽 · 아치 · 닳은 단 여덟 · 벽에 걸린 등잔 (위에서 내려오는 희미한 빛)
      box(i, j, i + 0.3, j1, 0, h, '#8a8272', '#746c5e', '#5e574b'); box(i1 - 0.3, j, i1, j1, 0, h, '#8a8272', '#746c5e', '#5e574b');
      poly([P(i + 0.3, j + 0.05, 0), P(i1 - 0.3, j + 0.05, 0), P(i1 - 0.3, j + 0.05, h), P(i + 0.3, j + 0.05, h)], '#1a1612');
      { const n = 8, dep = (j1 - j - 0.1) / n; for (let s = n - 1; s >= 0; s--) { const y2 = j1 - s * dep, y0 = y2 - dep; box(i + 0.3, y0, i1 - 0.3, y2, 0, (s + 1) * 9.5, '#9a9282', '#7c7464', '#665e50'); const a = P(i + 0.9, y2, (s + 1) * 9.5), b = P(i1 - 0.9, y2, (s + 1) * 9.5); line(a, b, '#b0a896', 1); } }
      for (const [x0, x1] of [[i, i + 0.3], [i1 - 0.3, i1]] as const) for (let z = 10; z < h; z += 12) line(P(x0, j1, z), P(x1, j1, z), '#4e483e', 1);
      { const [x, y] = P(i1 - 0.15, j1 + 0.02, 46); g.fillStyle = '#2a2624'; g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 5, 2); g.fillStyle = '#ffcf6a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 8, 3, 6); g.fillStyle = '#fff2c0'; g.fillRect(Math.round(x), Math.round(y) - 6, 1, 3); glow(x, y - 5, 52, 'rgba(255,190,90,0.95)', 0.6); }
      { const [x, y] = P(cx, j + 0.2, h - 14); glow(x, y, 40, 'rgba(180,200,230,0.8)', 0.3); }
      return true;
    }
    case 'hangscratch': {
      // 뒤 벽의 긁은 글: 회벽이 떨어진 자리에 손톱으로 새긴 줄들 · 아래 닳은 초 한 토막 (읽을 수 있는 곳이라 옅게 빛난다)
      const on = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, j + 0.03, z0), P(x2, j + 0.03, z0), P(x2, j + 0.03, z1), P(x0, j + 0.03, z1)], col, a);
      on(i + 0.15, i1 - 0.15, 34, 66, '#a89c84'); on(i + 0.3, i1 - 0.05, 30, 58, '#a89c84'); on(i + 0.05, i1 - 0.35, 40, 70, '#a0947c');
      for (let r = 0; r < 5; r++) { let u = i + 0.28; while (u < i1 - 0.35) { const w = 0.05 + rr() * 0.12; const a = P(u, j + 0.04, 61 - r * 6), b = P(u + w, j + 0.04, 58.5 - r * 6 + rr() * 4); line(a, b, '#3a2e20', 1); u += w + 0.04; } }
      { const [x, y] = P(cx, j + 0.1, 28); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(x), Math.round(y) - 4, 3, 4); g.fillStyle = '#ffb84a'; g.fillRect(Math.round(x) + 1, Math.round(y) - 7, 1, 3); glow(x + 1, y - 6, 34, 'rgba(255,200,110,0.95)', 0.55); }
      return true;
    }
    case 'hangplaque': {
      // 회랑의 석판: 반쯤 깨진 흰 돌판 · 새긴 글 줄(윗부분은 떨어져 나갔다) · 둘레 두개골 넷 · 아래 작은 초
      const on = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, j + 0.05, z0), P(x2, j + 0.05, z0), P(x2, j + 0.05, z1), P(x0, j + 0.05, z1)], col, a);
      on(i + 0.1, i1 - 0.1, 34, 66, '#2e281e'); on(i + 0.16, i1 - 0.16, 36, 58, '#d2cab6'); poly([P(i + 0.16, j + 0.05, 58), P(i + 0.9, j + 0.05, 58), P(i + 0.7, j + 0.05, 63), P(i + 0.45, j + 0.05, 60), P(i + 0.16, j + 0.05, 64)], '#d2cab6');
      for (let r = 0; r < 4; r++) { let u = i + 0.3; while (u < i1 - 0.4) { const w = 0.08 + rr() * 0.16; line(P(u, j + 0.06, 54 - r * 4.6), P(u + w, j + 0.06, 54 - r * 4.6), '#5a5040', 1); u += w + 0.06; } }
      for (const x of [i - 0.02, i1 + 0.02]) for (const z of [42, 56]) { const [a, b] = P(x, j + 0.08, z); skull(g, a, b, 1, 0); }
      { const [x, y] = P(cx, j + 0.12, 30); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(x), Math.round(y) - 5, 3, 5); g.fillStyle = '#ffb84a'; g.fillRect(Math.round(x) + 1, Math.round(y) - 8, 1, 3); glow(x + 1, y - 7, 36, 'rgba(255,200,110,0.95)', 0.55); }
      return true;
    }
  }
  return false;
}

/** 벽: 1층 석회암 큰 돌 · 아치 벽감(병 · 빈 어둠) · 쇠 등잔 / 2층 허리 위까지 뼈를 쌓은 벽 · 위는 젖은 돌 · 뿌리 / 3층 높은 아치 줄과 두개골 띠 · 빈 이름판 줄 */
function drawWalls(c: CiWallCtx) {
  const { g, P, poly, W, H, info, WALL } = c, fl = info.inst?.floor ?? 0;
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const glowAt = (x: number, y: number, r: number, col: string, a: number) => { g.save(); g.translate(x, y); g.scale(1, 0.7); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  let sd = 8117 + fl * 71; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const pal = [['#7a7262', '#6e6656', '#827a6a', '#665e50'], ['#5e574a', '#544d42', '#665f52', '#4a443a'], ['#6a6252', '#5e5648', '#746c5c', '#524a3e']][fl], mortar = ['#4a4436', '#38322a', '#3e372c'][fl];
  /** 큰 돌을 어긋나게 쌓은 벽 */
  const stones = (side: 'R' | 'L', z0: number, z1: number) => {
    const Q = side === 'R' ? onR : onL, len = (side === 'R' ? W : H) - 1; Q(1, len, z0, z1, mortar);
    let row = 0; for (let z = z0; z < z1; z += 11, row++) { let u = 1 - (row % 2) * 0.45; while (u < len) { const w = 0.7 + rr() * 0.5; Q(Math.max(1, u + 0.02), Math.min(len, u + w - 0.02), z + 0.7, Math.min(z1, z + 10.4), pal[Math.floor(rr() * 4)]); if (rr() < 0.2) Q(Math.max(1, u + 0.1), Math.min(len, u + w * 0.6), z + 7.5, Math.min(z1, z + 9.5), 'rgba(255,245,220,0.10)'); u += w; } }
  };
  /** 아치 벽감 (가운데 u, 폭 w, 높이 z0~z1) */
  const arch = (side: 'R' | 'L', u: number, w: number, z0: number, z1: number, inner: string, rim: string) => {
    const at = (uu: number, z: number): [number, number] => side === 'R' ? P(uu, 1.01, z) : P(1.01, uu, z);
    const shape = (ex: number, col: string) => { const pts: [number, number][] = [at(u - w / 2 - ex, z0)]; for (let a = 0; a <= 12; a++) { const t = Math.PI - (a / 12) * Math.PI; pts.push(at(u + Math.cos(t) * (w / 2 + ex), z1 - w * 9 + Math.sin(t) * (w * 9 + ex * 18))); } pts.push(at(u + w / 2 + ex, z0)); poly(pts, col); };
    shape(0.12, rim); shape(0, inner);
  };
  /** 벽 등잔 */
  const lamp = (side: 'R' | 'L', u: number, z: number) => { const [x, y] = side === 'R' ? P(u, 1.06, z) : P(1.06, u, z); g.fillStyle = '#1e1a18'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 6); g.fillRect(Math.round(x) - 3, Math.round(y), 7, 2); g.fillStyle = '#ffb84a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 7, 3, 7); g.fillStyle = '#fff2c0'; g.fillRect(Math.round(x), Math.round(y) - 5, 1, 4); glowAt(x, y - 4, 48, 'rgba(255,180,84,0.95)', 0.55); };
  stones('R', 0, WALL - 2); stones('L', 0, WALL - 2);
  if (fl === 0) {
    for (const u of [4.5, 8.5, 12]) { arch('L', u, 1.5, 18, 72, '#1a1410', '#8a8272'); for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { if (rr() < 0.3) continue; const [x, y] = P(1.02, u - 0.55 + q * 0.21, 24 + r * 8); g.fillStyle = ['#1e3a22', '#3a1418', '#2a2e1a'][Math.floor(rr() * 3)]; g.beginPath(); g.arc(x, y, 2.4, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8a7a4a'; g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); } onL(u - 0.75, u + 0.75, 16, 18, '#5a4028'); }
    for (const x of [7.4, 13.5, 16.6]) lamp('R', x, 62); for (const y of [2.6, 6.5, 10.3]) lamp('L', y, 58);
    for (let q = 0; q < 6; q++) { const u = 2 + rr() * (W - 4); onR(u, u + 0.1, 40 + rr() * 20, WALL - 4, 'rgba(210,220,200,0.12)'); }
  } else if (fl === 1) {
    // 뼈로 쌓은 허리 벽 (두 면) — 위는 돌, 천장에서 내려온 뿌리와 물 자국
    boneFace(g, (u, z) => P(u, 1.02, z), 1, W - 1, 0, 58, rr); boneFace(g, (u, z) => P(1.02, u, z), 1, H - 1, 0, 58, rr);
    onL(1, H - 1, 0, 58, '#0c0a08', 0.22);
    onR(1, W - 1, 57, 61, '#8a8272'); onL(1, H - 1, 57, 61, '#7a7264');
    for (let q = 0; q < 16; q++) { const u = 1.4 + rr() * (W - 3), [x, y] = P(u, 1.02, WALL - 2); g.strokeStyle = '#2e2418'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rr() - 0.5) * 12, y + 10, x + (rr() - 0.5) * 16, y + 16 + rr() * 14); g.stroke(); }
    for (const x of [6.5, 10.6, 19.4]) lamp('R', x, 70); for (const y of [6.4, 13]) lamp('L', y, 70);
  } else {
    // 홀: 아치가 이어지고 그 안은 어둠과 빈 이름판 · 허리에 두개골 띠 두 줄
    for (let u = 2.6; u < W - 5; u += 3) { arch('R', u, 2.1, 30, 92, '#17130e', '#8a8272'); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) onR(u - 0.8 + q * 0.56, u - 0.34 + q * 0.56, 36 + r * 9, 42 + r * 9, r === 1 && q === 1 ? '#6a614e' : '#3a3428'); lamp('R', u + 1.5, 62); }
    for (let u = 2.8; u < H - 1.5; u += 3) { arch('L', u, 2.1, 30, 92, '#130f0b', '#7a7264'); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) onL(u - 0.8 + q * 0.56, u - 0.34 + q * 0.56, 36 + r * 9, 42 + r * 9, '#342e24'); if (u + 1.5 < H - 1) lamp('L', u + 1.5, 62); }
    onR(1, W - 1, 0, 26, '#2e281e'); onL(1, H - 1, 0, 26, '#28221a');
    boneFace(g, (u, z) => P(u, 1.02, z), 1, W - 1, 0, 26, rr); boneFace(g, (u, z) => P(1.02, u, z), 1, H - 1, 0, 26, rr);
    onR(1, W - 1, 26, 29, '#938b7a'); onL(1, H - 1, 26, 29, '#827a6a');
  }
}
function drawTile(floor: string, i: number, j: number, P: CiWallCtx['P'], poly: CiWallCtx['poly']) {
  const hsh = (i * 73 + j * 151) % 29, f = (x0: number, y0: number, x2: number, y2: number, col: string, a = 1) => poly([P(i + x0, j + y0, 0), P(i + x2, j + y0, 0), P(i + x2, j + y2, 0), P(i + x0, j + y2, 0)], col, a);
  if (floor === 'osscellar') { // 닳은 판석: 어긋난 줄눈 · 밝은 모서리 · 지푸라기 · 포도주 얼룩
    f(0, 0, 1, 0.04, '#4a4234'); f((j % 2) * 0.5, 0, (j % 2) * 0.5 + 0.04, 1, '#4a4234'); f(0.06 + (j % 2) * 0.5, 0.06, 0.4 + (j % 2) * 0.5, 0.09, '#9a907a', 0.5);
    if (hsh % 9 === 2) for (let q = 0; q < 4; q++) f(0.2 + q * 0.14, 0.3 + (q % 2) * 0.2, 0.34 + q * 0.14, 0.33 + (q % 2) * 0.2, '#b89a52', 0.7);
    if (hsh === 11) f(0.2, 0.25, 0.8, 0.75, '#4a1e24', 0.4);
  } else if (floor === 'ossgravel') { // 다져진 흙과 자갈 (뼛조각이 섞였다)
    for (let q = 0; q < 7; q++) { const a = ((hsh * 7 + q * 37) % 89) / 100, b = ((hsh * 13 + q * 53) % 89) / 100; f(a, b, a + 0.07, b + 0.05, ['#7a7060', '#4a4236', '#8a8070', '#c8bc9e'][(q + hsh) % 4], 0.8); }
    if (hsh === 5) f(0.3, 0.3, 0.55, 0.36, '#cfc4a6');
  } else if (floor === 'osshall') { // 큰 돌판 · 촛농 자국
    if (i % 2 === 0) f(0, 0, 0.04, 1, '#3a3428'); if (j % 2 === 0) f(0, 0, 1, 0.04, '#3a3428');
    if (hsh === 4) { f(0.3, 0.3, 0.55, 0.5, '#d8ccac', 0.55); f(0.6, 0.45, 0.7, 0.55, '#d8ccac', 0.5); }
    if (hsh === 17) f(0.15, 0.5, 0.85, 0.54, '#3a3428', 0.8);
  }
}

export const OSS: CiDef = {
  id: OSS_ID, kind: 'ossuary', zone: OSS_ZONE, city: 'paris', floors: 3, boss: 'auguste', poi: 'ossgate', take: ['clothes'],
  plan, X: XO, foes: OSS_FOES, look, night: () => true, drawFurn, extra: EXTRA, drawWalls,
  floorsCol: { osscellar: ['#746a58', '#6c6250'], ossgravel: ['#5c5346', '#564d41'], osshall: ['#6a6250', '#625a49'] }, drawTile,
};
