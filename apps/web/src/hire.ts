import type { Lang } from './i18n.ts';

/**
 * 151차 지옥 내부 설정 — 「지옥에 취업한 영혼」 (나중에 지옥 · 천국 취업 기능의 바탕이 된다)
 *
 * 지위 (군단장 > 대장 > 악마기사 > 조장 > 군단병)
 * - 사도 = 각자 12층씩 맡은 군단장. 층주 = 그 층의 관리자 겸 대장 (고위 악마). 필드보스 = 대악마 겸 악마기사.
 * - 강한 악마몹(KNIGHT_CLASS) = 악마조장(sergeant) · 일반몹 = 군단병(soldier).
 * - 염소대왕 = 영혼을 안내하는 지옥대법관 (사법국 · 군단과 따로). 대법관 말고 법관이 열하나 더 있어 악업에 따라 영혼을 맡는다 —
 *   법관들은 여러 자아로 동시에 수많은 영혼과 이야기한다. 주인공이 늘 염소대왕만 만나는 것은 숨겨진 악업이 크기 때문.
 * - 상인 = 악마가 아닌 보통 사람의 영혼 · 지옥 로비 = 사람처럼 보이는 명부국 악마 · 경비병 = 현장에서 일하는 감찰국 소속 (군단 밖 · 매우 강함).
 *
 * 취업한 영혼
 * 1. 지옥 필드의 악마들은 거의 다 사람이었다. 죽어 내려온 영혼이 지옥 총무국에 채용되어 일한다.
 *    총무국은 직무마다 몸을 지급한다(작업체) — 재를 쓰는 자리엔 벌레 몸, 문턱을 지키는 자리엔 뼈 몸.
 *    그래서 쓰러질 때만 잠깐 사람이었던 소리가 새어 나온다 (last).
 * 2. 취업하면 다시 태어날 수 없다 — 현실과 천국을 완전히 등진 것. 그래서 후회하는 이가 많다 (REGRET · regret 표시).
 * 3. 순한 망자(meek: 길 잃은 반영 · 사슬 끄는 망자 …)는 '배역'(extra)으로 채용된 영혼 — 싸우지 않고 그 자리에서 그 역을 한다.
 * 4. 해골들은 근속이 길어 지급받은 살이 다 닳은 고참이다.
 * 5. 필드보스는 채용된 영혼이 아니다 — 처음부터 지옥에서 난 대악마. 그래서 사람이었던 소리가 없다.
 * 6. 층주는 대부분 지옥의 주인이나 사도가 빚은 악마다. 몇은 대악마가 되기 전에 사람이었다 — 그 이야기는 고대 · 중세에서 시작한다
 *    (현대의 사람이 갑자기 대악마가 되지는 않는다). → LORDS
 * 7. 지옥에 떨어진 사람이 취업하는 길(나중 기능): 총무국 창구 → 직무 · 몸 지급 → 층 배치 (= 환생 포기). 천국 쪽 취업은 따로 만든다.
 *
 * 쓰는 법: post · body · past 는 내부 설정 (한국어 — 나중에 대사 · 채용 공고 · 인사 기록을 만들 때 바탕).
 * last 는 게임에 나오는 말 (한국어 · 태국어 · 영어) — 쓰러질 때 가끔 말풍선으로 (world.ts lastWords). regret 이면 가끔 REGRET 줄이 섞인다.
 */
export type HireRank = 'soldier' | 'sergeant' | 'captain' | 'extra';
export interface HireRecord {
  rank: HireRank;
  /** 지금 맡은 일 */
  post: string;
  /** 총무국이 지급한 몸 */
  body: string;
  /** 사람이었을 때 */
  past: string;
  /** 쓰러질 때 새어 나오는 사람의 말 */
  last: Record<Lang, string[]>;
  /** 취업을 후회한다 (환생을 버린 것) — 쓰러질 때 가끔 REGRET 줄 */
  regret?: boolean;
}
const H = (rank: HireRank, post: string, body: string, past: string, ko: string[], th: string[], en: string[]): HireRecord => ({ rank, post, body, past, last: { ko, th, en } });

