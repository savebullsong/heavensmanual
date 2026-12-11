/**
 * 169차 파리 진압 경찰의 연행 — 봉쇄선의 경찰을 거듭 치면 수갑을 채워 데려간다.
 * 경찰이 하는 말은 프랑스 말 그대로 (167차 외침처럼) · 내 속생각 · 알림은 내 말로.
 * 벌금은 프랑스의 '금지된 시위 참가' 정액 벌금 135유로를 따랐다 (경찰을 친 죄는 실제로는 훨씬 무겁다 — 게임에서는 하룻밤 유치장과 벌금으로 줄였다).
 */
import type { Lang } from './i18n.ts';

export interface T169 {
  /** 두 번째로 쳤을 때 알림 */
  copWarn: string;
  /** 연행되는 순간 내 속생각 */
  cuffed: string[];
  /** 로딩 화면 제목 */
  station: string;
  /** 유치장에서 (내 속생각) */
  cell: string[];
  /** 경찰관 이름표 */
  officer: string;
  /** 벌금을 냈다 ({n}) · 돈이 모자라 있는 만큼 냈다 ({n}) */
  fined: string;
  finedShort: string;
  /** 지갑이 비어 낼 것이 없었다 */
  finedNone: string;
  /** 풀려난 뒤 알림 */
  released: string;
}
/** 마지막 경고 (프랑스 말) */
export const COP_LAST = ['Dernier avertissement !', 'Encore une fois et on vous embarque !', 'Vous voulez passer la nuit au poste ?'];
/** 연행 (프랑스 말) */
export const COP_ARREST = ['Vous êtes en état d\'arrestation !', 'Les mains dans le dos ! Tout de suite !', 'On l\'embarque !'];
/** 유치장의 경찰관 (프랑스 말) — 순서대로 */
export const COP_STATION = ['Violences sur un policier. Vous avez de la chance.', 'Amende forfaitaire : cent trente-cinq euros. Signez ici.', 'La prochaine fois, c\'est le tribunal. Allez, dehors.'];
/** 벌금: 135유로 (금지된 시위 참가 정액 벌금) — 게임 돈(바트 기준)으로 */
export const PARIS_FINE_EUR = 135;

export const X169: Record<Lang, T169> = {
  ko: {
    copWarn: '경찰이 방패 너머로 노려본다. 한 번 더 치면 연행된다.',
    cuffed: ['손목에 차가운 수갑이 걸렸다.', '승합차 뒷자리에 밀려 들어갔다. 사이렌이 머리 위에서 울린다.'],
    station: '경찰서 유치장',
    cell: ['형광등 하나, 철제 의자 하나. 밤새 아무도 말을 걸지 않았다.', '아침이 되자 문이 열렸다.'],
    officer: '경찰관',
    fined: '벌금을 내고 풀려났다. ({n})',
    finedShort: '지갑을 털어 가진 돈을 모두 냈다. ({n}) 모자란 돈은 봐주는 모양이다.',
    finedNone: '낼 돈이 없었다. 경찰관이 한숨을 쉬고 서류에 도장만 찍었다.',
    released: '풀려났다. 거리에는 아직 최루가스 냄새가 남아 있다.',
  },
  th: {
    copWarn: 'ตำรวจจ้องมาจากหลังโล่ ตีอีกครั้งเดียวโดนจับแน่',
    cuffed: ['กุญแจมือเย็นเฉียบล็อกข้อมือไว้', 'ถูกผลักขึ้นท้ายรถตู้ตำรวจ เสียงไซเรนดังอยู่เหนือหัว'],
    station: 'ห้องขังสถานีตำรวจ',
    cell: ['หลอดไฟดวงเดียว เก้าอี้เหล็กตัวเดียว ทั้งคืนไม่มีใครพูดด้วยสักคำ', 'พอเช้า ประตูก็เปิด'],
    officer: 'เจ้าหน้าที่ตำรวจ',
    fined: 'จ่ายค่าปรับ {n} แล้วได้รับการปล่อยตัว',
    finedShort: 'เทกระเป๋าจ่ายไป {n} ส่วนที่ขาดดูเหมือนเขาจะปล่อยผ่าน',
    finedNone: 'ไม่มีเงินจะจ่าย เจ้าหน้าที่ถอนหายใจแล้วประทับตราเอกสารอย่างเดียว',
    released: 'ได้รับการปล่อยตัว ถนนยังมีกลิ่นแก๊สน้ำตาหลงเหลืออยู่',
  },
  en: {
    copWarn: 'The officer glares over his shield. One more hit and you are going in.',
    cuffed: ['Cold cuffs snap around your wrists.', 'Shoved into the back of the van. The siren wails overhead.'],
    station: 'Police station cell',
    cell: ['One strip light, one steel chair. Nobody said a word all night.', 'In the morning, the door opens.'],
    officer: 'Officer',
    fined: 'You pay the {n} fine and walk out.',
    finedShort: 'You empty your wallet: {n}. They let the rest slide.',
    finedNone: 'You had nothing to pay with. The officer sighs and just stamps the form.',
    released: 'Released. The street still smells of tear gas.',
  },
};

/** 169차 죽음 창 — 현실은 짧게 (죽음 사유 · 이번 생의 선행 · 악행 · 어디로 가는지 · 사후세계로 가기) · 지옥은 리스폰하기 · 천국(앞으로)은 부활하기 */
export interface T169d {
  good: string; evil: string;
  toHeaven: string; toHell: string; toBorder: string;
  go: string; respawn: string; respawnAt: string; revive: string;
}
export const X169d: Record<Lang, T169d> = {
  ko: { good: '이번 생의 선행', evil: '이번 생의 악행', toHeaven: '천국으로 가게 됩니다.', toHell: '지옥으로 가게 됩니다.', toBorder: '어느 쪽으로도 기울지 않았습니다. 경계의 해변으로 가게 됩니다.', go: '사후세계로 가기', respawn: '리스폰하기', respawnAt: '리스폰하기 · {n}층', revive: '부활하기' },
  th: { good: 'ความดีในชาตินี้', evil: 'ความชั่วในชาตินี้', toHeaven: 'คุณจะได้ไปสวรรค์', toHell: 'คุณจะต้องไปนรก', toBorder: 'ไม่เอนไปทางใดเลย คุณจะไปยังชายหาดแห่งเส้นแบ่ง', go: 'ไปยังโลกหลังความตาย', respawn: 'เกิดใหม่', respawnAt: 'เกิดใหม่ · ชั้น {n}', revive: 'ฟื้นคืนชีพ' },
  en: { good: 'Good deeds this life', evil: 'Evil deeds this life', toHeaven: 'You will go to Heaven.', toHell: 'You will go to Hell.', toBorder: 'You leaned neither way. You will go to the Shore of the Border.', go: 'Go to the afterlife', respawn: 'Respawn', respawnAt: 'Respawn · Floor {n}', revive: 'Revive' },
};
