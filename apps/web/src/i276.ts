/**
 * 276차 — 상점의 말은 그 가게 사람의 입으로.
 *   미스 황(현실 우주새) · 황혼(지옥 유황새) · 황색날개(천국 가게) · 앵무새(보관 우리)
 *   예전엔 가게 안에서도 '깃털이 모자라다'처럼 해설투가 섞였다 → 그 자리에 선 사람이 대답한다 (줄마다 몇 가지씩 — 같은 말만 반복하지 않게).
 * 그리고 쉬거나 조는 · 자는 중에 더위 · 추위 · 위험한 땅에 다치면 깨어나며 혼잣말.
 */
import type { Lang } from './i18n.ts';

export type Seller = 'hwang' | 'hw' | 'yw';
export type SvKey = 'noFeather' | 'login' | 'off' | 'netErr' | 'nameBad' | 'noneHave' | 'many' | 'boughtMerc' | 'boughtLift' | 'boughtGood' | 'ate';
export type ParrotKey = 'cageEmpty' | 'cageFull' | 'cageMaxed' | 'cageNothingBag' | 'cageStored' | 'cageExpanded';

export interface Tx276 {
  /** 가게 사람마다의 대답 — {have} {need} {item} {name} {n} */
  sv: Record<Seller, Record<SvKey, string[]>>;
  /** 보관 우리의 앵무새 — 짧게, 같은 말을 두 번 */
  parrot: Record<ParrotKey, string[]>;
  /** 잠결에 다쳐 깼다 (내 머리 위 말풍선) */
  wake: { heat: string[]; cold: string[]; hazard: string[] };
  /** 다른 가게 · 창구의 사람: 가구점 점원 · 몰로(고물 더미) · 템포(우체국) · 쓰레기장 천사 */
  furn: { bought: string[]; sold: string[]; removed: string[] };
  mollo: { nothing: string[] };
  post: { sent: string[]; nothing: string[]; got: string[] };
  dump: { done: string[]; money: string[] };
}