export const HIRE: Record<string, HireRecord> = {
  // ── 1층 재의 문턱 (경미한 잘못 · 책임 회피)
  ashbug: H('soldier', '문턱의 재 쓸기 (셋이 한 조)', '손톱만 한 재충', '"제 담당이 아닌데요"를 입에 달고 산 회사원',
    ['…제 담당 아니에요.', '엄마, 불 좀 꺼 줘.'],
    ['…ไม่ใช่หน้าที่ผมนะ', 'แม่ ปิดไฟให้หน่อย'],
    ['…That’s not my department.', 'Mom, turn off the light.']),
  ashen: H('soldier', '길 헷갈리게 하기', '연기로 된 회색 몸', '길을 물으면 아무 쪽이나 가리켜 주던 사람',
    ['저쪽… 아니, 이쪽이었나.', '미안해요, 나도 몰랐어요.'],
    ['ทางนั้น… ไม่สิ ทางนี้มั้ง', 'ขอโทษ ฉันเองก็ไม่รู้'],
    ['That way… no, this way?', 'Sorry. I didn’t know either.']),
  gateyak: H('soldier', '문턱 경비', '야크 머리뼈를 얹은 큰 몸', '졸다가 사고를 놓치고 끝까지 남 탓을 한 경비원',
    ['교대… 시간 아직이잖아.', '나 안 졸았어. 정말이야.'],
    ['ยัง… ไม่ถึงเวลาเปลี่ยนกะเลย', 'ฉันไม่ได้หลับนะ จริงๆ'],
    ['It’s… not shift change yet.', 'I wasn’t asleep. I swear.']),
  bonewalker: H('soldier', '순찰 (근속 삼백 년)', '살이 다 닳은 뼈', '지옥 1층 최고참. 생전 일은 본인도 잊었다',
    ['근속 삼백 년… 표창은 없고.', '집에 가는 버스가 몇 번이었더라.'],
    ['ทำงานสามร้อยปี… ไม่เคยได้รางวัล', 'รถเมล์กลับบ้านสายอะไรนะ'],
    ['Three hundred years’ service… no medal.', 'What number was the bus home again?']),
  // ── 2층 굶주림의 늪 (탐욕 · 남의 몫 빼앗기)
  mudworm: H('soldier', '늪 바닥 훑기', '늪충', '회식 때 남의 접시까지 긁어먹던 사람',
    ['한 입만… 한 입만 더.', '배가… 이제야 부르네.'],
    ['อีกคำ… อีกคำเดียว', 'เพิ่ง… อิ่มเอาตอนนี้'],
    ['One more bite… just one.', 'Finally… I’m full.']),
  glutton: H('soldier', '늪가 먹이 지키기', '배가 터질 듯한 탐식귀', '손님이 남긴 음식을 다시 내던 식당 주인',
    ['다 먹고 가요… 남기지 말고.', '엄마 밥이… 먹고 싶다.'],
    ['กินให้หมดนะ… อย่าเหลือ', 'อยาก… กินข้าวฝีมือแม่'],
    ['Eat it all… don’t leave any.', 'I want… my mom’s cooking.']),
  bogdead: H('soldier', '늪 메우기', '진흙 거인', '남의 논을 메워 건물을 올린 땅 투기꾼',
    ['이것도… 내 땅인데.', '흙이 이렇게 무거운 줄 몰랐어.'],
    ['นี่ก็… ที่ดินของฉันนะ', 'ไม่รู้เลยว่าดินมันหนักขนาดนี้'],
    ['This is… my land too.', 'I never knew dirt was this heavy.']),
  // ── 3층 피의 시장 (사기 · 기만)
  pactworm: H('soldier', '계약서 갉기', '피벌레', '깨알 같은 약관으로 보험금을 막던 설계사',
    ['작은 글씨… 읽어 보셨어야죠.', '이번 건 진짜였는데.'],
    ['ตัวหนังสือเล็กๆ… คุณควรอ่านนะ', 'ครั้งนี้ของจริงนะ'],
    ['The fine print… you should have read it.', 'This one was real, though.']),
  broker: H('soldier', '피 시세 매기기', '피상인', '사고차를 무사고로 팔던 중고차 딜러',
    ['반값에… 아니, 공짜로 줄게.', '한 번은 정직하게 팔아 보고 싶었어.'],
    ['ครึ่งราคา… ไม่สิ ให้ฟรีเลย', 'อยากขายแบบซื่อสัตย์สักครั้ง'],
    ['Half price… no, free. Take it.', 'I wanted to sell one thing honestly.']),
  haggler: H('soldier', '장터 바가지 · 소매치기', '가면 쓴 도적', '관광객만 골라 바가지를 씌우던 노점상',
    ['돌려줄게, 돌려준다니까.', '내 지갑… 누가 가져갔지?'],
    ['จะคืนให้ บอกว่าจะคืนให้ไง', 'กระเป๋าตังค์ฉัน… ใครเอาไป'],
    ['I’ll give it back, I said I would.', 'My wallet… who took it?']),
  debtbones: H('soldier', '빚 독촉 (고참)', '장부를 든 뼈', '이자만 받으러 다니다 원금을 잊은 사채업자',
    ['이자만… 이자만 받을게.', '장부에 내 이름도 있었구나.'],
    ['แค่ดอก… ขอแค่ดอก', 'ในบัญชีก็มีชื่อฉันด้วยสินะ'],
    ['Just the interest… only that.', 'So my name was in the ledger too.']),
  // ── 4층 비명의 용광로 (폭력 · 상해)
  cinderimp: H('soldier', '용광로 불씨 나르기', '불씨귀', '홧김에 이웃집에 불을 지른 사람',
    ['뜨거워… 이제 알겠어.', '그 집에 사람 없는 줄 알았어.'],
    ['ร้อน… ตอนนี้เข้าใจแล้ว', 'นึกว่าบ้านนั้นไม่มีคน'],
    ['It burns… now I get it.', 'I thought that house was empty.']),
  hammerman: H('soldier', '쇠 두드리기', '쇠망치를 쥔 몸', '빚 받으러 다니던 해결사',
    ['시킨 대로 한 거야.', '손이 안 떨려서… 그게 무서웠지.'],
    ['ทำตามที่สั่งเท่านั้น', 'มือไม่สั่นเลย… นั่นแหละที่น่ากลัว'],
    ['I only did what I was told.', 'My hands never shook… that scared me.']),
  ironclad: H('soldier', '용광로 입구 지키기', '철갑을 두른 몸', '학창 시절 주먹으로 반을 다스린 사람',
    ['갑옷… 벗고 싶어. 무거워.', '그때 미안하다고 할걸.'],
    ['อยากถอด… เกราะมันหนัก', 'น่าจะขอโทษตั้งแต่ตอนนั้น'],
    ['This armor… I want it off. It’s heavy.', 'I should have said sorry back then.']),
  chainbones: H('soldier', '사슬 감기 (고참)', '사슬을 감은 뼈', '스스로 사슬을 감고 아무도 안 시켰다고 말하는 고참',
    ['사슬은 내가 감았어. 아무도 안 시켰어.', '이제 좀 가벼워졌네.'],
    ['โซ่นี่ฉันพันเอง ไม่มีใครสั่ง', 'เบาตัวขึ้นหน่อยแล้ว'],
    ['I wound these chains myself. Nobody made me.', 'Lighter now, at least.']),
  // ── 5층 가면의 도시 (선의를 가장한 조종)
  maskfiend: H('soldier', '거리 웃음 짓기', '가면귀', '자선단체를 차려 기부금을 빼돌린 사람',
    ['다 너 잘되라고 한 거야.', '가면 벗으면… 누가 날 알아볼까.'],
    ['ทำไปก็เพื่อตัวเธอทั้งนั้น', 'ถ้าถอดหน้ากาก… จะมีใครจำได้ไหม'],
    ['It was all for your own good.', 'Without the mask… would anyone know me?']),
  whisperer: H('soldier', '귓속말 퍼뜨리기', '속삭임꾼', '귓속말 한마디로 사람을 갈라놓던 교주의 측근',
    ['쉿… 아무한테도 말하지 마.', '내 목소리, 처음으로 크게 들리네.'],
    ['ชู่… อย่าบอกใครนะ', 'เพิ่งได้ยินเสียงตัวเองดังๆ ครั้งแรก'],
    ['Shh… don’t tell anyone.', 'First time I’ve heard my own voice out loud.']),
  puppetsoldier: H('soldier', '줄 매달린 보초', '인형 병사', '시키면 뭐든 한 사람. 누가 시켰는지는 안 물었다',
    ['줄이… 끊겼어. 이제 어떡하지.', '명령을 기다리고 있었어요.'],
    ['เชือก… ขาดแล้ว ทำไงดี', 'ผมรอคำสั่งอยู่นะ'],
    ['The strings… they’re cut. Now what?', 'I was waiting for orders.']),
  maskbones: H('soldier', '가면 진열 (고참)', '가면 쓴 뼈', '얼굴이 닳아 가면을 쓴 고참',
    ['얼굴이 없어서 가면을 쓴 거야.', '웃는 가면이 제일 오래 버텼어.'],
    ['ไม่มีหน้า เลยต้องใส่หน้ากาก', 'หน้ากากยิ้มอยู่ทนที่สุด'],
    ['I wore the mask because I had no face.', 'The smiling one lasted the longest.']),
  // ── 6층 거울 미궁 (남의 얼굴과 삶을 훔침)
  glassspider: H('soldier', '거울 틈 기어 다니기', '유리 거미', '남의 사진으로 다른 사람인 척 살던 사람',
    ['이 얼굴도… 빌린 거였어.', '진짜 내 사진은 한 장도 없네.'],
    ['หน้านี้ก็… ยืมเขามา', 'รูปจริงของฉันสักใบก็ไม่มี'],
    ['This face… was borrowed too.', 'Not one real photo of me.']),
  mimic: H('soldier', '지나가는 이 흉내 내기', '모방귀', '남의 논문을 베껴 교수가 된 사람',
    ['이 말도… 누가 한 말이었더라.', '처음으로 내 목소리로 소리 지르네.'],
    ['คำนี้ก็… ใครพูดไว้นะ', 'เพิ่งได้กรีดร้องด้วยเสียงตัวเองครั้งแรก'],
    ['These words… whose were they?', 'First scream in my own voice.']),
  shardknight: H('soldier', '미궁 길목 지키기', '깨진 거울 갑옷', '쌍둥이 형의 이름으로 평생을 산 사람',
    ['형… 이제 이름 돌려줄게.', '깨진 조각마다 다른 얼굴이야.'],
    ['พี่… ตอนนี้ฉันจะคืนชื่อให้พี่นะ', 'เศษแต่ละชิ้นเป็นคนละหน้า'],
    ['Brother… you can have your name back.', 'A different face in every shard.']),
  mirrorbones: H('soldier', '거울 닦기 (고참)', '거울 앞의 뼈', '거울 앞에서 백 년을 보낸 고참',
    ['백 년을 봤는데… 아직도 내가 누군지 몰라.', '비춰 줄 살이 없어서 편해.'],
    ['ส่องมาร้อยปี… ยังไม่รู้ว่าตัวเองเป็นใคร', 'ไม่มีเนื้อให้สะท้อน สบายดี'],
    ['A hundred years of looking… still don’t know who I am.', 'No flesh left to reflect. It’s easier.']),
  lostreflection: H('extra', '배역: 길 잃은 반영', '흐릿한 사람 몸', '남의 얼굴로 결혼까지 한 사람. 이 배역을 자원했다',
    ['…저 원래 이 배역 아니었어요.', '얼굴 찾으면 연락 주세요.'],
    ['…ฉันไม่ได้รับบทนี้ตั้งแต่แรกนะ', 'ถ้าเจอหน้าฉันช่วยบอกด้วย'],
    ['…This wasn’t supposed to be my role.', 'If you find my face, let me know.']),
  // ── 7층 사슬의 감옥해 (가두고 자유를 빼앗음)
  chainfiend: H('soldier', '사슬 채우기', '사슬귀', '노동자의 여권을 빼앗고 가둬 일 시킨 업주',
    ['열쇠는… 서랍 맨 아래 칸에.', '나가고 싶다고, 한 번만 말하지.'],
    ['กุญแจ… อยู่ลิ้นชักล่างสุด', 'ถ้าบอกว่าอยากออกไปสักครั้งก็ดี'],
    ['The key… bottom drawer.', 'If only they’d said once they wanted out.']),
  drownedwraith: H('soldier', '물가 끌어들이기', '물에 불은 망령', '정원을 넘겨 태우고 구명조끼를 따로 팔던 선주',
    ['물이… 생각보다 차갑네.', '다들 내려 줬어야 했는데.'],
    ['น้ำ… เย็นกว่าที่คิด', 'น่าจะให้ทุกคนลงจากเรือ'],
    ['The water… colder than I thought.', 'I should have let them all off.']),
  jailer: H('soldier', '감방 순찰', '검은 간수복', '독방 열쇠를 일부러 잃어버리던 교도관',
    ['점호… 아무도 대답을 안 해.', '나도 퇴근하고 싶었다고.'],
    ['ขานชื่อ… ไม่มีใครตอบเลย', 'ฉันก็อยากเลิกงานเหมือนกัน'],
    ['Roll call… nobody answers.', 'I wanted to go home too, you know.']),
  drownbones: H('soldier', '바다 밑 지키기 (고참)', '물이끼 낀 뼈', '바닥에 닿은 지 오래된 고참',
    ['바닥에 닿으니 조용하더라.', '숨 쉬는 법… 다 잊었어.'],
    ['พอถึงก้นทะเลก็เงียบดี', 'ลืมวิธีหายใจ… หมดแล้ว'],
    ['It was quiet, once I hit the bottom.', 'Forgot… how to breathe.']),
  chaindead: H('extra', '배역: 사슬 끄는 망자', '사슬을 찬 사람 몸', '남을 묶어 두던 사람. 사슬 소리 내는 배역을 받았다',
    ['저 오늘 퇴근이에요? …아니구나.', '사슬 소리, 내일도 낼게요.'],
    ['วันนี้ผมเลิกงานได้แล้วเหรอครับ …อ๋อ ยังสินะ', 'พรุ่งนี้จะลากโซ่ให้ดังอีกนะ'],
    ['Am I off for today? …No, huh.', 'I’ll rattle the chains again tomorrow.']),
  // ── 8층 검은 사냥숲 (재미로 사냥)
  shadowwolf: H('soldier', '숲길 몰이', '그림자 늑대', '재미로 길고양이를 쏘던 사람',
    ['깨갱… 아, 이게 그 소리구나.', '도망칠 데가 없네. 걔들도 그랬겠지.'],
    ['เอ๋ง… อ้อ เสียงนี้นี่เอง', 'ไม่มีที่ให้หนี พวกมันก็คงเป็นแบบนี้'],
    ['Yelp… oh. So that’s the sound.', 'Nowhere to run. Same for them, I guess.']),
  hornhunter: H('soldier', '사냥감 표시하기', '뿔을 단 사냥꾼', '벽에 머리를 거는 트로피 사냥꾼',
    ['벽에 걸지 마… 제발.', '총소리가 이렇게 컸었나.'],
    ['อย่าเอาไปแขวนผนัง… ขอร้อง', 'เสียงปืนดังขนาดนี้เลยเหรอ'],
    ['Don’t hang me on the wall… please.', 'Was a gunshot always this loud?']),
  headless: H('soldier', '사냥 대회 심판', '목 없는 기사', '사냥 대회에서 해마다 우승하던 사람',
    ['내 머리… 어디 뒀더라.', '박수 소리가 안 들려.'],
    ['หัวฉัน… วางไว้ไหนนะ', 'ไม่ได้ยินเสียงปรบมือเลย'],
    ['My head… where did I put it?', 'I can’t hear the applause.']),
  huntbones: H('soldier', '몰이꾼 (고참)', '활을 멘 뼈', '몰이만 하다 사냥은 한 번도 못 해 본 고참',
    ['몰이꾼은 늘 마지막에 쓰러지지.', '숲이 드디어 조용하네.'],
    ['คนต้อนสัตว์ล้มเป็นคนสุดท้ายเสมอ', 'ป่าเงียบสักที'],
    ['The beater always falls last.', 'The forest is finally quiet.']),
  hunted: H('extra', '배역: 쫓기는 망자', '뿔 돋은 사람 몸', '재미로 사냥하던 사람. 쫓기는 배역을 받았다',
    ['잡혔다… 이제 좀 쉴 수 있겠다.', '다음 판엔 사냥꾼 하고 싶어요.'],
    ['โดนจับแล้ว… ได้พักสักที', 'รอบหน้าขอเป็นนักล่าบ้าง'],
    ['Caught… I can finally rest.', 'Next round I want to be the hunter.']),
  // ── 9층 멈춘 시간의 도시 (남의 시간을 빼앗음)
  tickbug: H('soldier', '초침 갉기', '시간을 낭비한 벌레', '야근을 당연하게 시키던 팀장',
    ['오 분만… 오 분만 더.', '퇴근 시간이… 언제였지.'],
    ['อีกห้านาที… ห้านาทีเดียว', 'เวลาเลิกงาน… กี่โมงนะ'],
    ['Five minutes… just five more.', 'Quitting time… when was it?']),
  loopwraith: H('sergeant', '같은 길 되돌리기 (조장)', '되감기는 망령', '같은 얘기로 남을 몇 시간씩 붙잡던 사람',
    ['내가 이 얘기 했던가… 했던가….', '드디어 끝나는구나. 고마워.'],
    ['ฉันเล่าเรื่องนี้ไปแล้วเหรอ… แล้วเหรอ…', 'จบสักที ขอบใจนะ'],
    ['Did I tell you this already… already…', 'It’s finally ending. Thank you.']),
  clockknight: H('sergeant', '시계탑 지키기 (조장)', '태엽 갑옷', '남의 남은 날을 이자로 받던 고리대금업자',
    ['시간이… 다 됐습니다.', '내 시계만 늘 빨랐어.'],
    ['หมด… เวลาแล้วครับ', 'นาฬิกาของฉันเดินเร็วตลอด'],
    ['Time… is up.', 'Only my clock ever ran fast.']),
  clockbones: H('soldier', '태엽 감기 (고참)', '톱니 낀 뼈', '태엽을 감다 손가락뼈만 남은 고참',
    ['째깍… 째… 까….', '멈추니까 이제야 들리네.'],
    ['ติ๊ก… ต็อก… ต…', 'พอหยุดแล้วถึงได้ยิน'],
    ['Tick… tic… k…', 'Only now that it stops can I hear it.']),
  stillcitizen: H('extra', '배역: 멈춘 시민', '굳은 사람 몸', '약속마다 남을 기다리게 한 사람. 기다리는 배역을 받았다',
    ['저 지금 몇 시에 쓰러진 거예요?', '이 장면 끝나면 버스 와요?'],
    ['ผมล้มตอนกี่โมงเนี่ย', 'ฉากนี้จบแล้วรถเมล์จะมาไหม'],
    ['What time did I just fall down?', 'When this scene ends, does the bus come?']),
  // ── 10층 부패의 궁정 (남의 몫으로 연회 · 썩은 권력)
  rotworm: H('soldier', '연회장 바닥 치우기', '부패충', '공사비를 빼돌려 다리를 무너뜨린 공무원',
    ['서류는… 완벽했는데.', '그 다리… 내 아이도 건넜어.'],
    ['เอกสาร… สมบูรณ์แบบแท้ๆ', 'สะพานนั้น… ลูกฉันก็เดินข้าม'],
    ['The paperwork… was perfect.', 'That bridge… my kid crossed it too.']),
  blackservant: H('sergeant', '연회 시중 (조장)', '검은 시종복', '권력자의 뒷일을 처리하던 비서',
    ['모시던 분은… 저를 모르실 거예요.', '한 번도 앉아 본 적 없는 식탁이에요.'],
    ['เจ้านายที่ฉันรับใช้… คงจำฉันไม่ได้', 'โต๊ะนี้ฉันไม่เคยได้นั่งเลย'],
    ['The one I served… wouldn’t know my name.', 'A table I never once sat at.']),
  fallenknight: H('sergeant', '궁정 호위 (조장)', '녹슨 기사 갑옷', '뇌물을 받던 경찰 간부',
    ['배지가… 녹슬었네.', '처음엔 나도 정의였어.'],
    ['ตราประจำตัว… ขึ้นสนิมแล้ว', 'ตอนแรกฉันก็เคยเป็นฝ่ายธรรมะ'],
    ['The badge… it’s rusted.', 'I was justice once, at the start.']),
  rotbones: H('soldier', '음식 썩히기 (고참)', '썩은 뼈', '연회가 끝나기를 천 년째 기다리는 고참',
    ['연회는 계속돼. 나만 빠질 뿐.', '썩는 데도 오래 걸리더라.'],
    ['งานเลี้ยงยังดำเนินต่อ แค่ฉันออกไป', 'เน่ายังใช้เวลานานเลย'],
    ['The feast goes on. Just without me.', 'Even rotting takes a long time.']),
  feastghost: H('extra', '배역: 굶은 연회객', '굶어 마른 사람 몸', '남의 몫으로 차린 상에서 배 터지게 먹던 사람. 굶는 배역을 받았다',
    ['이제 디저트 나와요?', '제 자리… 치우지 마세요.'],
    ['ของหวานมาหรือยัง', 'ที่นั่งของฉัน… อย่าเก็บนะ'],
    ['Is dessert coming now?', 'Don’t… clear my place.']),
  // ── 11층 무명의 서고 (이름과 기록을 지움)
  paperwraith: H('sergeant', '명부 정리 (조장)', '종이 망령', '명부를 조작해 사람을 서류에서 지운 관리',
    ['내 이름은… 몇 쪽에 있었지.', '찢지 마. 아직 다 안 읽었어.'],
    ['ชื่อฉัน… อยู่หน้าไหนนะ', 'อย่าฉีก ยังอ่านไม่จบ'],
    ['My name… what page was it on?', 'Don’t tear it. I haven’t finished reading.']),
  blankfiend: H('sergeant', '책장 비우기 (조장)', '백지귀', '남의 작품에서 원작자 이름을 지운 출판업자',
    ['여기… 누가 썼는지 적어 줘.', '하얀 게 이렇게 무서운 색인 줄.'],
    ['ตรงนี้… เขียนด้วยว่าใครแต่ง', 'ไม่นึกว่าสีขาวจะน่ากลัวขนาดนี้'],
    ['Here… write down who wrote it.', 'I never knew white could be this frightening.']),
  memcollector: H('sergeant', '기억 걷기 (조장)', '기억 주머니를 단 몸', '치매 노인의 재산을 가로챈 간병인',
    ['할머니 이름이… 순자. 순자였어.', '기억 하나만 두고 갈게. 내 거야.'],
    ['ชื่อยาย… ซุนจา ยายชื่อซุนจา', 'ขอทิ้งความทรงจำไว้อันเดียว ของฉันเอง'],
    ['Grandma’s name was… Sunja. It was Sunja.', 'I’ll leave one memory behind. My own.']),
  inkbones: H('soldier', '잉크 갈기 (고참)', '잉크 밴 뼈', '먹을 갈다 손끝이 검게 굳은 고참',
    ['번졌어… 다 번졌어.', '마지막 줄은 내가 쓸게.'],
    ['เลอะ… เลอะหมดแล้ว', 'บรรทัดสุดท้ายขอเขียนเอง'],
    ['It’s smudged… all of it.', 'Let me write the last line.']),
  lostname: H('extra', '배역: 이름 잃은 자', '얼굴이 흐린 사람 몸', '남의 이름을 지우던 사람. 이름 없는 배역을 받았다',
    ['저 크레딧에… 이름 나와요?', '누가 저 좀 불러 줘요. 아무 이름이나.'],
    ['ตอนเครดิต… มีชื่อผมไหม', 'ใครก็ได้เรียกผมที ชื่ออะไรก็ได้'],
    ['In the credits… is my name there?', 'Someone call me. Any name will do.']),
  // ── 12층 왕관 없는 황궁 (짓밟고 군림)
  ironmask: H('sergeant', '황궁 문 지키기 (조장)', '철가면 병사', '시위대를 짓밟은 진압대장',
    ['명령이었다… 명령이었어.', '가면 안에서 나도 울고 있었어.'],
    ['มันเป็นคำสั่ง… คำสั่ง', 'ใต้หน้ากากฉันก็ร้องไห้อยู่'],
    ['It was an order… an order.', 'I was crying under the mask too.']),
  dominion: H('sergeant', '알현실 조장', '지배귀', '회사를 왕국처럼 다스린 회장',
    ['무릎 꿇어… 아니, 내가 꿇었구나.', '아무도 날 일으켜 주지 않네.'],
    ['คุกเข่า… ไม่สิ ฉันเองที่คุกเข่า', 'ไม่มีใครพยุงฉันขึ้นเลย'],
    ['Kneel… no, I’m the one kneeling.', 'Nobody’s helping me up.']),
  palacegiant: H('sergeant', '황궁 기둥 받치기 (조장)', '황궁 거인', '남의 등을 밟고 올라선 정치인',
    ['밑에… 누가 있었는지 몰랐어.', '높은 데서 떨어지니 오래 걸리네.'],
    ['ข้างล่าง… ไม่รู้ว่ามีใครอยู่', 'ตกจากที่สูงนี่นานจริง'],
    ['I never knew… who was underneath.', 'Falling from that high takes a while.']),
  palacebones: H('soldier', '계단 쓸기 (고참)', '비단 조각 걸친 뼈', '천 년 동안 황궁 계단만 쓴 고참',
    ['계단만 쓸었어. 천 년 동안.', '옥좌는… 한 번도 못 봤어.'],
    ['กวาดแต่บันได พันปี', 'บัลลังก์… ไม่เคยเห็นสักครั้ง'],
    ['Swept the stairs. A thousand years.', 'The throne… never saw it once.']),
  courtier: H('extra', '배역: 몰락한 신하', '낡은 관복의 사람 몸', '왕이 바뀔 때마다 절하는 횟수를 늘린 신하. 이 배역을 그대로 받았다',
    ['폐하, 소신은 이만… 퇴장하옵니다.', '대사가 한 줄 더 있었는데.'],
    ['ฝ่าบาท ข้าพระองค์… ขอทูลลาออกจากฉากพะย่ะค่ะ', 'ยังมีบทพูดอีกบรรทัดแท้ๆ'],
    ['Your Majesty, your humble servant… now takes his leave.', 'I had one more line.']),
  // ── 13층 심연의 옥좌 (절멸)
  formless: H('sergeant', '옥좌 둘레 떠돌기 (조장)', '정해진 모양 없는 몸', '지도에서 마을 이름을 지운 장군',
    ['내가… 원래 어떻게 생겼더라.', '아무 모양이나 좋으니 하나만.'],
    ['ฉัน… เดิมทีหน้าตาเป็นยังไงนะ', 'รูปร่างไหนก็ได้ ขอสักแบบ'],
    ['What… did I used to look like?', 'Any shape. Just give me one.']),
  voidgiant: H('sergeant', '심연 가장자리 지키기 (조장)', '공허 거인', '단추를 누른 사람',
    ['단추 하나였어. 그게 다야.', '그 도시에도… 이름이 있었지.'],
    ['แค่ปุ่มเดียว แค่นั้นเอง', 'เมืองนั้น… ก็มีชื่อนะ'],
    ['One button. That’s all it was.', 'That city… it had a name.']),
  abyssshadow: H('sergeant', '찾아온 이 따라 하기 (조장)', '마주친 사람을 빌린 몸', '본인도 모른다 — 너무 오래 남의 모습으로 있었다',
    ['…나도 너처럼 시작했어.', '이 얼굴, 돌려줄게.'],
    ['…ฉันก็เริ่มต้นแบบเธอ', 'หน้านี้ คืนให้นะ'],
    ['…I started out just like you.', 'Here, I’ll give you this face back.']),
  // ── 14층 반쪽빵 골목 (구호빵의 절반을 빼돌림)
  starveling: H('soldier', '배급 줄 서기', '목이 한 뼘 긴 마른 몸', '구호빵 상자를 반씩 덜어 팔던 배급소 직원',
    ['…반 개라도.', '아직 반 남았는데….'],
    ['…ครึ่งก้อนก็ยังดี', 'ยังเหลืออีกครึ่ง…'],
    ['…Even half a loaf.', 'There’s still half left….']),
  doughfiend: H('soldier', '반죽 부풀리기', '반죽으로 된 몸', '밀가루에 톱밥을 섞어 굽던 제빵 공장장',
    ['아직 덜 부풀었는데.', '오븐… 문 좀 열어 줘.'],
    ['ยังขึ้นฟูไม่เต็มที่เลย', 'เตาอบ… เปิดประตูให้หน่อย'],
    ['It hasn’t finished rising.', 'The oven… open the door.']),
  rationkeeper: H('sergeant', '배급 창구 집행 (조장)', '오른 팔뚝이 밀대인 몸', '서류 한 장 빠졌다고 배급을 끊던 구호청 공무원',
    ['다음 분.', '서류가… 하나 빠졌네요.'],
    ['คนต่อไป', 'เอกสาร… ขาดไปใบหนึ่ง'],
    ['Next.', 'One form… seems to be missing.']),
  ovenbones: H('soldier', '화덕 불 지키기 (고참)', '그을린 뼈', '화덕 앞에서 살이 다 탄 고참',
    ['불 꺼지면… 빵도 끝이야.', '탄 쪽은 내가 먹을게.'],
    ['ถ้าไฟดับ… ขนมปังก็จบ', 'ส่วนที่ไหม้ ฉันกินเอง'],
    ['When the fire dies… so does the bread.', 'I’ll eat the burnt end.']),
  // ── 15층 갈라진 우물터 (가뭄 때 물을 가두고 목마름을 판 죄)
  parchmouth: H('soldier', '빈 국자 들고 줄 서기', '입술이 갈라 터진 마른 몸', '우물 앞에 줄을 세워 놓고 한 국자씩 덜어 팔던 물장수',
    ['…한 모금만.', '국자가 또 비었네.'],
    ['…ขอแค่อึกเดียว', 'ทัพพีว่างอีกแล้ว'],
    ['…Just one sip.', 'The ladle’s empty again.']),
  cracklurk: H('sergeant', '갈라진 땅 밑 지키기 (조장)', '갈라진 흙 판갑을 두른 긴 몸', '저수지 둑을 일부러 허물어 이웃 논을 말려 사들인 지주',
    ['땅이… 또 갈라진다.', '물길은 내가 돌렸지.'],
    ['ดิน… แตกอีกแล้ว', 'ทางน้ำน่ะ ฉันเป็นคนเบี่ยงเอง'],
    ['The ground… it’s splitting again.', 'I was the one who turned the stream.']),
  waterbailiff: H('sergeant', '물세 걷기 (조장)', '물값 장부를 끼고 다니는 몸', '가뭄 든 해에 우물세를 세 배로 올린 고을 아전',
    ['장부에… 한 줄 남았는데.', '세금은 내셔야죠. 물이 없어도.'],
    ['ในบัญชี… ยังเหลืออีกบรรทัด', 'ภาษีก็ต้องจ่ายนะ ต่อให้ไม่มีน้ำ'],
    ['One line… left in the ledger.', 'Tax is tax. Water or no water.']),
  saltgolem: H('soldier', '마른 우물 바닥 지키기', '소금이 엉겨 굳은 몸', '짠물을 단물이라 속여 팔던 우물 주인',
    ['짜다… 그래도 물이야.', '단물이라고… 했잖아.'],
    ['เค็ม… แต่ก็ยังเป็นน้ำ', 'ก็บอกแล้วว่าน้ำจืด'],
    ['Salty… but it’s still water.', 'I told them it was sweet.']),
  wellbones: H('soldier', '두레박줄 감기 (고참)', '바싹 마른 뼈', '우물 밑바닥에서 마지막 물을 긁다 줄이 끊긴 고참',
    ['줄… 줄 좀 내려 줘.', '바닥에 아직 조금….'],
    ['เชือก… หย่อนเชือกลงมาหน่อย', 'ที่ก้นบ่อยังเหลืออยู่นิดหน่อย…'],
    ['The rope… lower the rope.', 'There’s still a little at the bottom….']),
  dryseeker: H('soldier', '마른 우물 들여다보기', '빈 바가지를 든 몸', '이웃 우물에 흙을 메워 제 우물 물값을 올린 사람',
    ['여긴… 말랐어.', '다음 우물엔 있겠지.'],
    ['ที่นี่… แห้งแล้ว', 'บ่อถัดไปคงจะมี'],
    ['This one’s… dry.', 'The next well will have some.']),
  // ── 331차 16층 지워진 문패길 (남의 집을 빼앗고 문패의 이름을 긁어낸 죄)
  doorpick: H('soldier', '잠긴 문 따기 (둘이 한 조)', '붉은 살 · 납작모자를 눌러쓴 마른 몸', '집 비운 사이 자물쇠를 바꿔 달고 제 집이라 우긴 열쇠공',
    ['열려 있길래… 들어갔을 뿐이야.', '우리 집 열쇠가… 어디 갔지.', '문 좀 잠가 줘. 누가 또 오잖아.'],
    ['ประตูมันเปิดอยู่… ฉันก็แค่เข้าไป', 'กุญแจบ้านฉัน… หายไปไหน', 'ช่วยล็อกประตูที เดี๋ยวมีคนมาอีก'],
    ['It was open… I only walked in.', 'My own house key… where did it go?', 'Lock the door, please. Someone will come again.']),
  mover: H('sergeant', '이삿짐 빼돌리기 (조장)', '남의 보따리를 산처럼 진 붉은 몸', '이사하는 날마다 상자 하나씩 "길에서 잃어버린" 짐꾼',
    ['이 상자는… 내 게 아니야.', '무거워. 다들 뭘 이렇게 많이 갖고 살아.', '깨지는 거라고 써 있었는데….'],
    ['ลังนี้… ไม่ใช่ของฉัน', 'หนัก ทำไมทุกคนมีของเยอะขนาดนี้', 'มันเขียนไว้ว่าของแตกง่าย….'],
    ['This box… isn’t mine.', 'Heavy. Why does everyone own so much?', 'It did say fragile….']),
  evictor: H('sergeant', '강제 집행 (조장)', '노란 안전모와 쇠망치를 받은 붉은 몸', '겨울 새벽에만 골라 철거를 나간 용역 반장',
    ['난 종이에 적힌 대로 했어.', '그 집 애가… 아직 자고 있었지.', '이 망치, 이제 누가 들지.'],
    ['ฉันทำตามที่กระดาษเขียน', 'เด็กบ้านนั้น… ยังหลับอยู่เลย', 'ค้อนนี่ ต่อไปใครจะถือ'],
    ['I did what the paper said.', 'The child in that house… was still asleep.', 'Who’ll carry this hammer now?']),
  wireman: H('sergeant', '전기 끊기 (조장)', '전선을 어깨에 감은 붉은 몸', '밀린 집의 불을 끊으러 다니다, 안에 누가 있는지는 끝내 보고하지 않은 전기공',
    ['차단기… 내가 내렸어.', '저 집에 불이 켜져 있었는데.', '손끝이 저려. 살아 있을 때도 그랬나.'],
    ['เบรกเกอร์… ฉันสับลงเอง', 'บ้านนั้นไฟยังเปิดอยู่แท้ๆ', 'ปลายนิ้วชา ตอนมีชีวิตก็เป็นแบบนี้หรือเปล่า'],
    ['The breaker… I’m the one who pulled it.', 'There was a light on in that house.', 'My fingertips are numb. Were they like this when I was alive?']),
  pactimp: H('soldier', '계약 집행 (막인의 서랍에서 산다)', '계약서로 몸을 감은 작고 붉은 몸', '읽지 않은 계약서에 손도장을 찍고 그 종이의 일부가 된 사람들',
    ['글씨가 작아서… 몰랐어.', '도장, 돌려줘.', '몇 조 몇 항이었지….'],
    ['ตัวหนังสือมันเล็ก… ฉันไม่รู้', 'ขอตราประทับคืน', 'ข้อที่เท่าไหร่นะ….'],
    ['The print was so small… I didn’t know.', 'Give me back my seal.', 'Which clause was it….']),
};

