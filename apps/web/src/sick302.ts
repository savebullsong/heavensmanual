// 302차 첫 번째 생에만: 문가에 주저앉은 병든 사람 — 넷 가운데 하나를 고르고, 그 뒤는 하루 · 이틀 · 지옥까지 따라온다
import type { Look } from './character.ts';

export type SickWho = 0 | 1 | 2 | 3; // 병든 남성 · 여성 · 아이 · 노인
export interface Sick302 {
  who: SickWho;
  /** 만난 횟수 */ n: number;
  /** 마지막 대답: no = 주지 않았다(설교도) · half = 절반 → 털렸다 · all = 다 주었다 */ mode?: 'no' | 'half' | 'all';
  /** 마지막으로 만난 때 */ at: number;
  /** 다 준 돈의 합 (바트) */ gave: number;
  /** half: 다시 다가올 때 */ due?: number;
  /** 거리의 일(시신 · 소매치기)이 끝났다 */ end?: 1;
  /** 지옥에서 만났다 — 이 생에서는 다시 살아 있는 모습으로 나오지 않는다 (318차) */ hell?: 1;
  /** 318차 처음 만난 도시 — 그 뒤의 일(다시 앉아 있기 · 소매치기 · 시신)은 이 도시에서만 */ city?: string;
}
/** 지갑에 이만큼(약 100달러) 모이면 만난다 */
export const SICK_MIN = 3500;
/** 지옥에서 돌려받는 노전: 1달러에 1,000닢 · 많아야 100만 닢 (100만 닢 = 은행 환매로 50달러쯤 — 돈벌이는 되지 않는다) */
export const SICK_PER_USD = 1000, SICK_CAP = 1_000_000;
export const sickNotes = (usd: number) => Math.min(SICK_CAP, Math.max(0, Math.round((usd * SICK_PER_USD) / 100) * 100));
/** 만나지 않는 방: 내 집 · 남의 소굴 · 다른 세계의 방 */
export const SICK_SKIP = new Set(['home', 'hhome', 'thome', 'myhome', 'condo', 'suite', 'mafia', 'loan', 'rebirth', 'terrace', 'goatroom', 'cloudisle', 'shore', 'citytop', 'airport', 'voidroom', 'ghost', 'scrawl', 'pit', 'yacht', 'walled', 'rental']);

export function sickLook(who: SickWho, city?: string): Look {
  const skin = city === 'seoul' || city === 'hk' ? 0 : city === 'bkk' || !city ? 1 : city === 'dubai' || city === 'baba' ? 2 : 0;
  const L = [
    { sex: 'm', build: 0, hair: 1, cols: { 2: '#2a221c', 3: '#6f6a5c', 4: '#3c3832', 5: '#2c2620' } },
    { sex: 'f', build: 0, hair: 3, cols: { 2: '#2e241e', 3: '#7a6066', 4: '#46424a', 5: '#3a302c' } },
    { sex: 'm', build: 0, hair: 0, cols: { 2: '#2a201a', 3: '#8a7a52', 4: '#4a4238', 5: '#4e443a' } },
    { sex: 'm', build: 0, hair: 5, cols: { 2: '#c4beb2', 3: '#5c625c', 4: '#4a453c', 5: '#2c2824' } },
  ][who];
  return { skin, hairColor: 0, top: 0, bottom: 0, ...L } as Look;
}
export const SICK_SIZE = [1, 1, 0.68, 0.97] as const;
export const SICK_TINT = 0xd9dcc2; // 핏기 없는 얼굴

