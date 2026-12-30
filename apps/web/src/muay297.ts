/**
 * 297차 몽콘 장비 — 방콕 '얼음 밑 링'에서 이긴 사람에게만 돌아오는 무에타이 장비.
 *   스승의 몽콘(머리) · 쁘라찌앗(두 팔 — 손 칸). 파는 곳은 없다.
 * - 맨손일 때만 힘을 쓴다: 몽콘 맨손 공격 +5 · 치명타 +2 / 쁘라찌앗 맨손 공격 +4 · 공격 속도 +4%
 * - 둘을 함께 두르면 현실의 맨주먹 벌점(0.55배)이 풀리고 발차기가 섞인다 — 맨손이 일본도 한 자루에 조금 못 미치는 길이 된다 (방어구 칸 둘을 내준 값)
 * - 장비 활용 '와이크루': 스승에게 올리는 절 (7초 — 움직이면 끊긴다) → 5분 동안 맨손 공격 +3 · 체력 15% · 다시 하려면 10분
 * 받는 순서: 첫 우승 = 몽콘 · 그 뒤 두 번 더 이기면 쁘라찌앗 · 그다음부터는 이길 때마다 열에 하나꼴로 하나 더 (거래할 것) · 잃어버렸으면 열에 셋꼴로 그것부터
 */
import type { Lang } from './i18n.ts';

export const MONGKOL = 'mongkol', PRAJIOUD = 'prajioud';
/** 쁘라찌앗까지 더 이겨야 하는 수 · 둘 다 받은 뒤 하나 더 나올 확률 · 지니고 있지 않은 것이 있을 때의 확률 */
export const MUAY_NEXT = 2, MUAY_MORE = 0.1, MUAY_LOST = 0.3;
/** 와이크루: 절하는 시간 · 가호가 이어지는 시간 · 다시 하기까지 · 맨손 공격 덤 · 돌아오는 체력 */
export const WAI_S = 7, WAI_MS = 5 * 60_000, WAI_CD = 10 * 60_000, WAI_ATK = 3, WAI_HEAL = 0.15;

export interface MuayGot { /** 몽콘을 받은 때의 우승 수 (없으면 아직) */ mk?: number; /** 쁘라찌앗을 받았다 */ pj?: boolean }
/** 이번 우승의 물건 (wins = 이번을 넣은 우승 수 · lost = 받았지만 지금 지니지 않은 것) — null이면 상금만 */
export function muayPrize(wins: number, got: MuayGot, lost: string[] = [], r = Math.random(), r2 = Math.random()): string | null {
  if (got.mk === undefined) return MONGKOL;
  if (!got.pj) return wins - got.mk >= MUAY_NEXT ? PRAJIOUD : null;
  if (lost.length) return r < MUAY_LOST ? lost[Math.floor(r2 * lost.length)] : null;
  return r < MUAY_MORE ? (r2 < 0.5 ? MONGKOL : PRAJIOUD) : null;
}
/** 쁘라찌앗까지 남은 우승 (이미 받았거나 몽콘 전이면 0) */
export const muayLeft = (wins: number, got: MuayGot) => (got.mk === undefined || got.pj ? 0 : Math.max(0, MUAY_NEXT - (wins - got.mk)));