export const X276: Record<Lang, Tx276> = {
  ko: {
    sv: {
      hwang: {
        noFeather: ['깃털이 모자라요. 지금 {have}개, 이건 {need}개가 필요해요.', '어머, 깃털이 조금 모자라네요. ({have} / {need})', '아쉽지만 깃털이 모자라요. {need}개는 있어야 드릴 수 있어요. (지금 {have}개)'],
        login: ['깃털은 손님 계정 장부에 적어 드려요. 로그인하시면 바로 쓰실 수 있어요.', '로그인부터 해 주세요. 깃털은 장부에 이름이 있어야 적을 수 있거든요.'],
        off: ['깃털 장부가 아직 안 열렸어요. 조금만 기다려 주세요.', '장부를 아직 펼치지 못했어요. 준비되면 꼭 알려 드릴게요.'],
        netErr: ['어머, 장부가 잠깐 안 넘어가네요. 조금 있다가 다시 해 볼게요.', '장부 쪽이 잠시 먹통이에요. 잠깐 뒤에 다시 부탁드려요.'],
        nameBad: ['이름은 1~12자로 지어 주세요. 꺾쇠나 중괄호는 장부에 못 적어요.'],
        noneHave: ['{item}은(는) 지금 갖고 계시지 않아요.', '찾아봤는데, {item}은(는) 안 갖고 계시네요.'],
        many: ['권속 계약은 서른 개까지만 맺을 수 있어요. 장부에 더는 자리가 없어요.'],
        boughtMerc: ['{name}, 30일 계약으로 장부에 적었어요. 지옥에서 가방 깃털 칸으로 부르시면 곁에 설 거예요.', '계약 끝났어요. {name}, 30일 동안 손님 편이에요. 지옥에서 가방 깃털 칸으로 불러 주세요.'],
        boughtLift: ['이용권 {n}장, 가방 깃털 칸에 넣어 드렸어요.', '{n}장 드렸어요. 가방 깃털 칸에서 쓰시면 돼요.'],
        boughtGood: ['{item}, 가방 깃털 칸에 넣어 드렸어요.', '여기요, {item}. 가방 깃털 칸에 있어요.'],
        ate: ['{item}, 여기서 바로 드시게요? 맛있게 드세요.', '천천히 드세요. {item}은(는) 따뜻할 때가 제일 맛있어요.'],
      },
      hw: {
        noFeather: ['깃털이 모자라요. 지금 {have}개, 필요한 건 {need}개.', '모자라네요. 깃털 {need}개는 있어야 해요. (지금 {have}개)', '지옥에서도 셈은 셈이에요. 깃털이 모자라요. ({have} / {need})'],
        login: ['깃털은 계정 장부에 적혀요. 로그인부터 하고 오세요.', '이름 없는 영혼에게는 장부를 펼 수 없어요. 로그인하세요.'],
        off: ['깃털 장부가 아직 닫혀 있어요. 열리면 알려 드릴게요.', '장부는 아직이에요. 조금 더 기다리세요.'],
        netErr: ['장부가 위층에 닿지 않네요. 잠시 뒤에 다시요.', '열기 때문인지 장부가 안 넘어가요. 조금 있다 다시 해요.'],
        nameBad: ['이름은 1~12자. 꺾쇠나 중괄호는 장부가 받아 주지 않아요.'],
        noneHave: ['{item}은(는) 갖고 있지 않으시네요.', '지금 짐에 {item}은(는) 없어요.'],
        many: ['권속은 서른까지예요. 더 묶으면 장부가 타요.'],
        boughtMerc: ['{name}, 30일 계약 맺었어요. 가방 깃털 칸으로 부르면 곁에 서요.', '장부에 적었어요. {name}, 30일이에요. 가방 깃털 칸에서 부르세요.'],
        boughtLift: ['이용권 {n}장. 가방 깃털 칸에 넣었어요.', '{n}장이에요. 깃털 칸에서 쓰세요.'],
        boughtGood: ['{item}, 가방 깃털 칸에 넣었어요.', '받으세요, {item}. 깃털 칸에 있어요.'],
        ate: ['{item}, 여기서 드시게요? 천천히요. 지옥에서도 체하면 아파요.', '드세요. 다 먹을 때까지는 아무도 안 건드려요.'],
      },
      yw: {
        noFeather: ['깃털이 조금 모자라요. ({have} / {need}) 천천히 모으셔도 괜찮아요.', '깃털 {need}개가 필요해요. 지금은 {have}개예요.'],
        login: ['깃털은 계정 장부에 적어요. 로그인하시면 바로 도와드릴게요.'],
        off: ['깃털 장부는 아직 준비 중이에요. 조금만 기다려 주세요.'],
        netErr: ['장부가 구름에 가렸나 봐요. 잠시 뒤에 다시 해 볼게요.', '장부가 잠깐 대답이 없네요. 조금 뒤에 다시 해요.'],
        nameBad: ['이름은 1~12자로 부탁드려요. 꺾쇠나 중괄호는 쓸 수 없어요.'],
        noneHave: ['{item}은(는) 지금 갖고 계시지 않네요.'],
        many: ['권속 계약은 서른까지예요. 더는 맺을 수 없어요.'],
        boughtMerc: ['{name}, 30일 계약이에요. 지옥에서 가방 깃털 칸으로 부르시면 와요.'],
        boughtLift: ['이용권 {n}장, 깃털 칸에 넣어 드렸어요.'],
        boughtGood: ['{item}, 깃털 칸에 넣어 드렸어요.', '여기 있어요, {item}. 깃털 칸을 보세요.'],
        ate: ['{item}, 여기서 드시고 가세요. 천천히요.'],
      },
    },
    parrot: {
      cageEmpty: ['텅 비었어. 텅 비었어.', '아무것도 없어. 잡동사니뿐.'],
      cageFull: ['꽉 찼어! 같은 건 더 들어가. 새 건 칸을 늘리든가, 뭘 꺼내든가.', '자리 없어. 자리 없어. 같은 거면 몰라도.'],
      cageMaxed: ['더는 안 늘어.', '이게 끝이야. 더 안 넓어져.'],
      cageNothingBag: ['맡길 게 없잖아.', '빈손이네. 빈손이네.'],
      cageStored: ['{item} {n}개, 넣었어. 넣었어.', '{item} {n}개 받았어.'],
      cageExpanded: ['(앵무새가 창살을 한 칸 밀어낸다.) 넓혔어! 이제 {m}칸.', '(창살이 덜컹 밀려난다.) {m}칸. {m}칸.'],
    },
    wake: {
      heat: ['덥다… 땀에 젖어 눈이 떠졌다.', '숨이 턱 막혀 잠이 깼다.', '등이 달아올라 벌떡 일어났다.'],
      cold: ['추워서 눈이 떠졌다.', '이가 딱딱 부딪혀 잠이 달아났다.', '발끝이 시려 깼다.'],
      hazard: ['뜨거! 잠결에도 몸이 먼저 튀어 올랐다.', '바닥이 살을 문다 — 잠이 확 깼다.'],
    },
    furn: {
      bought: ['{item}, 사 두셨어요. 건물 관리에서 원하시는 자리에 놓으세요.', '{item} 장부에 올렸어요. 설치는 건물 관리에서 하시면 돼요.'],
      sold: ['{item}, 반값에 사들일게요.', '{item}은(는) 제가 반값에 가져갈게요.'],
      removed: ['{item}, 치워 드렸어요.', '{item} 걷어 냈어요. 자리가 넓어졌네요.'],
    },
    mollo: { nothing: ['뜯을 게 없잖아. 입은 건 안 뜯어. 몸까지 뜯을 순 없지.', '빈 자루로 왔네. 입고 있는 건 안 건드려.'] },
    post: {
      sent: ['{who}님 앞으로 부쳤어요. 내일 이맘때 도착해요.', '접수했어요. {who}님께, 내일 이맘때요. 시계가 다 달라도 그건 맞아요.'],
      nothing: ['부칠 만한 게 없으시네요.', '가방이 가볍네요. 부칠 게 없어요.'],
      got: ['{item}, 여기 있어요. 잘 도착했어요.', '왔어요. {item}이요. 서명은 안 하셔도 돼요.'],
    },
    dump: {
      done: ['{item} {n}개, 받았어요. 누가 한때 아끼던 거겠죠.', '{item} {n}개, 여기 두고 가세요. 잘 묻어 둘게요.'],
      money: ['천국 돈 {p}… 정말 버리시는 거예요? (천사가 한숨을 쉰다.)', '{p}를 버리시네요. (천사가 한숨을 쉰다.) 아까워라.'],
    },
  },
  th: {
    sv: {
      hwang: {
        noFeather: ['ขนนกไม่พอค่ะ ตอนนี้มี {have} แต่ชิ้นนี้ต้องใช้ {need}', 'อุ๊ย ขนนกขาดไปนิดค่ะ ({have} / {need})', 'เสียดายจัง ขนนกไม่พอค่ะ ต้องมีอย่างน้อย {need} ถึงจะให้ได้ (ตอนนี้ {have})'],
        login: ['ขนนกจะจดไว้ในสมุดบัญชีของคุณลูกค้าค่ะ ล็อกอินแล้วใช้ได้ทันทีเลย', 'ล็อกอินก่อนนะคะ ต้องมีชื่อในสมุดบัญชีถึงจะจดขนนกให้ได้'],
        off: ['สมุดบัญชีขนนกยังไม่เปิดค่ะ รอหน่อยนะคะ', 'ยังกางสมุดบัญชีไม่ได้เลยค่ะ พร้อมเมื่อไหร่จะบอกนะคะ'],
        netErr: ['อุ๊ย สมุดบัญชีค้างไปแป๊บนึงค่ะ เดี๋ยวลองใหม่นะคะ', 'ฝั่งสมุดบัญชีไม่ตอบชั่วคราวค่ะ รอสักครู่แล้วลองใหม่นะคะ'],
        nameBad: ['ตั้งชื่อ 1–12 ตัวอักษรนะคะ เครื่องหมาย < > กับ { } จดลงสมุดไม่ได้ค่ะ'],
        noneHave: ['ตอนนี้คุณไม่มี{item}ติดตัวนะคะ', 'หาให้แล้วค่ะ แต่ไม่มี{item}อยู่เลย'],
        many: ['สัญญาบริวารทำได้สูงสุดสามสิบฉบับค่ะ ในสมุดไม่มีที่ว่างแล้ว'],
        boughtMerc: ['{name} จดสัญญา 30 วันไว้แล้วค่ะ อยู่ในนรกเรียกจากช่องขนนกในกระเป๋าได้เลย', 'เรียบร้อยค่ะ {name} อยู่ข้างคุณ 30 วัน ในนรกเรียกจากช่องขนนกในกระเป๋านะคะ'],
        boughtLift: ['ตั๋ว {n} ใบ ใส่ไว้ในช่องขนนกของกระเป๋าแล้วค่ะ', 'ให้ไป {n} ใบแล้วนะคะ ใช้จากช่องขนนกในกระเป๋าได้เลย'],
        boughtGood: ['{item} ใส่ไว้ในช่องขนนกของกระเป๋าแล้วค่ะ', 'นี่ค่ะ {item} อยู่ในช่องขนนกนะคะ'],
        ate: ['{item} จะทานที่นี่เลยเหรอคะ ทานให้อร่อยนะคะ', 'ค่อย ๆ ทานนะคะ {item} อร่อยที่สุดตอนยังอุ่น ๆ'],
      },
      hw: {
        noFeather: ['ขนนกไม่พอค่ะ มีอยู่ {have} ต้องใช้ {need}', 'ไม่พอนะคะ ต้องมีขนนก {need} (ตอนนี้ {have})', 'ถึงจะเป็นนรก บัญชีก็คือบัญชีค่ะ ขนนกไม่พอ ({have} / {need})'],
        login: ['ขนนกถูกจดในสมุดบัญชีของบัญชีผู้ใช้ค่ะ ไปล็อกอินก่อนนะคะ', 'วิญญาณไร้ชื่อ ฉันกางสมุดให้ไม่ได้ค่ะ ล็อกอินก่อน'],
        off: ['สมุดบัญชีขนนกยังปิดอยู่ค่ะ เปิดเมื่อไหร่จะบอก', 'ยังไม่ได้ค่ะ รออีกหน่อย'],
        netErr: ['สมุดบัญชีส่งไปไม่ถึงชั้นบนค่ะ อีกสักพักค่อยลองใหม่', 'คงเพราะความร้อน สมุดเลยไม่ยอมพลิก เดี๋ยวลองใหม่นะคะ'],
        nameBad: ['ชื่อ 1–12 ตัวอักษร เครื่องหมาย < > กับ { } สมุดไม่รับค่ะ'],
        noneHave: ['คุณไม่มี{item}นะคะ', 'ในสัมภาระตอนนี้ไม่มี{item}ค่ะ'],
        many: ['บริวารได้แค่สามสิบค่ะ ผูกมากกว่านี้สมุดไหม้แน่'],
        boughtMerc: ['{name} ทำสัญญา 30 วันแล้วค่ะ เรียกจากช่องขนนกในกระเป๋า เดี๋ยวก็มายืนข้าง ๆ', 'จดลงสมุดแล้วค่ะ {name} 30 วัน เรียกจากช่องขนนกในกระเป๋านะคะ'],
        boughtLift: ['ตั๋ว {n} ใบ ใส่ไว้ในช่องขนนกแล้วค่ะ', '{n} ใบค่ะ ใช้จากช่องขนนกนะคะ'],
        boughtGood: ['{item} ใส่ไว้ในช่องขนนกของกระเป๋าแล้วค่ะ', 'รับไปค่ะ {item} อยู่ในช่องขนนก'],
        ate: ['{item} จะกินที่นี่เหรอคะ ค่อย ๆ นะคะ ในนรกจุกก็เจ็บเหมือนกัน', 'กินเถอะค่ะ จนกว่าจะหมดไม่มีใครมายุ่ง'],
      },
      yw: {
        noFeather: ['ขนนกยังไม่พอค่ะ ({have} / {need}) ค่อย ๆ สะสมก็ได้นะคะ', 'ต้องใช้ขนนก {need} ค่ะ ตอนนี้มี {have}'],
        login: ['ขนนกจะจดไว้ในสมุดบัญชีของบัญชีผู้ใช้ค่ะ ล็อกอินแล้วจะช่วยทันทีเลย'],
        off: ['สมุดบัญชีขนนกยังเตรียมอยู่ค่ะ รอสักหน่อยนะคะ'],
        netErr: ['สมุดบัญชีคงโดนเมฆบังอยู่ค่ะ เดี๋ยวลองใหม่นะคะ', 'สมุดเงียบไปแป๊บหนึ่งค่ะ อีกสักครู่ลองใหม่นะคะ'],
        nameBad: ['ขอชื่อ 1–12 ตัวอักษรนะคะ ใช้ < > กับ { } ไม่ได้ค่ะ'],
        noneHave: ['ตอนนี้คุณไม่มี{item}นะคะ'],
        many: ['สัญญาบริวารได้ถึงสามสิบค่ะ มากกว่านั้นทำไม่ได้แล้ว'],
        boughtMerc: ['{name} สัญญา 30 วันค่ะ อยู่ในนรกเรียกจากช่องขนนกในกระเป๋าแล้วจะมานะคะ'],
        boughtLift: ['ตั๋ว {n} ใบ ใส่ไว้ในช่องขนนกแล้วค่ะ'],
        boughtGood: ['{item} ใส่ไว้ในช่องขนนกแล้วค่ะ', 'นี่ค่ะ {item} ดูที่ช่องขนนกนะคะ'],
        ate: ['{item} ทานที่นี่ก่อนไปนะคะ ค่อย ๆ ทาน'],
      },
    },
    parrot: {
      cageEmpty: ['ว่างเปล่า ว่างเปล่า', 'ไม่มีอะไรเลย มีแต่ของเกะกะ'],
      cageFull: ['เต็มแล้ว! ของเดิมใส่เพิ่มได้ ของใหม่ต้องขยายช่องหรือเอาอะไรออก', 'ไม่มีที่ ไม่มีที่ ถ้าของเดิมก็อีกเรื่อง'],
      cageMaxed: ['ขยายไม่ได้แล้ว', 'สุดแค่นี้แหละ กว้างกว่านี้ไม่ได้'],
      cageNothingBag: ['ไม่มีอะไรจะฝากนี่', 'มือเปล่า มือเปล่า'],
      cageStored: ['{item} {n} ชิ้น ใส่แล้ว ใส่แล้ว', 'รับ {item} {n} ชิ้นแล้ว'],
      cageExpanded: ['(นกแก้วดันซี่กรงออกไปอีกช่อง) ขยายแล้ว! ตอนนี้ {m} ช่อง', '(ซี่กรงถูกดันออกดังแกร๊ก) {m} ช่อง {m} ช่อง'],
    },
    wake: {
      heat: ['ร้อน… เหงื่อท่วมจนลืมตาตื่น', 'หายใจไม่ออกจนสะดุ้งตื่น', 'หลังร้อนผ่าวจนลุกพรวด'],
      cold: ['หนาวจนลืมตาตื่น', 'ฟันกระทบกันจนหายง่วง', 'ปลายเท้าเย็นเฉียบจนตื่น'],
      hazard: ['ร้อน! ร่างกายเด้งขึ้นก่อนจะรู้ตัว', 'พื้นกัดเนื้อ — ตาสว่างทันที'],
    },
    furn: {
      bought: ['ซื้อ{item}ไว้แล้วค่ะ ไปวางตรงที่ชอบได้ที่การจัดการอาคารนะคะ', 'ลง{item}ในบัญชีแล้วค่ะ ติดตั้งได้ที่การจัดการอาคาร'],
      sold: ['{item} รับซื้อครึ่งราคานะคะ', '{item} ฉันรับไปในราคาครึ่งหนึ่งค่ะ'],
      removed: ['เก็บ{item}ให้แล้วค่ะ', 'ยก{item}ออกแล้วค่ะ ห้องโล่งขึ้นเลยนะคะ'],
    },
    mollo: { nothing: ['ไม่มีอะไรให้แยกนี่ ของที่ใส่อยู่ฉันไม่แตะ จะให้แยกถึงตัวก็ไม่ได้', 'มากระสอบเปล่าเลยเหรอ ของที่สวมอยู่ฉันไม่ยุ่ง'] },
    post: {
      sent: ['ส่งถึงคุณ{who}แล้วครับ พรุ่งนี้เวลานี้ถึง', 'รับไว้แล้วครับ ถึงคุณ{who} พรุ่งนี้เวลาเดียวกัน นาฬิกาจะไม่ตรงกันแต่เรื่องนี้ตรงครับ'],
      nothing: ['ไม่มีอะไรน่าส่งนะครับ', 'กระเป๋าเบาจัง ไม่มีอะไรจะส่งครับ'],
      got: ['{item} นี่ครับ มาถึงเรียบร้อย', 'มาแล้วครับ {item} ไม่ต้องเซ็นรับนะครับ'],
    },
    dump: {
      done: ['รับ{item} {n} ชิ้นไว้แล้วค่ะ คงเคยเป็นของรักของใครสักคน', 'วาง{item} {n} ชิ้นไว้ตรงนี้เลยค่ะ ฉันจะฝังไว้อย่างดี'],
      money: ['เงินสวรรค์ {p}… จะทิ้งจริง ๆ เหรอคะ (เทวดาถอนหายใจ)', 'ทิ้ง {p} เลยเหรอคะ (เทวดาถอนหายใจ) น่าเสียดายจัง'],
    },
  },
  en: {
    sv: {
      hwang: {
        noFeather: ['Not enough feathers, I’m afraid. You have {have}; this one needs {need}.', 'Oh — you’re a few feathers short. ({have} / {need})', 'Sorry, not quite enough feathers. I need {need} before I can hand it over. (You have {have}.)'],
        login: ['Feathers go in your account’s ledger. Log in and you can use them right away.', 'Log in first, please. I can only write feathers next to a name.'],
        off: ['The feather ledger isn’t open yet. Just a little longer.', 'I can’t open the ledger yet. I’ll let you know the moment it’s ready.'],
        netErr: ['Oh, the ledger won’t turn. Let me try again in a moment.', 'The ledger’s not answering right now. Could you try again shortly?'],
        nameBad: ['Names need 1–12 characters. I can’t write angle brackets or curly braces in the ledger.'],
        noneHave: ['You don’t have {item} on you right now.', 'I looked — you’re not carrying {item}.'],
        many: ['You can hold up to thirty familiar contracts. There’s no room left in the ledger.'],
        boughtMerc: ['{name} — thirty-day contract, written down. Call from the feather slot in your bag while in Hell and they’ll be at your side.', 'All done. {name} is yours for thirty days. Call from your bag’s feather slot in Hell.'],
        boughtLift: ['{n} passes — I’ve put them in your bag’s feather slot.', 'Here are {n}. Use them from the feather slot in your bag.'],
        boughtGood: ['{item} — I’ve put it in your bag’s feather slot.', 'Here you go, {item}. It’s in your feather slot.'],
        ate: ['Eating {item} right here? Enjoy.', 'Take your time. {item} is best while it’s warm.'],
      },
      hw: {
        noFeather: ['Not enough feathers. You have {have}; you need {need}.', 'Short. You need {need} feathers. (You have {have}.)', 'Even in Hell, a sum is a sum. Not enough feathers. ({have} / {need})'],
        login: ['Feathers are written in your account ledger. Log in first.', 'I can’t open the ledger for a nameless soul. Log in.'],
        off: ['The feather ledger is still shut. I’ll tell you when it opens.', 'Not yet. Wait a little longer.'],
        netErr: ['The ledger isn’t reaching upstairs. Try again shortly.', 'The heat, maybe — the ledger won’t turn. Try again in a bit.'],
        nameBad: ['Names: 1–12 characters. The ledger won’t take angle brackets or curly braces.'],
        noneHave: ['You don’t have {item}.', 'There’s no {item} in your things right now.'],
        many: ['Thirty familiars, no more. Bind another and the ledger burns.'],
        boughtMerc: ['{name}, thirty-day contract. Call from your bag’s feather slot and they’ll stand beside you.', 'Written. {name}, thirty days. Call from your bag’s feather slot.'],
        boughtLift: ['{n} passes. In your bag’s feather slot.', '{n}. Use them from the feather slot.'],
        boughtGood: ['{item} — in your bag’s feather slot.', 'Take it. {item}, in your feather slot.'],
        ate: ['Eating {item} here? Slowly. Choking hurts in Hell too.', 'Eat. No one will bother you until you’re done.'],
      },
      yw: {
        noFeather: ['Not quite enough feathers. ({have} / {need}) It’s fine to gather them slowly.', 'You need {need} feathers. You have {have} for now.'],
        login: ['Feathers are written in your account ledger. Log in and I’ll help you right away.'],
        off: ['The feather ledger is still being prepared. Please wait a little.'],
        netErr: ['The ledger must be behind a cloud. Let me try again shortly.', 'The ledger’s gone quiet for a moment. Let’s try again soon.'],
        nameBad: ['A name of 1–12 characters, please. Angle brackets and curly braces can’t be used.'],
        noneHave: ['You don’t have {item} with you right now.'],
        many: ['Familiar contracts go up to thirty. No more can be made.'],
        boughtMerc: ['{name}, a thirty-day contract. In Hell, call from your bag’s feather slot and they’ll come.'],
        boughtLift: ['{n} passes, in your feather slot.'],
        boughtGood: ['{item} — in your feather slot.', 'Here it is, {item}. Look in your feather slot.'],
        ate: ['Have {item} here before you go. Slowly now.'],
      },
    },
    parrot: {
      cageEmpty: ['Empty. Empty.', 'Nothing here. Just junk.'],
      cageFull: ['Full! Same things fit. New things — add a slot or take something out.', 'No room. No room. Unless it’s the same thing.'],
      cageMaxed: ['Won’t get bigger.', 'That’s it. No wider.'],
      cageNothingBag: ['Nothing to leave.', 'Empty hands. Empty hands.'],
      cageStored: ['{item} ×{n}, in. In.', 'Got {item} ×{n}.'],
      cageExpanded: ['(The parrot shoves the bars out by one.) Bigger! {m} slots now.', '(The bars clank outward.) {m} slots. {m} slots.'],
    },
    wake: {
      heat: ['Too hot… woke up soaked in sweat.', 'Couldn’t breathe — jolted awake.', 'My back’s burning. Up I get.'],
      cold: ['The cold woke me.', 'Teeth chattering — sleep’s gone.', 'Freezing toes. Awake.'],
      hazard: ['Ow! My body jumped before I did.', 'The ground bites — wide awake now.'],
    },
    furn: {
      bought: ['{item} is yours. Place it wherever you like from Buildings.', 'I’ve put {item} on your account. Install it from Buildings.'],
      sold: ['{item} — I’ll take it for half price.', 'I’ll buy {item} back at half.'],
      removed: ['{item}, cleared away.', '{item} is gone. Feels roomier already.'],
    },
    mollo: { nothing: ['Nothing to rip apart. I don’t strip what you’re wearing — can’t take the body too.', 'Came with an empty sack, eh? I won’t touch what you’ve got on.'] },
    post: {
      sent: ['Sent to {who}. It arrives this time tomorrow.', 'Got it. To {who}, this time tomorrow. The clocks disagree, but not about that.'],
      nothing: ['Nothing worth sending, it seems.', 'Light bag. Nothing to send.'],
      got: ['{item}, here you are. Arrived safely.', 'It came. {item}. No need to sign.'],
    },
    dump: {
      done: ['{item} ×{n}, received. Someone loved these once.', 'Leave {item} ×{n} here. I’ll bury them well.'],
      money: ['{p} of heaven money… you really want to throw it away? (The angel sighs.)', 'Throwing away {p}? (The angel sighs.) Such a waste.'],
    },
  },
};
