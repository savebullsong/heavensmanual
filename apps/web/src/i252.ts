// 252차: 유황새(황혼) · 우주새(미스 황)의 '마지막 한 줌' 다독임을 더 여러 가지로 · 둥지 · 볏짚에서 거의 다 쉬었을 때 · 다 풀렸을 때 · 자리 비움 보고를 더한 번 수
import type { Lang } from './i18n.ts';

export interface Tx252 {
  /** 닫기 전에 또 자리를 비워 더한 보고 (한 줄로 짧게) */
  awTimes: string;
  /** 황혼(지옥 유황새) — 앞말 · 하트 뒤의 말 (i181 lastHw에 더한다) */
  lastHwMore: [string, string][];
  /** 미스 황(현실 우주새) — 앞말 · 하트 뒤의 말 (i181 lastHwang에 더한다) */
  lastHwangMore: [string, string][];
  /** 둥지(지옥) · 볏짚(현실)으로는 여기까지 (99%) — 주인에게 말을 걸라는 눈치 */
  nearHell: string[];
  nearReal: string[];
  /** 마지막 한 줌까지 풀렸다 */
  doneLines: string[];
}

export const X252: Record<Lang, Tx252> = {
  ko: {
    awTimes: '자리를 비운 {n}번을 합쳤다',
    lastHwMore: [
      ['어깨에 재가 소복하네요. 털어 드릴게요. 가만히요, 불티가 튈 수도 있어요.', '(어깨가 가벼워진다) 다 털었어요. 이건 하루에 한 번이에요. 재는 금방 또 쌓이니까요.'],
      ['유황앵무 알 껍데기를 달인 물이에요. 냄새는 참으세요. 효과는 확실해요.', '…표정을 보니 맛은 별로였나 봐요. 그래도 풀렸죠? 내일 또 드릴게요. 딱 한 잔만요.'],
      ['손 좀 줘 보세요. 칼자루 쥐던 손이 굳었네요. 손가락 하나씩 펴 드릴게요.', '됐어요. 이제 다시 쥘 수 있겠죠. 너무 꽉 쥐지는 마세요. 오늘은 이걸로 끝이에요.'],
      ['잠깐 눈 감아 보세요. 둥지 깃털 하나 얹어 드릴게요. 아직 따뜻해요.', '(눈꺼풀 위의 온기가 천천히 식는다) …다 풀렸어요. 깃털은 돌려주세요. 하나밖에 없거든요.'],
      ['층계를 몇 번이나 오르내리셨어요? 다리가 떨리네요. 여기 발 올려 보세요.', '(종아리를 두 번 꾹 누른다) 끝이에요. 다음엔 내려가기 전에 들르세요. 하루에 한 번은 해 드려요.'],
      ['지옥에서 이렇게 지친 얼굴은 드물어요. 대부분은 지치기도 전에 쓰러지거든요. 앉으세요.', '자, 이제 덜 드문 얼굴이 됐네요. 이건 하루에 한 번이에요. 제 손도 지치거든요.'],
      ['식은 재떡이에요. 씹으면 속이 조금 뜨뜻해져요. 반만 드세요. 나머지 반은 내일 거예요.', '반 드셨죠? 좋아요. 나머지 반은 제가 갖고 있을게요. 내일 와서 찾아가세요.'],
      ['숨을 길게 쉬어 보세요. 여기 공기는 그나마 덜 매워요. 하나, 둘…', '…셋. 됐어요. 숨 쉬는 건 공짜인데, 세어 드리는 건 하루에 한 번이에요.'],
      ['(유황앵무가 고개를 들이민다) 얘가 걱정하네요. 머리 좀 숙여 보세요. 부리로 한 번 콕 해 줄 거예요.', '(정수리를 콕) …아프죠? 근데 개운하죠? 얘도 하루에 한 번만 해요. 부리가 아깝대요.'],
      ['피 냄새가 나네요. 손님 피는 아니죠? 다행이에요. 이 수건으로 얼굴 한 번 닦으세요.', '수건은 두고 가세요. 빨아서 내일 또 써야 하니까요. 오늘 몫은 여기까지예요.'],
    ],
    lastHwangMore: [
      ['어머, 어깨가 귀까지 올라가 있어요. 내리세요, 내리세요. 핫팩 하나 붙여 드릴게요.', '따뜻하죠? 그건 가져가세요. 하루에 하나예요. 두 개 붙이면 등에서 김 나요.'],
      ['눈이 빨개요. 잠깐 이거 대고 계세요. 냉장고에서 막 꺼낸 눈 찜질팩이에요.', '시원하죠? 이제 사람 눈 같네요. 이건 하루에 한 번이에요. 눈도 쉬어야죠.'],
      ['배고파서 지친 거 아니에요? 이거 드세요. 유통기한이 오늘까지인데 맛은 멀쩡해요.', '봐요, 빵 하나에 얼굴이 피잖아요. 내일은 기한 지난 게 없을 수도 있어요. 그러니까 하루에 한 번이에요.'],
      ['잠깐만요, 따뜻한 우유 데워 드릴게요. 전자레인지 30초면 돼요.', '(띵) …천천히 드세요. 혀 데면 제 탓이에요. 이건 하루에 한 잔이에요.'],
      ['손님, 계산대에 기대 서 계신 지 오 분 됐어요. 그 자세로 자면 안 돼요. 여기 의자요.', '한숨 돌리셨죠? 의자는 제 거라서 하루에 한 번만 빌려드려요.'],
      ['꿀물 한 잔 타 드릴게요. 꿀은 제 거예요. 가게 물건이 아니니까 계산 안 하셔도 돼요.', '달죠? 단 거 먹으면 사람이 착해져요. 내일도 지쳐서 오시면 그때 또 한 잔이요.'],
      ['어머, 머리에 뭐가 묻었어요. 가만히요. …아, 그냥 피곤해서 머리가 눌린 거네요. 앉아요.', '(머리를 몇 번 쓸어 넘긴다) 됐다. 훨씬 낫네요. 이런 건 하루에 한 번이에요. 미용실 아니거든요.'],
      ['아이스크림 하나 드세요. 지친 날엔 차가운 게 최고예요. 제일 비싼 걸로 골랐어요.', '반은 녹았죠? 그래도 다 드셨네요. 비싼 건 하루에 하나예요. 사장님한테 혼나요.'],
      ['이거 열 내리는 패치예요. 이마에 붙이면 열이 쏙 빠져요. 고개 좀 들어 보세요.', '어머, 잘 어울려요. 떼지 말고 그대로 다니세요. 농담이에요. 하루에 한 장이에요.'],
      ['초콜릿 한 조각만 드세요. 딱 한 조각이요. 나머지는 제 간식이에요.', '…한 조각이라고 했는데 두 조각 드셨죠? 괜찮아요, 오늘은 봐 드릴게요. 내일은 진짜 한 조각이에요.'],
    ],
    nearHell: [
      '몸이 거의 다 풀렸다. 마지막 한 줌은 누가 다독여 줘야 풀릴 것 같다.',
      '알의 온기가 더는 스며들지 않는다. 남은 한 줌은 황혼에게 말을 걸어 봐야겠다.',
      '눈꺼풀이 가벼워졌다. 그런데 어깨 한쪽이 아직 무겁다. 가게 주인이 뭔가 알 것 같다.',
      '둥지가 해 줄 수 있는 건 여기까지인 것 같다. 마지막은 사람 손이 필요하다.',
      '유황앵무가 고개를 갸웃한다. 이제 일어나서 주인에게 가 보라는 뜻인 것 같다.',
      '거의 다 쉬었다. 딱 한 숨만큼이 남았다. 계산대 쪽을 한 번 돌아본다.',
    ],
    nearReal: [
      '몸이 거의 다 풀렸다. 마지막 한 줌은 누가 다독여 줘야 풀릴 것 같다.',
      '볏짚 냄새에 잠이 깼다. 다 풀린 것 같은데, 등 한가운데가 아직 뻐근하다.',
      '거의 다 쉬었다. 계산대 쪽에서 미스 황이 이쪽을 힐끔 본다.',
      '볏짚이 해 줄 수 있는 건 여기까지다. 남은 한 줌은 말을 걸어야 풀릴 것 같다.',
      '눈이 맑아졌다. 그런데 목덜미가 아직 굳어 있다. 주인에게 말을 걸어 볼까.',
      '이제 일어나도 되겠다. 딱 한 숨만큼 남은 피로가 마음에 걸린다.',
    ],
    doneLines: [
      '마지막 한 줌까지 풀렸다.',
      '몸이 새것 같다. 적어도 오늘 하루는.',
      '어깨가 제자리로 돌아왔다. 걸음이 가볍다.',
      '숨이 끝까지 들어간다. 다 풀렸다.',
      '피로가 한 톨도 남지 않았다.',
      '오늘 몫의 다독임을 받았다. 몸이 가볍다.',
    ],
  },
  th: {
    awTimes: 'รวม {n} ครั้งที่ไม่อยู่',
    lastHwMore: [
      ['เถ้าเกาะไหล่เต็มเลยค่ะ เดี๋ยวปัดให้ อยู่นิ่ง ๆ นะคะ เดี๋ยวสะเก็ดไฟจะกระเด็น', '(ไหล่เบาขึ้น) ปัดออกหมดแล้วค่ะ วันละครั้งนะคะ เถ้ามันก็กลับมาเกาะใหม่เร็ว'],
      ['น้ำต้มเปลือกไข่นกแก้วกำมะถันค่ะ อดทนกับกลิ่นหน่อยนะ แต่ได้ผลแน่', '…ดูจากสีหน้าแล้วคงไม่อร่อยสินะคะ แต่ก็หายล้าแล้วใช่ไหมคะ พรุ่งนี้ฉันจะให้อีกค่ะ แค่แก้วเดียวนะคะ'],
      ['ขอมือหน่อยค่ะ มือที่กำด้ามดาบแข็งไปหมดแล้ว เดี๋ยวคลายนิ้วให้ทีละนิ้ว', 'เรียบร้อยค่ะ กลับไปจับใหม่ได้แล้ว อย่ากำแน่นเกินไปนะคะ วันนี้พอแค่นี้'],
      ['หลับตาแป๊บนึงค่ะ จะวางขนนกจากรังไว้ให้เส้นนึง ยังอุ่นอยู่เลย', '(ไออุ่นบนเปลือกตาค่อย ๆ จางไป) …หายหมดแล้วค่ะ คืนขนนกด้วยนะ มีอยู่เส้นเดียว'],
      ['ขึ้นลงบันไดไปกี่รอบแล้วคะ ขาสั่นเชียว วางเท้าตรงนี้เลยค่ะ', '(กดน่องหนัก ๆ สองที) เสร็จแล้วค่ะ คราวหน้าแวะมาก่อนลงไปนะคะ ฉันทำให้ได้วันละครั้ง'],
      ['หน้าเหนื่อยขนาดนี้หายากในนรกนะคะ ส่วนใหญ่ล้มก่อนจะได้เหนื่อย นั่งก่อนค่ะ', 'เอาล่ะ ตอนนี้หน้าดูธรรมดาขึ้นแล้ว วันละครั้งนะคะ มือฉันก็เหนื่อยเป็น'],
      ['ขนมเถ้าเย็นแล้วค่ะ เคี้ยวแล้วท้องจะอุ่นขึ้นนิดนึง กินครึ่งเดียวนะ อีกครึ่งเป็นของพรุ่งนี้', 'กินครึ่งแล้วใช่ไหมคะ ดีค่ะ อีกครึ่งฉันเก็บไว้ให้ พรุ่งนี้มาเอานะ'],
      ['หายใจยาว ๆ ค่ะ อากาศตรงนี้ยังแสบน้อยกว่าที่อื่น หนึ่ง สอง…', '…สาม เรียบร้อยค่ะ หายใจน่ะฟรี แต่นับให้ได้วันละครั้ง'],
      ['(นกแก้วกำมะถันยื่นหัวเข้ามา) มันเป็นห่วงค่ะ ก้มหัวหน่อยนะ เดี๋ยวมันจะจิกให้ทีนึง', '(จิกกลางกระหม่อม) …เจ็บใช่ไหมคะ แต่โล่งเลยใช่ไหม มันก็ทำให้วันละครั้ง เสียดายจะงอยปาก'],
      ['มีกลิ่นเลือดนะคะ ไม่ใช่เลือดของคุณใช่ไหม โล่งอกไป เช็ดหน้าด้วยผ้านี่หน่อยค่ะ', 'ทิ้งผ้าไว้นะคะ ต้องซักไว้ใช้พรุ่งนี้ วันนี้พอแค่นี้'],
    ],
    lastHwangMore: [
      ['อุ๊ย ไหล่ยกขึ้นไปถึงหูแล้วค่ะ ลดลง ๆ เดี๋ยวแปะแผ่นร้อนให้แผ่นนึง', 'อุ่นใช่ไหมคะ เอาไปได้เลย วันละแผ่นนะ แปะสองแผ่นหลังจะมีไอพุ่ง'],
      ['ตาแดงเชียว แปะนี่ไว้แป๊บนึงนะคะ แผ่นประคบตาเพิ่งออกจากตู้เย็น', 'เย็นใช่ไหม ตอนนี้ดูเป็นตาคนแล้ว วันละครั้งนะคะ ตาก็ต้องพัก'],
      ['เหนื่อยเพราะหิวหรือเปล่าคะ กินนี่สิ หมดอายุวันนี้แต่รสชาติยังดีอยู่', 'เห็นไหม ขนมปังชิ้นเดียวหน้าก็สดใส พรุ่งนี้อาจไม่มีของหมดอายุแล้ว เพราะงั้นวันละครั้งนะคะ'],
      ['แป๊บนะคะ อุ่นนมให้แก้วนึง เข้าไมโครเวฟแค่สามสิบวินาที', '(ติ๊ง) …ค่อย ๆ ดื่มนะคะ ลิ้นพองเป็นความผิดฉัน วันละแก้วนะ'],
      ['คุณคะ ยืนพิงเคาน์เตอร์มาห้านาทีแล้ว ห้ามหลับท่านั้นนะ นี่เก้าอี้ค่ะ', 'ได้พักหายใจแล้วใช่ไหม เก้าอี้ของฉันเอง ให้ยืมได้วันละครั้งนะคะ'],
      ['เดี๋ยวชงน้ำผึ้งให้แก้วนึง น้ำผึ้งของฉันเองนะ ไม่ใช่ของร้าน ไม่ต้องจ่ายค่ะ', 'หวานใช่ไหมคะ กินของหวานแล้วคนเราจะใจดีขึ้น ถ้าพรุ่งนี้คุณแวะมาตอนเหนื่อย ๆ ฉันจะชงให้อีกแก้วค่ะ'],
      ['อุ๊ย มีอะไรติดหัว อยู่นิ่ง ๆ …อ๋อ แค่ผมแบนเพราะเหนื่อยนี่เอง นั่งก่อนค่ะ', '(สางผมให้สองสามที) เรียบร้อย ดีขึ้นเยอะเลย แบบนี้วันละครั้งนะคะ ที่นี่ไม่ใช่ร้านทำผม'],
      ['กินไอศกรีมสักแท่งค่ะ วันเหนื่อย ๆ ของเย็นดีที่สุด เลือกแท่งแพงสุดมาให้เลย', 'ละลายไปครึ่งนึงแล้วใช่ไหม แต่ก็กินหมด แท่งแพงได้วันละแท่งนะคะ เดี๋ยวโดนเจ้าของร้านดุ'],
      ['นี่แผ่นเจลลดไข้ค่ะ แปะหน้าผากแล้วความร้อนจะหายไปเลย เงยหน้าหน่อยนะคะ', 'อุ๊ย เข้ากันดีนะ แปะไว้อย่างนั้นแหละ ล้อเล่นค่ะ วันละแผ่นนะ'],
      ['กินช็อกโกแลตชิ้นเดียวนะคะ ชิ้นเดียวจริง ๆ ที่เหลือเป็นขนมของฉัน', '…บอกชิ้นเดียวแต่กินไปสองชิ้นใช่ไหม ไม่เป็นไรค่ะ วันนี้ยอมให้ พรุ่งนี้ชิ้นเดียวจริง ๆ นะ'],
    ],
    nearHell: [
      'ร่างกายแทบหายล้าแล้ว เหลืออีกนิดเดียวที่ต้องมีใครปลอบถึงจะหาย',
      'ไออุ่นจากไข่ไม่ซึมเข้ามาอีกแล้ว อีกนิดที่เหลือคงต้องไปคุยกับฮวังฮน',
      'เปลือกตาเบาขึ้นแล้ว แต่ไหล่ข้างนึงยังหนักอยู่ เจ้าของร้านน่าจะรู้วิธี',
      'รังนกช่วยได้แค่นี้ สุดท้ายต้องใช้มือคนแล้ว',
      'นกแก้วกำมะถันเอียงคอมอง เหมือนบอกให้ลุกไปหาเจ้าของร้าน',
      'พักเกือบพอแล้ว เหลือแค่ลมหายใจเดียว ลองหันไปทางเคาน์เตอร์ดู',
    ],
    nearReal: [
      'ร่างกายแทบหายล้าแล้ว เหลืออีกนิดเดียวที่ต้องมีใครปลอบถึงจะหาย',
      'ตื่นเพราะกลิ่นฟาง เหมือนหายล้าแล้ว แต่กลางหลังยังตึงอยู่',
      'พักเกือบพอแล้ว มิสฮวังที่เคาน์เตอร์เหลือบมองมาทางนี้',
      'ฟางช่วยได้แค่นี้ อีกนิดที่เหลือคงต้องไปคุยกับใครสักคน',
      'ตาสดใสขึ้นแล้ว แต่ต้นคอยังแข็งอยู่ ลองไปคุยกับเจ้าของร้านดีไหม',
      'ลุกได้แล้ว แต่ความล้าที่เหลือแค่ลมหายใจเดียวยังค้างใจ',
    ],
    doneLines: [
      'หายล้าจนหมดแล้ว',
      'ตัวเหมือนใหม่ อย่างน้อยก็ตลอดวันนี้',
      'ไหล่กลับเข้าที่ ก้าวเท้าเบาขึ้น',
      'หายใจได้ลึกสุดปอด หายล้าหมดแล้ว',
      'ความล้าไม่เหลือแม้แต่นิดเดียว',
      'ได้รับการปลอบของวันนี้แล้ว ตัวเบาสบาย',
    ],
  },
  en: {
    awTimes: '{n} absences combined',
    lastHwMore: [
      ['There’s ash piled on your shoulders. Let me brush it off. Hold still — sparks might fly.', '(your shoulders lighten) All brushed off. Once a day. The ash settles back soon enough.'],
      ['Water boiled with sulfur-parrot eggshell. Bear the smell. It works, I promise.', '…Judging by your face, it wasn’t tasty. But you feel better, don’t you? Come back tomorrow for another. One cup only.'],
      ['Give me your hand. It’s gone stiff from gripping a hilt. I’ll open your fingers one by one.', 'There. You can grip again. Not so tight, though. That’s all for today.'],
      ['Close your eyes a moment. I’ll lay one nest feather on them. It’s still warm.', '(the warmth on your eyelids slowly fades) …All gone. Give the feather back. It’s the only one I have.'],
      ['How many times did you climb those stairs? Your legs are shaking. Put your foot up here.', '(two firm presses on your calf) Done. Next time, stop by before you go down. Once a day, I’ll do this.'],
      ['A face this tired is rare in Hell. Most collapse before they get the chance. Sit.', 'There — now it’s a less rare face. Once a day. My hands get tired too.'],
      ['Cold ash cake. Chew it and your belly warms a little. Eat half. The other half is tomorrow’s.', 'Half gone? Good. I’ll keep the rest. Come and claim it tomorrow.'],
      ['Take a long, slow breath. The air stings a little less here. One, two…', '…three. There. Breathing is free, but counting it for you is once a day.'],
      ['(the sulfur parrot pokes its head in) It’s worried about you. Lower your head — it’ll give you one peck.', '(a peck on the crown) …Hurts, right? But it clears your head, doesn’t it? It only does it once a day. Says its beak is precious.'],
      ['You smell of blood. Not yours, is it? Good. Wipe your face with this towel.', 'Leave the towel. I have to wash it for tomorrow. That’s your share for today.'],
    ],
    lastHwangMore: [
      ['Oh my, your shoulders are up by your ears. Down, down. I’ll stick a heat pad on you.', 'Warm, right? Keep it. One a day. Two and steam comes off your back.'],
      ['Your eyes are red. Hold this on them for a bit — an eye pack, straight from the fridge.', 'Cool, right? Now they look like human eyes. Once a day. Eyes need a rest too.'],
      ['Maybe you’re tired because you’re hungry? Eat this. It expires today, but it tastes fine.', 'See? One bun and you’ve perked right up. I might not have any past its date tomorrow, so it’s just once a day.'],
      ['Hold on, I’ll warm up some milk. Thirty seconds in the microwave.', '(ding) …Sip slowly. If you burn your tongue, it’s on me. One cup a day.'],
      ['You’ve been leaning on my counter for five minutes. You can’t sleep standing like that. Here, a chair.', 'Caught your breath? The chair is mine, so I only lend it once a day.'],
      ['I’ll make you some honey water. The honey’s mine, not the shop’s, so no charge.', 'Sweet, isn’t it? Sweet things make people kind. Come in tired tomorrow and you’ll get another.'],
      ['Oh, there’s something in your hair. Hold still. …Ah, it’s just flattened from being tired. Sit down.', '(she smooths your hair back a few times) There. Much better. Once a day — this isn’t a salon.'],
      ['Have an ice cream. On tired days, cold is best. I picked the most expensive one.', 'Half melted, but you finished it. The expensive one is one a day. The owner would scold me.'],
      ['This is a cooling patch. Stick it on your forehead and the heat drains right out. Chin up.', 'Oh, it suits you. Keep it on and walk around like that. Kidding. One patch a day.'],
      ['One piece of chocolate. Just one. The rest is my snack.', '…I said one and you had two, didn’t you? It’s fine, I’ll let it slide today. Tomorrow it’s really one.'],
    ],
    nearHell: [
      'You are almost fully rested. The last little bit needs someone to soothe it away.',
      'The warmth of the eggs no longer sinks in. For the last bit, maybe talk to Hwanghon.',
      'Your eyelids feel light, but one shoulder is still heavy. The shopkeeper might know what to do.',
      'This is as far as the nest can take you. The last of it needs a hand.',
      'The sulfur parrot tilts its head — as if telling you to get up and see the owner.',
      'Almost rested. One breath’s worth is left. You glance toward the counter.',
    ],
    nearReal: [
      'You are almost fully rested. The last little bit needs someone to soothe it away.',
      'The smell of straw wakes you. You feel rested, but the middle of your back still aches.',
      'Almost rested. From the counter, Miss Hwang glances your way.',
      'This is as far as the straw can take you. The last bit needs a word with someone.',
      'Your eyes are clear, but your neck is still stiff. Maybe talk to the owner.',
      'You could get up now. That last breath of tiredness still bothers you.',
    ],
    doneLines: [
      'The last trace of fatigue is gone.',
      'You feel brand new — for today, at least.',
      'Your shoulders are back where they belong. Your steps are light.',
      'A breath goes all the way in. Fully rested.',
      'Not a crumb of fatigue left.',
      'You got today’s share of kindness. Your body feels light.',
    ],
  },
};
