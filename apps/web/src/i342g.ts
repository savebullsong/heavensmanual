// 342차 글 (한국어 · 태국어 · 영어): 할 일 22 「천국의 마늘밥」 — 온사의 부탁 · 천국의 식료품점 · 지옥문에 던지기 · 노을의 심문 · 유황새 둥지의 담배 연기
import type { Lang } from './i18n.ts';

type Two = [who: 0 | 1, line: string][];
export interface T342G {
  title: string; step: string[]; key: string;
  /** 부탁 (0 = 나 · 1 = 온사) */ want: string; yes: string; no: string; noSay: string; ask: Two; busy: string;
  /** 다시 물으면 */ remind: string[];
  /** 지옥문에 던진다 */ need: string; throwOne: string; quiet: string; chaos: string; gone: string;
  /** 노을 */ nQ: string; nLie: string; nHelp: string; nLieSay: string; nHelpSay: string;
  /** 다시 만난 온사 */ back: Two; cook: string; rice: Two; leave: string;
  /** 먹는다 */ eatAsk: string; eat: string; keep: string; notHere: string; noNow: string; bite: string[]; fall: string;
  /** 둥지 */ wake: string; stop: string; out: string; puff: string[];
  tip: string[];
  /** 식료품점 */
  shop: { name: string; clerk: string; hi: string[]; line: string; take: string; got: string; full: string; ask: string; askSay: string[]; look: string; leave: string; bye: string[] };
}
export const X342G: Record<Lang, T342G> = {
  ko: {
    title: '천국의 마늘밥', key: '천국의 마늘밥',
    step: ['천국의 구름 식료품점에서 옥미와 은마늘을 구해 지옥문에 던진다. 온사가 받는다고 했다.', '식재료는 아래로 갔다. 지옥에서 온사를 다시 만난다.', '온사가 마늘밥을 지어 주었다. 지옥에서, 식기 전에 먹는다.'],
    want: '천국에 가고 싶니.', yes: '네', no: '아니요', noSay: '그래. 서두를 곳은 아니야.',
    ask: [[1, '그럼 부탁 하나 할게. 천국에 가게 되면 식료품 가게에 들러 줘. 옥미하고 은마늘.'], [1, '마늘밥을 먹어 본 지 오래됐어. 냄새가 기억나지 않는데 그리워. 이상하지.'], [0, '구해 오면요?'], [1, '맛있는 밥을 지어 줄게.'], [1, '어차피 천국은 모든 게 무료야. 너도 무료하면 해 봐.'], [0, '지옥까지 어떻게 가져와요?'], [1, '지옥문이 열리면 다들 도망 다니느라 바빠. 그 틈에 문으로 던져. 내가 밑에서 받을게.'], [0, '들키면 어떡해요?'], [1, '배고픈 자를 돕는 건 선업이야.']],
    busy: '…알아 둘게요.',
    remind: ['옥미하고 은마늘. 둘이면 돼.', '급하지 않아. 나는 기다리는 걸 잘해.'],
    need: '온사가 부탁한 것은 옥미와 은마늘이다. 둘 다 있어야 한다.', throwOne: '옥미와 은마늘을 지옥문에 던졌다.', quiet: '아무도 신경 쓰지 않는다.', chaos: '비명과 칼 소리에 묻혔다. 아무도 이쪽을 보지 않는다.', gone: '멀리 아래에서 무언가를 받아 드는 소리가 났다.',
    nQ: '방금 뭘 던졌지.', nLie: '실수로 식재료를 흘렸어', nHelp: '배고픈 자를 돕고 싶어', nLieSay: '넌 언제나 거짓말이군. 조심하는 게 좋을 거야.', nHelpSay: '넌 악귀 들린 영혼이야. 천국에는 왜 온 거지?',
    back: [[1, '왔구나. 보내 준 건 잘 받았어. 밥, 맛있게 먹었어.'], [1, '네 몫을 남겨 뒀어. 지금 지을게. 기다려.']], cook: '(쌀 씻는 소리. 솥뚜껑이 달그락거린다. 마늘 익는 냄새가 천천히 올라온다.)',
    rice: [[1, '자.'], [0, '밥만 줘요?'], [1, '지옥에서는 밥 한 공기면 풍족한 식사야.'], [1, '요즘은 상인들이 음식을 너무 많이 날라 와. 지옥이 지옥 같지가 않아.'], [1, '굶어 죽기 직전까지 기다렸다가, 따뜻한 밥을 지어 먹는 거. 그게 제일 감동적인 행복이야.'], [0, '악마도 굶어 죽나요?'], [1, '악마 아니야. 나도 천사야.'], [0, '날개는 어디 갔어요?']], leave: '(온사는 대답하지 않는다. 그릇 하나만 남기고 걸어간다.)',
    eatAsk: '온사의 마늘밥을 먹을까? 아직 김이 난다.', eat: '먹는다', keep: '아껴 둔다', notHere: '여기서 먹을 밥이 아니다. 지옥에서 먹으라고 지은 밥이다.', noNow: '지금은 숟가락을 들 때가 아니다.',
    bite: ['한 숟갈. 마늘이 달다.', '두 숟갈. 눈앞이 하얘진다. 배가 부른데, 배가 고프다.'], fall: '살아온 날만큼의 허기가 한꺼번에 몰려온다.',
    wake: '알 껍데기가 등에 배긴다. 유황 냄새. 누가 담배를 피우고 있다.', stop: '담배 좀 그만 피워 주세요.', out: '다 잤으면 나가 주세요.', puff: ['(황혼이 연기를 내뿜는다.)', '(재가 바닥에 떨어진다.)', '(또 한 모금.)', '(연기가 둥지 위로 내려앉는다.)'],
    tip: ['13~16층에서 온사를 만나 두 번 이야기한다. 두 번째부터 키워드가 나온다. 「네」를 고르면 시작.', '천국 구름 식료품점(가운데 큰길 남쪽)에서 옥미 · 은마늘을 담고, 섬 남서쪽 지옥문을 누른다. 문이 닫혀 있으면 노을이 온다.', '지옥에서 온사를 다시 찾아 말을 건다. 마늘밥을 받는다.', '지옥에서 소지품의 마늘밥을 먹는다. 가까운 유황새 둥지에서 깨어나면 끝.'],
    shop: {
      name: '구름 식료품점', clerk: '식료품점 천사', hi: ['어서 오세요. 값은 없어요. 필요한 만큼만요.', '오늘 들어온 거예요. 어제 심었고요.', '봉투는 드려요. 봉투도 공짜예요.', '만지면 말하는 채소가 있어요. 놀라지 마세요.'],
      line: '모두 공짜다 · 한 가지에 셋까지', take: '담는다', got: '{item}을 담았다.', full: '{item}은 벌써 셋이나 있다.', ask: '왜 다 공짜예요?', askSay: ['배고픈 사람한테 돈을 받으면 그건 가게가 아니라 톨게이트죠.', '값을 붙여 봤는데 아무도 안 깎아서 재미가 없었어요.', '대신 남기면 혼나요. 농담이에요. 조금은요.'],
      look: '물건을 본다', leave: '나간다', bye: ['남기지 말고 드세요.', '또 오세요. 내일은 다른 게 자라 있을 거예요.'],
    },
  },
  th: {
    title: 'ข้าวกระเทียมแห่งสวรรค์', key: 'ข้าวกระเทียมแห่งสวรรค์',
    step: ['หาข้าวหยกกับกระเทียมเงินที่ร้านของชำเมฆบนสวรรค์ แล้วโยนลงประตูนรก ออนซาบอกว่าจะรอรับ', 'วัตถุดิบลงไปข้างล่างแล้ว กลับไปหาออนซาในนรก', 'ออนซาหุงข้าวกระเทียมให้ กินในนรกก่อนที่มันจะเย็น'],
    want: 'อยากไปสวรรค์ไหม', yes: 'อยาก', no: 'ไม่', noSay: 'งั้นเหรอ ที่นั่นไม่ต้องรีบไปหรอก',
    ask: [[1, 'งั้นฝากอย่างหนึ่งนะ ถ้าได้ไปสวรรค์ แวะร้านของชำให้หน่อย เอาข้าวหยกกับกระเทียมเงิน'], [1, 'ไม่ได้กินข้าวกระเทียมมานานแล้ว จำกลิ่นไม่ได้ แต่ยังคิดถึง แปลกดีนะ'], [0, 'ถ้าหามาได้ล่ะ'], [1, 'จะหุงข้าวอร่อยๆ ให้กิน'], [1, 'ยังไงบนสวรรค์ทุกอย่างก็ฟรี ถ้าว่างก็ลองดูแล้วกัน'], [0, 'แล้วจะเอาลงมานรกยังไง'], [1, 'ตอนประตูนรกเปิด ใครๆ ก็วิ่งหนีกันวุ่น จังหวะนั้นแหละโยนเข้าประตูไป เดี๋ยวฉันรับเอง'], [0, 'ถ้าโดนจับได้ล่ะ'], [1, 'ช่วยคนหิวเป็นบุญนะ']],
    busy: '…จะจำไว้',
    remind: ['ข้าวหยกกับกระเทียมเงิน แค่สองอย่าง', 'ไม่ต้องรีบ ฉันรอเก่ง'],
    need: 'ที่ออนซาฝากคือข้าวหยกกับกระเทียมเงิน ต้องมีครบทั้งสองอย่าง', throwOne: 'โยนข้าวหยกกับกระเทียมเงินลงประตูนรกแล้ว', quiet: 'ไม่มีใครสนใจ', chaos: 'เสียงกรีดร้องกับเสียงดาบกลบหมด ไม่มีใครมองมาทางนี้', gone: 'ได้ยินเสียงใครบางคนรับของอยู่ไกลลงไปข้างล่าง',
    nQ: 'เมื่อกี้โยนอะไรลงไป', nLie: 'ทำวัตถุดิบหล่นโดยไม่ตั้งใจ', nHelp: 'อยากช่วยคนที่หิว', nLieSay: 'เธอโกหกตลอดเลยนะ ระวังตัวไว้ดีกว่า', nHelpSay: 'เธอเป็นวิญญาณที่ถูกผีร้ายสิง แล้วขึ้นมาสวรรค์ทำไม',
    back: [[1, 'มาแล้วเหรอ ของที่ส่งมาได้รับแล้วนะ ข้าวอร่อยมาก'], [1, 'เหลือส่วนของเธอไว้ เดี๋ยวหุงให้ รอแป๊บนะ']], cook: '(เสียงซาวข้าว ฝาหม้อสั่นกุกกัก กลิ่นกระเทียมสุกค่อยๆ ลอยขึ้นมา)',
    rice: [[1, 'เอ้า'], [0, 'มีแต่ข้าวเหรอ'], [1, 'ในนรก ข้าวถ้วยเดียวก็เป็นมื้อที่อุดมสมบูรณ์แล้ว'], [1, 'เดี๋ยวนี้พ่อค้าขนอาหารมาเยอะเกินไป นรกเลยไม่เหมือนนรก'], [1, 'รอจนเกือบอดตาย แล้วค่อยหุงข้าวอุ่นๆ กิน นั่นแหละความสุขที่กินใจที่สุด'], [0, 'ปีศาจก็อดตายได้เหรอ'], [1, 'ไม่ใช่ปีศาจ ฉันก็เป็นทูตสวรรค์'], [0, 'แล้วปีกหายไปไหน']], leave: '(ออนซาไม่ตอบ ทิ้งไว้แค่ถ้วยใบหนึ่งแล้วเดินจากไป)',
    eatAsk: 'กินข้าวกระเทียมของออนซาไหม ยังมีไอร้อนอยู่', eat: 'กิน', keep: 'เก็บไว้ก่อน', notHere: 'นี่ไม่ใช่ข้าวสำหรับกินที่นี่ เขาหุงไว้ให้กินในนรก', noNow: 'ตอนนี้ไม่ใช่เวลาจับช้อน',
    bite: ['คำแรก กระเทียมหวาน', 'คำที่สอง ตาพร่าขาว อิ่มแล้ว แต่หิว'], fall: 'ความหิวเท่ากับทุกวันที่มีชีวิตมาถาโถมเข้ามาพร้อมกัน',
    wake: 'เปลือกไข่ทิ่มหลัง กลิ่นกำมะถัน มีใครกำลังสูบบุหรี่', stop: 'เลิกสูบบุหรี่สักทีได้ไหม', out: 'นอนพอแล้วก็เชิญออกไปค่ะ', puff: ['(ฮวังฮนพ่นควันออกมา)', '(ขี้เถ้าร่วงลงพื้น)', '(อีกหนึ่งอึก)', '(ควันลอยลงมาเหนือรังไข่)'],
    tip: ['หาออนซาที่ชั้น 13-16 แล้วคุยสองครั้ง ครั้งที่สองจะมีคำสำคัญ เลือก「อยาก」เพื่อเริ่ม', 'หยิบข้าวหยกกับกระเทียมเงินที่ร้านของชำเมฆ (ใต้ถนนใหญ่กลางเกาะ) แล้วแตะประตูนรกมุมตะวันตกเฉียงใต้ ถ้าประตูปิดอยู่โนอึลจะมา', 'กลับไปคุยกับออนซาในนรก จะได้ข้าวกระเทียม', 'กินข้าวกระเทียมในกระเป๋าตอนอยู่นรก ตื่นในรังไข่ร้านนกกำมะถันแล้วจบ'],
    shop: {
      name: 'ร้านของชำเมฆ', clerk: 'นางฟ้าร้านของชำ', hi: ['ยินดีต้อนรับค่ะ ไม่คิดเงิน หยิบเท่าที่จำเป็นนะคะ', 'ของเข้าวันนี้ค่ะ ปลูกเมื่อวาน', 'มีถุงให้ค่ะ ถุงก็ฟรี', 'มีผักที่จับแล้วพูดได้ด้วย อย่าตกใจนะคะ'],
      line: 'ฟรีทั้งหมด · อย่างละไม่เกินสาม', take: 'หยิบ', got: 'หยิบ{item}แล้ว', full: 'มี{item}อยู่ตั้งสามแล้ว', ask: 'ทำไมถึงฟรีหมด', askSay: ['ถ้าเก็บเงินจากคนหิว แบบนั้นไม่ใช่ร้านค้า เป็นด่านเก็บเงินค่ะ', 'เคยติดราคาแล้ว แต่ไม่มีใครต่อเลยไม่สนุก', 'แต่ถ้ากินเหลือจะโดนดุนะคะ ล้อเล่น นิดหน่อย'],
      look: 'ดูของ', leave: 'ออกไป', bye: ['กินให้หมดนะคะ', 'มาอีกนะคะ พรุ่งนี้จะมีอย่างอื่นงอกมาแทน'],
    },
  },
  en: {
    title: 'Garlic Rice from Heaven', key: 'Garlic rice from heaven',
    step: ["Get jade rice and silver garlic from the Cloud Grocer in heaven and throw them into the hell gate. Onsa said she'd catch them.", 'The food went down. Meet Onsa again in hell.', "Onsa cooked garlic rice. Eat it in hell, before it cools."],
    want: 'Do you want to go to heaven?', yes: 'Yes', no: 'No', noSay: "I see. It isn't a place to hurry to.",
    ask: [[1, 'Then do something for me. If you get to heaven, stop at the grocer. Jade rice and silver garlic.'], [1, "It's been a long time since I had garlic rice. I can't recall the smell, and still I miss it. Odd, isn't it."], [0, 'And if I get them?'], [1, "I'll cook you a good meal."], [1, "Everything in heaven is free. If you're free too, give it a try."], [0, 'How do I get them down to hell?'], [1, "When the hell gate opens, everyone's busy running. Throw them in then. I'll be underneath."], [0, 'What if I get caught?'], [1, 'Helping the hungry is a good deed.']],
    busy: "…I'll keep it in mind.",
    remind: ['Jade rice and silver garlic. Just the two.', "There's no hurry. I'm good at waiting."],
    need: 'Onsa asked for jade rice and silver garlic. It has to be both.', throwOne: 'You throw the jade rice and silver garlic into the hell gate.', quiet: 'Nobody cares.', chaos: 'Screams and swords drown it out. Nobody looks this way.', gone: 'Far below, you hear someone catch something.',
    nQ: 'What did you just throw?', nLie: 'I dropped some food by accident', nHelp: 'I want to help the hungry', nLieSay: "You always lie. You'd better watch yourself.", nHelpSay: 'You are a soul with a demon in it. Why did you come to heaven?',
    back: [[1, "You're back. What you sent reached me. It was good rice."], [1, "I kept your share. I'll cook it now. Wait."]], cook: '(Rice being washed. A pot lid rattling. Slowly, the smell of garlic.)',
    rice: [[1, 'Here.'], [0, 'Only rice?'], [1, 'In hell, one bowl of rice is a feast.'], [1, "The merchants bring in too much food these days. Hell doesn't feel like hell."], [1, 'You wait until you are nearly dead of hunger, and then you cook warm rice and eat it. There is no happiness more moving.'], [0, 'Do demons starve too?'], [1, "I'm not a demon. I'm an angel as well."], [0, 'Where did your wings go?']], leave: '(Onsa does not answer. She leaves the bowl and walks away.)',
    eatAsk: "Eat Onsa's garlic rice? It's still steaming.", eat: 'Eat', keep: 'Save it', notHere: "This isn't rice for here. It was cooked to be eaten in hell.", noNow: 'This is no time to pick up a spoon.',
    bite: ['One spoonful. The garlic is sweet.', 'Two. Everything goes white. You are full, and you are starving.'], fall: 'The hunger of every day you ever lived arrives at once.',
    wake: 'Eggshell digs into your back. Sulphur. Someone is smoking.', stop: 'Could you please stop smoking?', out: "If you're done sleeping, please leave.", puff: ['(Hwanghon breathes out smoke.)', '(Ash drops to the floor.)', '(Another drag.)', '(The smoke settles over the nest.)'],
    tip: ['Find Onsa on floors 13–16 and talk twice. The keyword appears the second time. Pick “Yes” to start.', 'Take jade rice and silver garlic at the Cloud Grocer (south of the middle road), then tap the hell gate in the southwest. If the gate is shut, Noeul comes.', 'Find Onsa in hell again and talk. She gives you the rice.', 'Eat the garlic rice from your bag while in hell. It ends when you wake in the Sulphur Bird nest.'],
    shop: {
      name: 'Cloud Grocer', clerk: 'Grocer angel', hi: ['Welcome. Nothing has a price. Take what you need.', 'It came in today. We planted it yesterday.', 'I can give you a bag. The bag is free too.', "Some of the vegetables talk when you touch them. Don't be startled."],
      line: 'All free · up to three of each', take: 'Take', got: 'You take the {item}.', full: 'You already have three: {item}.', ask: 'Why is it all free?', askSay: ["If you charge the hungry it isn't a shop. It's a toll booth.", 'We tried prices once. Nobody haggled, so it was no fun.', "You'll be told off if you leave any, though. I'm joking. A little."],
      look: 'See the goods', leave: 'Leave', bye: ["Don't leave any.", 'Come again. Something else will have grown by tomorrow.'],
    },
  },
};