interface X302T {
  name: [string, string, string, string]; was: [string, string, string, string];
  ask: string; again: string[];
  opts: [string, string, string, string];
  no: string[]; sit: string[];
  preach: string[]; preachAns: string[];
  half: string[]; ownerName: string; owner: string; owner2: string[]; empty: string; gone: string[];
  all: string[]; allAgain: string[]; allToast: string;
  dead: [string, string, string, string]; deadAfter: string[]; deadLook: string[]; crowd: string[];
  thief: string[];
  hellHi: string[]; hellThanks: string[]; hellBig: string; hellGive: string; hellBank: string; hellToast: string; hellNo: string[]; hellThief: string[]; hellBye: string[];
}
export const X302: Record<'ko' | 'th' | 'en', X302T> = {
  ko: {
    name: ['병든 남성', '병든 여성', '병든 아이', '병든 노인'], was: ['병들었던 남성', '병들었던 여성', '병들었던 아이', '병들었던 노인'],
    ask: '선생님. 너무 아프고 배가 고픕니다. 저를 좀 도와주실 수 있나요?',
    again: ['선생님. 또 저예요. 약을 사 먹었는데 약이 저를 안 먹네요. 조금만 더 도와주세요.', '선생님… 그날 밥을 먹었습니다. 이틀은 갔어요. 이틀밖에 안 갔어요.', '발소리만 듣고 알았습니다. 선생님 발소리는 멈추는 소리가 나거든요.', '염치가 있으면 안 왔을 겁니다. 염치는 지난주에 팔았습니다. 도와주세요.', '문가 자리는 춥지만, 선생님이 들어오시는 문이라서요. 이번에도 부탁드립니다.', '이제 아픈 데를 세는 게 안 아픈 데를 세는 것보다 오래 걸립니다. 선생님.'],
    opts: ['주지 않는다', '일하라고 설교한다', '지갑의 돈을 절반만 준다 ({a})', '지갑의 돈을 다 준다 ({b})'],
    no: ['…네. 바쁘신 분을 붙잡았네요.', '괜찮습니다. 다들 그러셨어요. 선생님은 눈이라도 마주치셨잖아요.', '알겠습니다. 문 닫을 때까지만 앉아 있을게요.', '…죄송합니다. 못 본 걸로 해 주세요. 저도 그러겠습니다.'],
    sit: ['…', '(눈을 감고 있다. 숨이 얕다.)', '아까 말씀하셨잖아요. 괜찮습니다.', '(손바닥을 위로 한 채 잠들었다.)'],
    preach: ['사지가 멀쩡하면 일을 해야지. 나도 바닥부터 시작했어.', '공짜 돈은 사람을 망쳐. 오늘 주면 내일도 앉아 있을 거잖아.', '저 앞 가게에 사람 구한다고 붙어 있던데. 가 보기는 했나?'],
    preachAns: ['…가 봤습니다. 서 있지 못한다고 하니까, 앉아서 하는 일은 없다더군요.', '네. 일어나면 하겠습니다. 일어나면요.', '좋은 말씀 감사합니다. 배는 안 부르지만 잘 들었습니다.', '…선생님 말씀이 맞습니다. 맞는 말은 왜 다 배고플 때 들을까요.'],
    half: ['이, 이렇게나요? 감사합니다. 정말 감사합니다. 은혜는… 꼭, 빨리 갚겠습니다.', '절반이나 주시네요. 나머지 절반은 어디 두셨어요? 아, 아닙니다. 조심히 들고 다니세요.', '감사합니다, 선생님. 잠깐 손 좀 잡아도 될까요. 따뜻하시네요. 주머니도요.'],
    ownerName: '가게 주인', owner: '소매치기 당하신 거 아니에요?',
    owner2: ['방금 나간 사람이요, 아까까진 잘 걷던데.', '저 사람 어제는 저쪽 집 문가에 앉아 있었어요. 다리 바꿔 가면서 절던데.', '경찰이요? 부르시면 진술서만 두 시간이에요.'],
    empty: '지갑이 비었다. 준 돈도, 남긴 돈도 없다. ({n})',
    gone: ['거리를 훑었다. 아픈 사람은 많은데 그 사람은 없다.', '모퉁이까지 뛰어가 봤다. 절던 발자국이 중간부터 똑바르다.', '아무도 못 봤다고 한다. 다들 너무 빨리 대답한다.'],
    all: ['이걸… 다요? 선생님은요? 선생님은 뭘 드시려고요.', '…세지 않겠습니다. 세면 미안해서 못 받을 것 같아요. 감사합니다.', '이 돈으로 살겠습니다. 정말로 살아 보겠습니다. 이름이라도 알려 주세요. …아니, 모르는 게 낫겠네요. 기도할 땐 그냥 선생님이라고 하겠습니다.'],
    allAgain: ['또 다 주시네요. 선생님 지갑은 저 때문에 늘 새것이겠어요.', '이러다 선생님이 제 옆에 앉으시겠어요. 자리는 맡아 놓겠습니다.', '…왜 이렇게까지 하세요. 아니요, 대답은 안 하셔도 됩니다. 대답 들으면 다음에 못 올 것 같아서요.', '감사합니다. 오늘은 고기를 먹겠습니다. 두 점은 선생님 몫으로 남겨 놓을게요.'],
    allToast: '지갑의 돈을 모두 주었다. ({n})',
    dead: ['문 앞에 사람이 쓰러져 있다. 어제 문가에 앉아 있던 그 남자다. 손바닥이 위를 보고 있다.', '문 앞에 사람이 쓰러져 있다. 어제 그 여자다. 누가 신발 한 짝을 가져갔다.', '문 앞에 작은 것이 쓰러져 있다. 어제 그 아이다. 자는 줄 알고 다들 비켜 간다.', '문 앞에 사람이 쓰러져 있다. 어제 그 노인이다. 단추를 끝까지 채우고 누웠다.'],
    deadAfter: ['…배고프다던 말은 거짓말이 아니었다.', '도와 달라던 목소리가 아직 귀에 있다. 선생님, 하고.', '몸은 이미 식었다. 하루 전에는 따뜻했을 것이다.'],
    deadLook: ['숨이 없다. 주머니에는 빵 봉지 하나. 비었다.', '이미 늦었다. 어제는 늦지 않았다.', '눈을 감겨 주려고 했는데, 이미 감고 있다.'],
    crowd: ['어제부터 저기 있었대.', '누가 신고했겠지. 누가.', '아이고, 젊은… 아니, 나이가 몇이야 저게.', '밟지 말고 돌아가요.', '저 사람 엊그제도 배고프다고 하던데.'],
    thief: ['선생님, 또 뵙네요. 많이 버셨네요?', '배가 또 고파서요, 선생님.', '은혜 갚으러 왔습니다. 갚는 김에 조금만 더 빌리고요.'],
    hellHi: ['선생님. …선생님 맞으시죠? 저예요. 문가에 앉아 있던.', '발소리 듣고 알았습니다. 여기서도 멈추는 소리가 나네요, 선생님.'],
    hellThanks: ['전생에 도와주셔서 감사했습니다. 결국 병은 못 이겼는데, 배는 부른 채로 죽었습니다.', '그 돈으로 밥도 먹고 약도 먹고, 남은 날에는 창가 자리에 앉아 봤습니다. 감사했어요.', '살아서는 갚을 길이 없었습니다. 여기는 이상한 데예요. 고맙다는 말이 돈이 됩니다.'],
    hellBig: '선생님이 주신 게 얼만지 저는 못 셌는데, 명부국은 다 세어 놨더군요. 한 푼도 안 빠뜨리고요.',
    hellGive: '노전 {n}닢입니다. 받아 주세요. 이번엔 제가 드리는 겁니다.',
    hellBank: '들고 다니지 마세요. 여기서는 쓰러지면 다 떨어집니다. 은행이 있어요. 아픈 사람도 줄은 세워 줍니다.',
    hellToast: '노전 {n}닢을 받았다.',
    hellNo: ['그때 배가 많이 고팠습니다. 지금은 안 고파요. 그게 제일 이상합니다.', '원망하러 온 건 아닙니다. 다들 그냥 지나갔는데, 선생님 얼굴만 기억나서요. 왜일까요.', '일하라고 하셨던가요, 못 준다고 하셨던가요. 이제는 섞여서 잘 모르겠습니다. 결과는 같았으니까요.'],
    hellThief: ['지갑, 잘 썼습니다. 진짜로요. 사흘은 왕처럼 살았어요. 나흘째에 칼을 맞았고요.', '돌려드릴 게 없습니다. 여기 오니까 제 주머니부터 털더군요. 솜씨가 저보다 좋아요.', '선생님은 절반이라도 주셨는데. 저는 그 절반에서 멈출 줄을 몰랐네요.'],
    hellBye: ['그럼, 줄 서러 가 보겠습니다.', '다음 생에는 문 안쪽에서 뵙죠.', '아프지 마세요, 선생님.'],
  },
  th: {
    name: ['ชายป่วย', 'หญิงป่วย', 'เด็กป่วย', 'คนแก่ป่วย'], was: ['ชายที่เคยป่วย', 'หญิงที่เคยป่วย', 'เด็กที่เคยป่วย', 'คนแก่ที่เคยป่วย'],
    ask: 'คุณครับ ผมเจ็บและหิวเหลือเกิน พอจะช่วยผมหน่อยได้ไหมครับ',
    again: ['คุณครับ ผมอีกแล้ว ซื้อยามากินแล้ว แต่ยาไม่ยอมกินผมเลย ช่วยอีกนิดเถอะครับ', 'คุณครับ… วันนั้นผมได้กินข้าว อยู่ได้สองวัน อยู่ได้แค่สองวัน', 'ฟังเสียงเท้าก็รู้แล้วครับ เสียงเท้าคุณมีเสียงหยุด', 'ถ้ายังมียางอาย ผมคงไม่มา ยางอายขายไปตั้งแต่อาทิตย์ก่อนแล้ว ช่วยด้วยครับ', 'ตรงหน้าประตูมันหนาว แต่เป็นประตูที่คุณเดินเข้ามา รอบนี้ก็รบกวนด้วยครับ', 'ตอนนี้นับที่ที่เจ็บนานกว่านับที่ที่ไม่เจ็บแล้วครับ'],
    opts: ['ไม่ให้', 'เทศนาว่าให้ไปทำงาน', 'ให้เงินในกระเป๋าแค่ครึ่งเดียว ({a})', 'ให้เงินในกระเป๋าทั้งหมด ({b})'],
    no: ['…ครับ ผมรบกวนคนกำลังยุ่ง', 'ไม่เป็นไรครับ ใคร ๆ ก็แบบนี้ อย่างน้อยคุณยังสบตาผม', 'เข้าใจแล้วครับ ขอนั่งจนร้านปิดก็พอ', '…ขอโทษครับ ทำเป็นไม่เห็นผมเถอะ ผมก็จะทำแบบนั้น'],
    sit: ['…', '(หลับตาอยู่ หายใจตื้น)', 'คุณตอบแล้วนี่ครับ ไม่เป็นไร', '(หลับไปทั้งที่แบมือค้างไว้)'],
    preach: ['แขนขาก็ครบ ต้องทำงานสิ ฉันเองก็เริ่มจากศูนย์', 'เงินฟรีมันทำให้คนเสีย ให้วันนี้ พรุ่งนี้ก็นั่งอีก', 'ร้านข้างหน้าติดป้ายรับคนอยู่ ได้ลองไปหรือยัง'],
    preachAns: ['…ไปมาแล้วครับ พอบอกว่ายืนไม่ไหว เขาว่าไม่มีงานที่นั่งทำ', 'ครับ ลุกได้เมื่อไรจะทำ ถ้าลุกได้นะครับ', 'ขอบคุณสำหรับคำสอนครับ ไม่อิ่มท้อง แต่ฟังแล้วครับ', '…คุณพูดถูกครับ ทำไมคำพูดที่ถูกถึงมาตอนหิวทุกทีนะ'],
    half: ['ห… ให้เยอะขนาดนี้เลยหรือครับ ขอบคุณครับ ขอบคุณจริง ๆ บุญคุณนี้… จะรีบตอบแทนแน่', 'ให้ตั้งครึ่งหนึ่ง แล้วอีกครึ่งเก็บไว้ตรงไหนครับ อ้อ เปล่าครับ ถือดี ๆ นะครับ', 'ขอบคุณครับ ขอจับมือหน่อยได้ไหม มือคุณอุ่นดี กระเป๋าก็ด้วย'],
    ownerName: 'เจ้าของร้าน', owner: 'โดนล้วงกระเป๋าหรือเปล่าคะ',
    owner2: ['คนที่เพิ่งออกไป เมื่อกี้ยังเดินคล่องอยู่เลย', 'คนนั้นเมื่อวานนั่งอยู่หน้าร้านโน้น ขาที่กะเผลกสลับข้างกันด้วย', 'ตำรวจเหรอ ถ้าเรียกมา แค่ให้ปากคำก็สองชั่วโมงแล้ว'],
    empty: 'กระเป๋าว่างเปล่า ทั้งเงินที่ให้และเงินที่เหลือไว้ ({n})',
    gone: ['กวาดตามองทั้งถนน คนป่วยมีเยอะ แต่ไม่มีคนนั้น', 'วิ่งไปถึงหัวมุม รอยเท้าที่กะเผลกกลับตรงตั้งแต่กลางทาง', 'ทุกคนบอกว่าไม่เห็น ตอบเร็วเกินไปทุกคน'],
    all: ['นี่… ทั้งหมดเลยหรือครับ แล้วคุณล่ะ คุณจะกินอะไร', '…ผมจะไม่นับนะครับ ถ้านับแล้วคงรับไม่ลง ขอบคุณครับ', 'ผมจะใช้เงินนี้มีชีวิตต่อ จะลองมีชีวิตดูจริง ๆ ขอทราบชื่อหน่อยได้ไหม …ไม่เอาดีกว่า เวลาสวดมนต์จะเรียกว่าคุณเฉย ๆ'],
    allAgain: ['ให้หมดอีกแล้ว เพราะผม กระเป๋าคุณคงใหม่อยู่เสมอ', 'แบบนี้เดี๋ยวคุณก็ได้มานั่งข้างผม ผมจะจองที่ไว้ให้', '…ทำไมถึงทำขนาดนี้ ไม่ต้องตอบก็ได้ครับ ถ้าได้ยินคำตอบ คราวหน้าคงไม่กล้ามา', 'ขอบคุณครับ วันนี้จะกินเนื้อ เหลือสองชิ้นไว้เป็นส่วนของคุณ'],
    allToast: 'ให้เงินในกระเป๋าไปทั้งหมด ({n})',
    dead: ['มีคนล้มอยู่หน้าประตู ผู้ชายที่นั่งอยู่เมื่อวาน ฝ่ามือหงายขึ้นฟ้า', 'มีคนล้มอยู่หน้าประตู ผู้หญิงคนเมื่อวาน มีใครเอารองเท้าไปข้างหนึ่ง', 'มีร่างเล็ก ๆ ล้มอยู่หน้าประตู เด็กคนเมื่อวาน ใคร ๆ นึกว่าหลับเลยเดินอ้อมไป', 'มีคนล้มอยู่หน้าประตู คนแก่คนเมื่อวาน ติดกระดุมครบทุกเม็ดแล้วจึงนอนลง'],
    deadAfter: ['…ที่บอกว่าหิวนั้นไม่ใช่เรื่องโกหก', 'เสียงที่ขอให้ช่วยยังอยู่ในหู คุณครับ คำนั้น', 'ตัวเย็นแล้ว เมื่อวานคงยังอุ่นอยู่'],
    deadLook: ['ไม่หายใจแล้ว ในกระเป๋ามีถุงขนมปังใบเดียว ว่างเปล่า', 'สายไปแล้ว เมื่อวานยังไม่สาย', 'จะปิดตาให้ แต่เขาหลับตาอยู่แล้ว'],
    crowd: ['เขาว่าอยู่ตรงนั้นตั้งแต่เมื่อวาน', 'คงมีใครแจ้งแล้วแหละ ใครสักคน', 'โถ ยังหนุ่ม… เอ๊ะ อายุเท่าไรกันแน่', 'อย่าเหยียบ เดินอ้อมไป', 'คนนั้นเมื่อวันก่อนยังบอกว่าหิวอยู่เลย'],
    thief: ['เจอกันอีกแล้วนะครับ หาเงินได้เยอะเลยสิ', 'ก็มันหิวอีกแล้วนี่ครับ', 'มาตอบแทนบุญคุณครับ แล้วก็ขอยืมอีกหน่อย'],
    hellHi: ['คุณครับ… ใช่คุณหรือเปล่า ผมเอง คนที่นั่งอยู่หน้าประตู', 'ฟังเสียงเท้าก็รู้ครับ อยู่ที่นี่ก็ยังมีเสียงหยุด'],
    hellThanks: ['ขอบคุณที่ช่วยผมในชาติก่อน สุดท้ายก็แพ้โรค แต่ตายตอนท้องอิ่มครับ', 'เงินนั้นได้กินข้าว ได้กินยา วันที่เหลือก็ได้ลองนั่งริมหน้าต่าง ขอบคุณครับ', 'ตอนมีชีวิตไม่มีทางตอบแทน ที่นี่แปลกดี คำว่าขอบคุณกลายเป็นเงินได้'],
    hellBig: 'ผมนับไม่ไหวว่าคุณให้มาเท่าไร แต่สำนักทะเบียนวิญญาณเขานับไว้หมด ไม่ตกสักสตางค์',
    hellGive: 'โอบอล {n} เหรียญครับ รับไว้เถอะ คราวนี้ผมเป็นคนให้',
    hellBank: 'อย่าถือติดตัวนะครับ ที่นี่ล้มลงแล้วร่วงหมด มีธนาคารอยู่ คนป่วยเขาก็ให้ต่อแถวได้',
    hellToast: 'ได้รับโอบอล {n}',
    hellNo: ['ตอนนั้นหิวมากครับ ตอนนี้ไม่หิวแล้ว นั่นแหละที่แปลกที่สุด', 'ไม่ได้มาต่อว่าครับ ใคร ๆ ก็เดินผ่าน แต่จำได้แค่หน้าคุณ ทำไมกันนะ', 'คุณบอกให้ไปทำงาน หรือบอกว่าไม่ให้กันแน่ ตอนนี้ปนกันหมดแล้ว ผลมันก็เหมือนกันครับ'],
    hellThief: ['กระเป๋าเงินคุณ ผมใช้คุ้มเลยครับ จริง ๆ นะ อยู่อย่างราชาสามวัน วันที่สี่โดนแทง', 'ไม่มีอะไรจะคืนครับ มาถึงที่นี่ก็โดนล้วงกระเป๋าก่อนเลย ฝีมือดีกว่าผมอีก', 'คุณให้ตั้งครึ่งหนึ่ง ผมเองที่ไม่รู้จักหยุดแค่ครึ่งนั้น'],
    hellBye: ['งั้นผมไปต่อแถวก่อนนะครับ', 'ชาติหน้าเจอกันข้างในประตูนะครับ', 'อย่าเจ็บอย่าไข้นะครับ'],
  },
  en: {
    name: ['Sick man', 'Sick woman', 'Sick child', 'Sick old man'], was: ['The man who was sick', 'The woman who was sick', 'The child who was sick', 'The old man who was sick'],
    ask: 'Please. I\'m in so much pain, and I\'m hungry. Could you help me a little?',
    again: ['It\'s me again. I bought the medicine and took it, but it isn\'t taking to me. Just a little more, please.', 'That day I ate. It lasted two days. Only two days.', 'I knew it was you from the footsteps. Yours have the sound of stopping in them.', 'If I had any shame I wouldn\'t have come. I sold it last week. Please help me.', 'It\'s cold by the door, but it\'s the door you come in by. I\'m asking again.', 'It takes longer now to count where it hurts than where it doesn\'t.'],
    opts: ['Give nothing', 'Lecture them about getting a job', 'Give half the wallet ({a})', 'Give the whole wallet ({b})'],
    no: ['…Right. I\'ve held up a busy person.', 'It\'s all right. Everyone does that. At least you looked me in the eye.', 'I understand. I\'ll only sit here until they close.', '…I\'m sorry. Pretend you didn\'t see me. I\'ll do the same.'],
    sit: ['…', '(Eyes closed. The breathing is shallow.)', 'You already answered. It\'s fine.', '(Asleep, palm still turned up.)'],
    preach: ['You\'ve got arms and legs. Work. I started from the floor too.', 'Free money ruins people. If I give today, you\'ll be sitting here tomorrow.', 'The shop up front has a help-wanted sign. Did you even go and ask?'],
    preachAns: ['…I did go. I said I can\'t stand for long. They said there\'s no sitting job.', 'Yes. Once I can get up, I will. Once I can.', 'Thank you for the advice. It doesn\'t fill me, but I heard it.', '…You\'re right. Why do I only ever hear right things when I\'m hungry?'],
    half: ['Th-this much? Thank you. Truly, thank you. I\'ll pay you back… and soon.', 'Half of it. And where do you keep the other half? No, never mind. Carry it carefully.', 'Thank you. May I hold your hand a moment? It\'s warm. So is your pocket.'],
    ownerName: 'Shop owner', owner: 'Didn\'t you just get pickpocketed?',
    owner2: ['The one who just left was walking fine a minute ago.', 'Yesterday that one sat by the door across the way. Limped on the other leg, too.', 'Police? Call them and it\'s two hours of statements.'],
    empty: 'The wallet is empty. What you gave and what you kept, both gone. ({n})',
    gone: ['You scan the street. Plenty of sick people. Not that one.', 'You run to the corner. The limping footprints go straight halfway along.', 'Nobody saw a thing. They all answer a little too fast.'],
    all: ['This… all of it? What about you? What are you going to eat?', '…I won\'t count it. If I count it I\'ll feel too bad to take it. Thank you.', 'I\'ll live on this. I really will try to live. Tell me your name, at least. …No, better not. When I pray I\'ll just say "that person."'],
    allAgain: ['All of it again. Because of me your wallet must always look new.', 'Keep this up and you\'ll be sitting next to me. I\'ll save you the spot.', '…Why do you go this far? No, don\'t answer. If I heard it I couldn\'t come again.', 'Thank you. Today I\'ll eat meat. I\'ll leave two pieces as your share.'],
    allToast: 'You gave away everything in your wallet. ({n})',
    dead: ['Someone is lying by the door. The man who sat there yesterday. His palm faces up.', 'Someone is lying by the door. The woman from yesterday. One of her shoes has been taken.', 'Something small is lying by the door. The child from yesterday. People step around, thinking it\'s asleep.', 'Someone is lying by the door. The old man from yesterday. He did up every button before he lay down.'],
    deadAfter: ['…Being hungry wasn\'t a lie.', 'That voice asking for help is still in your ear. Please, it says.', 'The body is already cold. A day ago it would have been warm.'],
    deadLook: ['No breath. One bread bag in the pocket. Empty.', 'Too late now. Yesterday it wasn\'t.', 'You reach to close the eyes. They are already closed.'],
    crowd: ['Been there since yesterday, they say.', 'Somebody must have called it in. Somebody.', 'So young… wait, how old is that?', 'Don\'t step on it, go around.', 'That one said they were hungry just the other day.'],
    thief: ['We meet again. Earned plenty, did you?', 'I got hungry again, you see.', 'I came to repay you. And to borrow a little more while I\'m at it.'],
    hellHi: ['Excuse me… it is you, isn\'t it? It\'s me. From beside the door.', 'I knew the footsteps. Even here they have that sound of stopping.'],
    hellThanks: ['Thank you for helping me in my last life. The illness won in the end, but I died with a full stomach.', 'With that money I ate, I took medicine, and on the days I had left I tried sitting by a window. Thank you.', 'Alive, I had no way to repay you. This is a strange place. Here a thank-you turns into money.'],
    hellBig: 'I couldn\'t count how much you gave me. The Registry had counted it all, down to the last coin.',
    hellGive: 'Here are {n} obols. Please take them. This time I\'m the one giving.',
    hellBank: 'Don\'t carry it around. Fall here and it all drops. There\'s a bank. They let even the sick stand in line.',
    hellToast: 'You received {n} obols.',
    hellNo: ['I was very hungry back then. I\'m not anymore. That\'s the strangest part.', 'I didn\'t come to blame you. Everybody walked past, but yours is the only face I remember. I wonder why.', 'Did you tell me to get a job, or that you couldn\'t? It\'s all mixed up now. It ended the same way.'],
    hellThief: ['I made good use of your wallet. Honestly. Lived like a king for three days. Got stabbed on the fourth.', 'I have nothing to give back. First thing here, they picked my pocket. They\'re better at it than I was.', 'You gave me half, at least. I\'m the one who didn\'t know how to stop at half.'],
    hellBye: ['Well, I\'d better go stand in line.', 'Next life, let\'s meet on the inside of the door.', 'Stay well.'],
  },
};
