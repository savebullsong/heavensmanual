/**
 * 335차 관리자 순간이동의 '할 일' — 할 일(337차 스물)마다 만나야 하는 사람과 곳.
 *   이름은 저마다의 글 파일에서 읽는다(이름을 바꾸면 여기도 따라 바뀐다). 자리는 적지 않는다 — 그 세계로 건너간 뒤 이름(w)이나 건물(b)로 찾는다.
 *   새 할 일을 만들면 여기에 한 줄을 더한다.
 */
import { t, type Lang } from './i18n.ts';
import { Q308T, type QId } from './quest308.ts';
import { X141 } from './i141.ts';
import { X200 } from './i200.ts';
import { X230 } from './i230.ts';
import { X311 } from './i311.ts';
import { X318 } from './i318.ts';
import { X319Q } from './i319q.ts';
import { X332 } from './i332.ts';
import { X335 } from './i335.ts';
import { X337 } from './i337.ts';
import { X342G } from './i342g.ts';
import { onsaFloor } from './onsa332.ts';
import type { Building } from './zone.ts';

export type QWhere = { w: 'real'; zone: string } | { w: 'hell'; floor: number } | { w: 'heaven' } | { w: 'isle' };
export interface QSpot {
  q: QId;
  /** 칩에 적는 이름 · 찾을 이의 이름 (없으면 건물까지만) */ name: string; who?: string;
  at: QWhere;
  /** 이 건물 안에 있다 */ inn?: (b: Building) => boolean;
  /** 언제 · 어떤 때 나오나 (늘 있는 이는 비운다) */ when?: string;
  /** 344차: 12층 신전 앞뜰 — 서버가 굴리는 몸은 곁에 가야 보인다 */ court?: boolean;
  /** 337차: 찾아가는 길이 따로 있는 곳 (거리에서 다가오는 전도사 · 가까운 종교시설 · 집의 회상 · 16층 계단) */ go?: 'street' | 'faith' | 'school' | 'stair';
}
type B2 = Building & { yunae?: boolean; lmk?: string; att?: string };

/** 할 일마다의 사람과 곳 (fut = 미래에서 온 남자가 지금 있는 구역 · owner = 신발 주인을 찾는 구역) */
export function questSpots(l: Lang, fut: string, owner: string | null): QSpot[] {
  const L = t(), Q = Q308T[l], X = X335[l], M = X318[l].keeper.n, P = X319Q[l].pearl, BB = X311[l].names, A = X337[l].admin, EV = X337[l].faith.name;
  const mosque = (b: Building) => (b as B2).lmk === 'dxmosque', tower = (b: Building) => b.cat === 'palace'; // 천국의 지붕 빌딩
  return [
    { q: 'book', name: Q.custName, who: Q.custName, at: { w: 'real', zone: 'seoul-gangnam' }, inn: (b) => !!(b as B2).yunae, when: X.tpSalon },
    { q: 'book', name: X200[l].goatName, who: X200[l].goatName, at: { w: 'isle' }, when: X.tpGoat },
    { q: 'paper', name: Q.futName, who: Q.futName, at: { w: 'real', zone: fut }, when: X.tpFuture },
    { q: 'collar', name: L.lukaName, who: L.lukaName, at: { w: 'hell', floor: 8 } },
    { q: 'collar', name: Q.petName, who: Q.petName, at: { w: 'hell', floor: 1 }, when: X.tpPet },
    { q: 'key', name: L.clavisName, who: L.clavisName, at: { w: 'hell', floor: 7 } },
    { q: 'noname', name: L.namelessName, who: L.namelessName, at: { w: 'hell', floor: 11 } },
    { q: 'kwonsa', name: L.kwonsaName, who: L.kwonsaName, at: { w: 'real', zone: 'seoul-gangnam' } },
    { q: 'bread', name: L.dumiShort, who: L.dumiShort, at: { w: 'hell', floor: 14 } },
    { q: 'debt', name: L.oremetName, who: L.oremetName, at: { w: 'hell', floor: 1 }, inn: (b) => String(b.cat) === 'atone', when: X.tpOrmet },
    { q: 'debt', name: X141[l].hardenName, who: X141[l].hardenName, at: { w: 'hell', floor: 12 }, court: true },
    { q: 'report', name: L.noeulName, who: L.noeulName, at: { w: 'heaven' } },
    { q: 'egg', name: `${L.twinBoy} · ${L.twinGirl}`, who: L.twinBoy, at: { w: 'heaven' } },
    { q: 'egg', name: X200[l].henName, at: { w: 'isle' } },
    { q: 'pill', name: L.hwanghon, who: L.hwanghon, at: { w: 'hell', floor: 15 }, when: X.tpDusk },
    { q: 'pill', name: L.dumpAngel, who: L.dumpAngel, at: { w: 'heaven' } },
    { q: 'zero', name: Q.zName, who: Q.zName, at: { w: 'heaven' }, inn: tower, when: X.tpZero },
    { q: 'dica', name: BB.dica, who: BB.dica, at: { w: 'real', zone: 'baba-centro' }, when: X.tpFisher },
    { q: 'busenv', name: BB.busman, who: BB.busman, at: { w: 'real', zone: 'baba-centro' } },
    { q: 'sacks', name: BB.carp, who: BB.carp, at: { w: 'real', zone: 'baba-centro' } },
    { q: 'shoe', name: M, who: M, at: { w: 'real', zone: 'dubai-marina' }, inn: mosque },
    { q: 'shoe', name: X.tpShoe, who: '#shoe', at: { w: 'real', zone: owner ?? 'dubai-marina' }, when: X.tpOwner },
    { q: 'pearl', name: P.sonName, who: P.sonName, at: { w: 'real', zone: 'dubai-marina' }, inn: mosque },
    { q: 'pearl', name: P.dadName, who: P.dadName, at: { w: 'real', zone: 'dubai-marina' }, inn: mosque },
    { q: 'pearl', name: X230[l].names.boatman, who: X230[l].names.boatman, at: { w: 'real', zone: 'dubai-marina' } },
    { q: 'letter', name: L.tempoName, who: L.tempoName, at: { w: 'hell', floor: 9 } },
    { q: 'letter', name: X.tpOffice, at: { w: 'heaven' }, inn: tower },
    { q: 'letter', name: X332[l].mora, who: X332[l].mora, at: { w: 'hell', floor: 16 } },
    { q: 'garlic', name: X332[l].onsa, who: X332[l].onsa, at: { w: 'hell', floor: onsaFloor() } }, // 342차 · 온사는 12분마다 층을 옮긴다
    { q: 'garlic', name: X342G[l].shop.name, at: { w: 'heaven' }, inn: (b) => (b as B2).att === 'hgrocer' },
    { q: 'garlic', name: L.hellGateTag, who: '#gate', at: { w: 'heaven' } },
    { q: 'faith', name: A.street, at: { w: 'real', zone: 'seoul-gangnam' }, go: 'street' },
    { q: 'faith', name: A.faithDoor, at: { w: 'real', zone: 'seoul-gangnam' }, go: 'faith' },
    { q: 'faith', name: A.school, at: { w: 'real', zone: 'seoul-gangnam' }, go: 'school' },
    { q: 'faith', name: A.stair, who: EV, at: { w: 'hell', floor: 16 }, go: 'stair' },
    { q: 'chop', name: A.salon, at: { w: 'real', zone: 'seoul-gangnam' }, inn: (b) => !!(b as B2).yunae },
    { q: 'chop', name: L.noeulName, who: L.noeulName, at: { w: 'heaven' } },
  ];
}
