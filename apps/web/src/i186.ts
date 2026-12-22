/**
 * 186차: 탈루스 — 홀짝 1.9배 · 목숨 걸기는 주사위 하나(1~6 중 하나를 맞히면 1.9배)
 */
import type { Lang } from './i18n.ts';

export interface T186 {
  /** 홀짝 단추 · 판돈 단추에 붙는 '맞히면' · 맞혔을 때 */
  odd: string; even: string; ifWin: string; win: string;
  /** 목숨 걸기 (주사위 하나) */
  lifeAsk: string; lifePick: string; lifeNum: string; lifeRoll: string;
  lifeWin: string[]; lifeLose: string[];
}

export const X186: Record<Lang, T186> = {
  ko: {
    odd: '홀에 걸기 · 맞히면 1.9배', even: '짝에 걸기 · 맞히면 1.9배', ifWin: '맞히면 {p}닢',
    win: '맞혔군. {b}닢 걸어 {p}닢 — 1.9배다. 가져가.',
    lifeAsk: '(탈루스가 산탄총을 무릎에 올려놓는다.) 지갑의 노전 {n}닢 전부. 주사위는 하나만 던진다. 1부터 6까지 숫자 하나를 골라. 맞히면 1.9배, 틀리면… 이걸로 셈하지.',
    lifePick: '숫자 하나. 한 번만 묻는다.',
    lifeNum: '{n}',
    lifeRoll: '(뼈주사위 하나가 컵 안에서 오래 구른다. 탈루스의 손가락이 방아쇠에 걸려 있다.)',
    lifeWin: ['…{d}. 네 숫자다. {n}닢, 1.9배. 가져가. 다음엔 운이 없을 거다.', '{d}. 살았네. {n}닢이다. 총은 내려놓지 않을 거야.', '…{d}. 여섯 개 중에 하나를 맞히다니. {n}닢. 꺼져라, 내 마음 바뀌기 전에.'],
    lifeLose: ['{d}. 네 숫자가 아니다.', '…{d}. 미안하게 됐다.', '{d}. 여섯 번에 다섯 번은 이렇게 끝난다.'],
  },
  th: {
    odd: 'วางคี่ · ทายถูกได้ 1.9 เท่า', even: 'วางคู่ · ทายถูกได้ 1.9 เท่า', ifWin: 'ทายถูกได้ {p} โอบอล',
    win: 'ทายถูก วาง {b} โอบอลได้ {p} โอบอล — 1.9 เท่า เอาไป',
    lifeAsk: '(ทาลุสวางปืนลูกซองไว้บนเข่า) โอบอลทั้ง {n} เหรียญในกระเป๋าเงินเจ้า ข้าจะทอยลูกเต๋าลูกเดียว เลือกเลขหนึ่งตัวจาก 1 ถึง 6 ทายถูกได้ 1.9 เท่า ทายผิด… ปืนนี่จะคิดบัญชีเอง',
    lifePick: 'เลขหนึ่งตัว ถามครั้งเดียว',
    lifeNum: '{n}',
    lifeRoll: '(ลูกเต๋ากระดูกลูกเดียวกลิ้งในถ้วยอยู่นาน นิ้วของทาลุสคล้องอยู่ที่ไก)',
    lifeWin: ['…{d} เลขของเจ้า {n} โอบอล 1.9 เท่า เอาไป คราวหน้าโชคจะไม่ดีแบบนี้', '{d} รอดไป {n} โอบอล แต่ข้าจะไม่วางปืน', '…{d} หนึ่งในหก ทายถูกจนได้ {n} โอบอล ไปซะก่อนข้าจะเปลี่ยนใจ'],
    lifeLose: ['{d} ไม่ใช่เลขของเจ้า', '…{d} เสียใจด้วย', '{d} หกครั้งจบแบบนี้ห้าครั้ง'],
  },
  en: {
    odd: 'Bet on odd · pays 1.9×', even: 'Bet on even · pays 1.9×', ifWin: 'Win {p} obols',
    win: 'You called it. You bet {b} obols and won {p} obols — 1.9×. Take it.',
    lifeAsk: '(Talus lays the shotgun across his knees.) Every one of the {n} obols in your purse. One die, that’s all I throw. Pick a number from 1 to 6. Hit it and you get 1.9×. Miss and… this settles the bill.',
    lifePick: 'One number. I ask once.',
    lifeNum: '{n}',
    lifeRoll: '(A single bone die rolls a long time in the cup. Talus’s finger rests on the trigger.)',
    lifeWin: ['…{d}. Your number. {n} obols, 1.9×. Take them. Your luck won’t hold next time.', '{d}. You live. {n} obols. I’m not putting the gun down.', '…{d}. One in six, and you hit it. {n} obols. Go, before I change my mind.'],
    lifeLose: ['{d}. Not your number.', '…{d}. Sorry about this.', '{d}. Five times in six, it ends like this.'],
  },
};