/** 151차: 취업을 후회하는 영혼의 말 — 다시 태어날 길을 스스로 닫았다 */
export const REGRET: Record<Lang, string[]> = {
  ko: ['다시 태어날 수 있었는데….', '환생 창구… 그때 갔어야 했어.', '계약서에 \'영구\'라고 쓰여 있었지.', '여기 오면 편할 줄 알았어.', '한 번만 더… 사람으로.', '천국 문… 한 번 보기라도 할걸.', '총무국 도장이 이렇게 무거운 줄.', '엄마 얼굴, 다음 생엔 못 보겠네.'],
  th: ['ฉันเกิดใหม่ได้แท้ๆ….', 'ช่องเกิดใหม่… ตอนนั้นน่าจะไป', 'ในสัญญาเขียนว่า \'ถาวร\' นี่นะ', 'นึกว่ามาที่นี่แล้วจะสบาย', 'ขออีกครั้ง… เป็นคน', 'ประตูสวรรค์… น่าจะได้ดูสักครั้ง', 'ไม่นึกว่าตราประทับสำนักงานกลางจะหนักขนาดนี้', 'ชาติหน้าคงไม่ได้เห็นหน้าแม่แล้ว'],
  en: ['I could have been born again….', 'The rebirth window… I should have gone.', 'The contract did say \'permanent.\'', 'I thought it would be easier down here.', 'Just once more… as a person.', 'Heaven’s gate… I should have at least looked.', 'Never knew the General Affairs Bureau’s seal could weigh this much.', 'I won’t see my mother’s face in the next life.'],
};
const REGRET_KEYS = ['ashbug', 'ashen', 'bonewalker', 'glutton', 'broker', 'haggler', 'hammerman', 'ironclad', 'puppetsoldier', 'whisperer', 'mimic', 'shardknight', 'lostreflection', 'jailer', 'chaindead', 'hunted', 'tickbug', 'loopwraith', 'stillcitizen', 'blackservant', 'fallenknight', 'feastghost', 'memcollector', 'lostname', 'ironmask', 'palacebones', 'courtier', 'voidgiant', 'starveling', 'doorpick', 'mover', 'wireman', 'pactimp', 'parchmouth', 'dryseeker', 'wellbones', 'rationkeeper', 'ovenbones'];
for (const k of REGRET_KEYS) if (HIRE[k]) HIRE[k].regret = true;

