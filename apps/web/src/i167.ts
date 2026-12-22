/**
 * 167차 파리 폭력 시위 구역 — 봉쇄선을 지키는 진압 경찰 · 최루가스 · 화염병 · 섬광탄.
 * 경찰이 외치는 말은 프랑스 말 그대로 (복면 쓴 사람들의 외침처럼) · 내 속생각은 내 말로.
 */
import type { Lang } from './i18n.ts';

export interface T167 {
  copName: string;
  copSub: string;
  copLook: string;
  /** 봉쇄선 앞에 처음 다가섰을 때 내 속생각 */
  lineThought: string[];
  /** 경찰을 쳤다 (방패에 막혔다) */
  struck: string[];
  /** 최루가스 속 내 속생각 */
  cough: string[];
  /** 가스를 처음 맞았을 때 알림 */
  gasNotice: string;
}
/** 진압 경찰의 외침 (프랑스 말 그대로) */
export const COP_SHOUT = ['Reculez !', 'Dégagez !', 'Restez derrière la barrière !', 'On ne passe pas !', 'Dispersez-vous !', 'Circulez !'];
/** 경찰을 친 사람에게 */
export const COP_ANGRY = ['Interpellation !', 'Lacrymo, maintenant !', 'À terre !'];
/** 가스에 휩싸인 복면들 */
export const RIOT_GAS = ['Ça pique !', 'Lacrymo !', 'Reculez, reculez !', '*tousse*'];

export const X167: Record<Lang, T167> = {
  ko: {
    copName: '진압 경찰', copSub: '봉쇄선', copLook: '검은 헬멧에 투명한 방패. 쇠 울타리 뒤로 한 줄로 서서 길을 막고 있다. 방패 너머 눈빛은 지쳐 있다.',
    lineThought: ['봉쇄선이다. 경찰이 길을 통째로 막았다.', '쇠 울타리 너머로는 못 간다. 저 뒤는 경찰차뿐이다.', '여긴 막혔다. 다른 길로 돌아가야겠다.'],
    struck: ['방패가 꿈쩍도 않는다.', '손이 저릿하다. 방패에 막혔다.'],
    cough: ['콜록… 눈이 따갑다.', '숨이 막힌다. 여기서 빠져나가야 해.', '눈물이 멈추지 않는다.'],
    gasNotice: '최루가스 — 눈이 따갑고 숨이 막힌다. 연기 밖으로 빠져나가자.',
  },
  th: {
    copName: 'ตำรวจปราบจลาจล', copSub: 'แนวปิดล้อม', copLook: 'หมวกดำกับโล่ใส ยืนเรียงแถวหลังรั้วเหล็กปิดถนนไว้ แววตาหลังโล่ดูเหนื่อยล้า',
    lineThought: ['แนวปิดล้อม ตำรวจปิดถนนไว้ทั้งสาย', 'ข้ามรั้วเหล็กไปไม่ได้ ข้างหลังมีแต่รถตำรวจ', 'ทางนี้ปิดแล้ว ต้องอ้อมไปทางอื่น'],
    struck: ['โล่ไม่ขยับเลยสักนิด', 'มือชาไปหมด โดนโล่กันไว้'],
    cough: ['แค่ก… แสบตา', 'หายใจไม่ออก ต้องออกไปจากตรงนี้', 'น้ำตาไหลไม่หยุด'],
    gasNotice: 'แก๊สน้ำตา — แสบตาและหายใจไม่ออก ออกไปให้พ้นควันก่อน',
  },
  en: {
    copName: 'Riot police', copSub: 'Cordon', copLook: 'Black helmet, clear shield. They stand in a line behind the steel barriers, blocking the road. The eyes behind the shields look tired.',
    lineThought: ['A police cordon. They’ve shut the whole road.', 'No getting past the steel barriers. Nothing back there but police vehicles.', 'This way is closed. I’ll have to go around.'],
    struck: ['The shield doesn’t budge.', 'My hand stings. The shield took it.'],
    cough: ['*cough*… my eyes are burning.', 'Can’t breathe. I need to get out of this.', 'The tears won’t stop.'],
    gasNotice: 'Tear gas — burning eyes, tight chest. Get out of the smoke.',
  },
};