interface M297 {
  fist: string; crit: string; setOne: string; setTwo: string; wai: string; waiStop: string; waiTip: string;
  /** 346차 */ kruName: string; crownLines: string[]; armLines: string[]; moreLines: string[]; got: string; left: string;
  start: string[]; mid: string[]; done: string[]; doneToast: string; ringHush: string; cut: string; over: string;
  fight: string; here: string; wait: string; busyOn: string;
  /** 링의 주인 쩨홍이 흘리는 말: 아직 못 받은 것 */ promoMk: string; promoPj: string;
}
export const X297: Record<Lang, M297> = {
  ko: {
    fist: '맨손일 때 공격력 +{n}', crit: ' · 치명타율 +{n}%', setOne: '쁘라찌앗과 함께 두르면 맨주먹이 제 무게로 들어가고 발차기가 섞인다', setTwo: '몽콘과 함께 두르면 맨주먹이 제 무게로 들어가고 발차기가 섞인다',
    wai: '와이크루', waiStop: '와이크루 그만두기', waiTip: '장비 활용: 와이크루 — 스승에게 절을 올리면 5분 동안 맨손 공격력 +{n}',
    kruName: '늙은 크루', crownLines: ['(줄 밖에서 흰 수염의 크루가 걸어온다. 두 손에 무언가를 받쳐 들었다.)', '고개 숙여. 이건 내가 스승한테 받은 거다. 스승은 그 스승한테 받았고.', '(이마에 몽콘이 얹힌다. 꼰 실에서 향냄새와 오래된 땀 냄새가 난다.)'],
    armLines: ['또 너냐. 팔 내밀어.', '어떤 놈은 어머니 치맛단을 찢어 감았지. 네 건 링 줄을 묶던 천이다. 끊어진 적이 없어.', '(두 팔에 쁘라찌앗이 단단히 묶인다.)'],
    moreLines: ['(크루가 허리춤에서 낡은 천 꾸러미를 꺼내 내민다.)', '이건 먼저 간 녀석이 남긴 거다. 묶을 팔이 없어진 지 오래됐지.', '네가 쓰든 누굴 주든 해라. 서랍에 넣어 두지만 마라.'],
    got: '{item}을(를) 받았다', left: '쁘라찌앗까지 {n}번 더',
    start: ['(무릎을 꿇고, 두 손을 모은다.)', '(이마를 바닥에 댄다. 한 번은 스승에게.)'],
    mid: ['(두 번째 절은 이 자리를 지나간 사람들에게.)', '(두 번째 절은 나를 때려눕혔던 사람들에게.)', '(두 번째 절은 밥을 먹여 준 사람에게.)'],
    done: ['(세 번째 절은 아직 쓰러지지 않은 나에게.)', '(일어선다. 발바닥에 바닥이 또렷하다.)', '(숨이 길어졌다. 주먹이 가볍다.)'],
    doneToast: '스승의 가호 — 5분 동안 맨손 공격력 +{n}', ringHush: '관중석이 숨을 죽였다가, 한꺼번에 박수를 친다', cut: '절이 끊겼다 — 처음부터 다시 올려야 한다', over: '스승의 가호가 가라앉았다',
    fight: '싸우는 중에는 절을 올릴 수 없다', here: '여기서는 절을 올릴 수 없다', wait: '스승은 하루 종일 절만 받지 않는다 — {n}분 뒤에 다시', busyOn: '스승의 가호가 아직 이어지고 있다 — {n}분 남았다',
    promoMk: '아, 그리고. 이기면 크루 영감이 링에 올라올 거야. 그 영감, 끝까지 서 있던 놈 이마에만 뭘 씌워 주거든.', promoPj: '영감이 요즘 천을 고르더라. {n}번 더 이기면 네 팔에 감아 줄 모양이야.',
  },
  th: {
    fist: 'พลังโจมตีมือเปล่า +{n}', crit: ' · โอกาสคริติคอล +{n}%', setOne: 'สวมคู่กับประเจียด หมัดเปล่าจะลงเต็มน้ำหนักและมีเตะแทรก', setTwo: 'สวมคู่กับมงคล หมัดเปล่าจะลงเต็มน้ำหนักและมีเตะแทรก',
    wai: 'ไหว้ครู', waiStop: 'หยุดไหว้ครู', waiTip: 'ใช้อุปกรณ์: ไหว้ครู — กราบครูแล้วพลังโจมตีมือเปล่า +{n} นาน 5 นาที',
    kruName: 'ครูมวยเฒ่า', crownLines: ['(ครูเคราขาวเดินมาจากนอกเชือก สองมือประคองของบางอย่างมา)', 'ก้มหัวลง อันนี้ข้าได้มาจากครูของข้า ครูของข้าก็ได้มาจากครูของเขา', '(มงคลสวมลงบนหน้าผาก เส้นด้ายถักมีกลิ่นธูปกับกลิ่นเหงื่อเก่า ๆ)'],
    armLines: ['เอ็งอีกแล้วเหรอ ยื่นแขนมา', 'บางคนฉีกชายผ้าถุงแม่มาพัน ของเอ็งเป็นผ้าที่เคยมัดเชือกเวที ไม่เคยขาดสักครั้ง', '(ประเจียดถูกผูกแน่นที่ต้นแขนทั้งสองข้าง)'],
    moreLines: ['(ครูดึงห่อผ้าเก่าๆ ออกจากเอวแล้วยื่นให้)', 'ของเด็กคนหนึ่งที่ไปก่อนแล้ว ไม่มีแขนให้ผูกมานานแล้วล่ะ', 'จะใช้เองหรือจะให้ใครก็ได้ แต่อย่าเอาไปเก็บไว้ในลิ้นชัก'],
    got: 'ได้รับ{item}', left: 'ชนะอีก {n} ครั้งจะได้ประเจียด',
    start: ['(คุกเข่าลง พนมมือ)', '(ก้มกราบลงกับพื้น ครั้งแรกให้ครู)'],
    mid: ['(กราบครั้งที่สองให้คนที่เคยผ่านที่ตรงนี้ไป)', '(กราบครั้งที่สองให้คนที่เคยน็อกเรา)', '(กราบครั้งที่สองให้คนที่เลี้ยงข้าวเรามา)'],
    done: ['(กราบครั้งที่สามให้ตัวเองที่ยังไม่ล้ม)', '(ลุกขึ้นยืน ฝ่าเท้ารู้สึกถึงพื้นชัดเจน)', '(ลมหายใจยาวขึ้น หมัดเบาขึ้น)'],
    doneToast: 'ครูคุ้มครอง — พลังโจมตีมือเปล่า +{n} นาน 5 นาที', ringHush: 'ทั้งสนามเงียบกริบ แล้วเสียงปรบมือก็ดังขึ้นพร้อมกัน', cut: 'ไหว้ครูไม่จบ — ต้องเริ่มใหม่ตั้งแต่ต้น', over: 'แรงคุ้มครองของครูจางลงแล้ว',
    fight: 'ไหว้ครูตอนกำลังสู้ไม่ได้', here: 'ไหว้ครูตรงนี้ไม่ได้', wait: 'ครูไม่ได้นั่งรับไหว้ทั้งวันหรอก — อีก {n} นาทีค่อยมาใหม่', busyOn: 'ครูยังคุ้มครองอยู่ — เหลืออีก {n} นาที',
    promoMk: 'อ้อ อีกอย่าง ถ้าชนะ ครูเฒ่าจะขึ้นเวทีมาเอง แกสวมของให้เฉพาะคนที่ยืนอยู่จนจบเท่านั้นนะ', promoPj: 'ช่วงนี้ครูเฒ่านั่งเลือกผ้าอยู่ ชนะอีก {n} ครั้งคงได้พันแขนให้แก',
  },
  en: {
    fist: 'Barehanded attack +{n}', crit: ' · crit chance +{n}%', setOne: 'Worn with the prajioud: bare fists land at full weight and kicks mix in', setTwo: 'Worn with the mongkol: bare fists land at full weight and kicks mix in',
    wai: 'Wai kru', waiStop: 'Stop the wai kru', waiTip: 'Gear use: wai kru — bow to your teacher for barehanded attack +{n} for 5 minutes',
    kruName: 'Old kru', crownLines: ['(An old kru with a white beard walks up from outside the ropes, carrying something in both hands.)', 'Head down. My teacher gave me this. His teacher gave it to him.', '(The mongkol settles on your brow. The braid smells of incense and old sweat.)'],
    armLines: ['You again. Give me your arms.', "Some boys tear a strip from their mother's skirt. Yours held the ring ropes together. It has never snapped.", '(The prajioud are tied tight around both arms.)'],
    moreLines: ['(The kru takes an old cloth bundle from his waistband and holds it out.)', 'A boy who went ahead of us left this. It hasn’t had an arm to be tied to for a long time.', 'Use it or give it to someone. Just don’t leave it in a drawer.'],
    got: 'You received: {item}', left: '{n} more wins until the prajioud',
    start: ['(You kneel and press your palms together.)', '(Forehead to the floor. The first bow is for the teacher.)'],
    mid: ['(The second bow is for everyone who passed through here.)', '(The second bow is for the ones who knocked you down.)', '(The second bow is for whoever kept you fed.)'],
    done: ['(The third bow is for you, still not down.)', '(You stand. The floor is clear under your soles.)', '(Your breath runs longer. Your fists feel light.)'],
    doneToast: "Teacher's blessing — barehanded attack +{n} for 5 minutes", ringHush: 'The stands hold their breath, then clap all at once', cut: 'The bow was broken off — you will have to start over', over: "The teacher's blessing has faded",
    fight: 'You cannot bow in the middle of a fight', here: 'You cannot perform the wai kru here', wait: 'A teacher does not sit for bows all day — try again in {n} min', busyOn: "The teacher's blessing is still with you — {n} min left",
    promoMk: "Oh, and if you win, the old kru will climb up himself. He only crowns the one still standing.", promoPj: "The old man has been picking out cloth lately. {n} more wins and he will tie it on your arms.",
  },
};