/**
 * 151차 층주 — 층의 관리자 겸 대장 (고위 악마). 대부분은 지옥의 주인이나 사도가 빚었다(made).
 * 몇은 대악마가 되기 전에 사람이었다(human) — 고대 · 중세에서 시작한 이야기. 내부 설정 (한국어).
 */
export interface LordRecord { origin: 'made' | 'human'; by?: string; era?: string; past: string }
export const LORDS: Record<string, LordRecord> = {
  ashgal: { origin: 'made', by: '지옥의 주인', past: '첫 문턱에 쌓인 재를 빚어 세운 숯 바위 거인. 문턱을 넘는 자의 첫 발소리를 듣기 위해 만들어졌다.' },
  gurma: { origin: 'made', by: '사도', past: '굶주림의 늪을 메우려고 빚은 산 같은 배. 아무리 먹어도 차지 않게 만들어졌다 — 그래서 가끔 잠든다.' },
  serane: { origin: 'made', by: '사도', past: '피의 시장의 첫 거래 장부에서 태어났다. 값을 매기지 못하는 것을 견디지 못한다.' },
  barkan: { origin: 'made', by: '사도', past: '비명의 용광로가 처음 달아오를 때 쇳물과 함께 부어 만든 층주. 식는 법을 모른다.' },
  marcion: { origin: 'human', era: '16세기 베네치아', past: '가면극단의 단장. 굶는 배우들에게 "웃는 가면을 쓰면 배고픔도 연기"라며 품삯을 가로챘다. 죽은 뒤 가면을 벗지 못해 그 가면이 얼굴이 되었고, 사도가 그 얼굴을 보고 층주로 데려갔다.' },
  lilmir: { origin: 'made', by: '사도', past: '깨진 거울 조각마다 비친 훔친 얼굴들을 모아 빚었다. 자기 얼굴은 없다.' },
  dorkain: { origin: 'made', by: '사도', past: '감옥해 바닥에 가라앉은 열쇠들을 녹여 만든 간수장. 열쇠 소리를 들으면 잠들지 못한다.' },
  fenrza: { origin: 'made', by: '사도', past: '사냥숲에서 쏘아 맞힌 짐승들의 마지막 숨을 엮어 만든 사냥꾼. 쫓기는 쪽의 기분을 모르게 만들어졌다.' },
  crovel: { origin: 'human', era: '14세기 프라하', past: '시계탑 장인. 성의 시계를 일부러 늦게 맞춰 장날마다 농부들의 시간을 팔았다. 스스로 만든 시계 안에서 죽었고, 멈춘 시간의 도시가 그를 맞았다.' },
  morbia: { origin: 'human', era: '고대 로마', past: '흉년에도 연회를 멈추지 않은 원로원 귀족. 곡물 배급을 자기 식탁으로 돌렸다. 썩어 가는 연회장이 그 사람의 마지막 식탁이 되었다.' },
  enochra: { origin: 'human', era: '고대 이집트', past: '신전의 서기장. 파라오의 명으로 비석과 기록에서 이름들을 깎아 냈다 — 나중엔 명령 없이도. 무명의 서고는 그가 지운 이름들로 지은 집이다.' },
  thanator: { origin: 'made', by: '지옥의 주인', past: '왕관 없는 황궁의 빈 옥좌를 지키라고 빚은 폭군의 그림자. 아무도 그 위에 앉지 못하게 하는 것이 일이다.' },
  formlessking: { origin: 'made', by: '지옥의 주인', past: '심연의 옥좌가 처음 생길 때 함께 났다. 정해진 모양이 없어 무엇이든 될 수 있지만, 아무것도 되지 않기로 했다.' },
  makin: { origin: 'human', era: '15세기 항구 도시의 셋집 골목', past: '배가 들어오는 골목에 집을 서른 채 가졌던 셋집 주인. 물난리가 난 해, 집문서를 물에서 건져 준다며 한 장씩 맡아 갔다. 돌려 달라는 사람에게는 문패부터 떼어 보였다 — 이름이 없으면 주인도 없다고. 그가 죽던 밤 골목 사람들은 아무도 그의 문을 두드리지 않았고, 아침에는 그의 문패만 긁혀 있었다. 사도가 그 문패를 새로 새겨 걸어 주는 대신 골목 하나를 통째로 맡겼다. 그래서 16층에서 이름이 성한 문은 그의 것 하나뿐이다.' },
  galsoe: { origin: 'human', era: '11세기 대가뭄 (사막 대상로의 우물 고을)', past: '고을에 하나 남은 깊은 우물의 우물지기. 가뭄이 들자 우물에 뚜껑을 덮고 자물쇠를 채웠다. 물 한 바가지에 곡식 한 말, 다음엔 밭문서, 마지막엔 사람을 받았다. 그해 마지막 밤, 그는 우물 뚜껑 위에서 열쇠를 쥔 채 목말라 죽었다. 사도가 그 손가락을 하나씩 펴 열쇠를 꺼냈고, 열쇠는 갈고리가 되었다. 지금은 층의 모든 물을 우물 밑바닥에 가둬 두고 그 위에서 잔다.' },
  banchi: { origin: 'human', era: '14세기 대기근 (1315~1317년 북유럽)', past: '구호 빵을 굽던 제빵 길드장. 배급 빵마다 절반을 덜어 내 몰래 팔았다. 반달 모양 빵 자국은 그가 칼로 빵을 가르던 자리다. 지금도 화덕 앞을 떠나지 못한다.' },
};

/** 쓰러질 때 새어 나오는 말 하나 (채용된 영혼이 아니면 없다) */
export function lastWord(key: string, l: Lang): string | null {
  const r = HIRE[key];
  const pool = r?.last[l];
  if (!pool?.length) return null;
  if (r.regret && Math.random() < 0.3) { const g = REGRET[l]; return g[Math.floor(Math.random() * g.length)]; } // 환생을 버린 것을 후회하는 이는 가끔 그 말을
  return pool[Math.floor(Math.random() * pool.length)];
}
