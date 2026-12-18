/**
 * 233차: 이름의 핏빛 — 이번 생의 악행이 이름에 붉게 밴다. 현실 · 지옥의 기부와 선행(봉사 포함)이 그 두 배를 씻는다
 *   현실: 종교시설 '봉사한다' (하루 한 번 · 스님 · 관리인이 맡기는 일) · 지옥: 속죄의 회당 '회당 일을 거든다' (하루 한 번 · 대사제)
 */
import type { Lang } from './i18n.ts';

export type FaithKind = 'temple' | 'church' | 'mosque' | 'gurdwara';
/** [맡기는 말, 하는 일, 끝맺는 말] */
type Task = [string, string, string];
export interface T233 {
  row: string; rowVal: string; rowTip: string;
  toastWash: string; clean: string;
  /** 단계에 닿았다 (1 노을빛 · 2 눈에 띔 · 3 짙음 · 4 핏빛) */
  tierUp: string[];
  /** 한 단계 옅어졌다 — 새 단계 0 · 1 · 2 · 3 */
  tierDown: string[];
  giftStain: string; atoneStain: string;
  serveBtn: string; serveDone: string; serveTired: string; serveYes: string; serveNo: string; serveNoLine: string[];
  serveHi: Record<FaithKind, string[]>;
  /** 붉은 이름을 알아본 말 — 단계 1~4 */
  serveSees: string[][];
  serveTask: Record<FaithKind, Task[]>;
  hserveBtn: string; hserveDone: string; hserveNoLine: string[];
  hserveHi: string[]; hserveSees: string[][]; hserveTask: Task[];
}

export const X233: Record<Lang, T233> = {
  ko: {
    row: '이름의 핏빛',
    rowVal: '{n} · 쓰러질 때 장비 떨굼 {p}%',
    rowTip: '이번 생에 남을 해친 만큼 이름에 밴 빛입니다. 다른 사람 눈에는 이름이 이만큼 붉게 보이고, 쓰러질 때 장비를 떨굴 확률도 이 빛을 따라 오릅니다.\n기부 · 기도 · 봉사 같은 선행은 그 점수의 두 배만큼 핏빛을 지웁니다. 다만 장부에 적힌 악행(심판)은 지워지지 않습니다.',
    toastWash: '핏빛 −{n}',
    clean: '이름에서 핏빛이 모두 빠졌다. 장부의 줄은 남았어도, 이름은 다시 제 빛이다.',
    tierUp: [
      '이름 끝에 붉은 기가 돌기 시작했다. 아직은 노을빛이다.',
      '이름이 눈에 띄게 붉다. 스쳐 가던 사람이 이름을 한 번 더 읽는다.',
      '이름이 짙게 붉어졌다. 마주치는 눈이 얼굴보다 이름에서 먼저 멈춘다.',
      '이름이 핏빛이다. 이대로 쓰러지면 무엇이든 하나는 떨군다.',
    ],
    tierDown: [
      '이름의 붉은 기가 거의 가셨다. 끝자락에 노을빛만 조금 남았다.',
      '이름이 한결 옅어졌다. 이제 노을빛 정도다.',
      '이름이 한 꺼풀 옅어졌다. 아직 붉지만 눈을 찌르지는 않는다.',
      '핏빛이 조금 빠졌다. 그래도 이름은 여전히 짙게 붉다.',
    ],
    giftStain: '이름의 핏빛 {n} · {u}마다 {w}씩 빠진다',
    atoneStain: '이름의 핏빛 {n} · 1,000닢을 바칠 때마다 {w}씩 빠진다',
    serveBtn: '봉사한다 (하루 한 번)',
    serveDone: '오늘은 이미 봉사했다. 내일 다시 오자.',
    serveTired: '몸이 너무 지쳤다. 먼저 쉬어야 손이 제대로 움직인다.',
    serveYes: '거든다', serveNo: '다음에',
    serveNoLine: ['"괜찮습니다. 문은 늘 열려 있어요."', '"다음에 오세요. 할 일은 기다려 줍니다."', '"오늘 들러 주신 것만으로도 충분합니다."'],
    serveHi: {
      temple: [
        '스님이 합장하며 고개를 숙인다. "마침 일손이 모자라던 참입니다."',
        '스님이 가사 자락을 걷어 올린다. "잘 오셨습니다. 할 일이 있어요."',
        '"절 일은 끝이 없지요. 그래서 좋습니다." 스님이 웃는다.',
      ],
      church: [
        '관리인이 고무장갑을 벗으며 다가온다. "도와주시려고요? 고맙습니다."',
        '"오늘따라 손이 모자라네요. 잠깐 거들어 주실래요?"',
        '관리인이 열쇠 꾸러미를 짤랑인다. "할 일이야 언제나 있죠."',
      ],
      mosque: [
        '신발장 곁에서 관리인이 고개를 든다. "평화가 함께하길. 도와주시겠어요?"',
        '"일손은 언제나 반갑습니다. 이쪽으로 오세요."',
        '관리인이 소매를 걷는다. "작은 일도 그분은 다 보십니다."',
      ],
      gurdwara: [
        '머리에 천을 두른 관리인이 반긴다. "부엌은 늘 사람이 필요합니다."',
        '"여기선 누구나 손님이고, 누구나 일꾼이에요. 들어오세요."',
        '관리인이 머릿수건 하나를 건넨다. "먼저 머리를 덮고, 손부터 씻으시고요."',
      ],
    },
    serveSees: [
      ['그가 잠깐 당신을 바라본다. "…무언가 무거운 걸 들고 오셨군요. 괜찮습니다. 내려놓을 데가 여기 있어요."', '"얼굴이 조금 그을렸네요." 그는 더 묻지 않는다.'],
      ['"이름에 그늘이 졌네요." 그가 목소리를 낮춘다. "땀은 생각보다 많은 걸 씻어 냅니다."', '그의 눈이 당신 이름에서 한 박자 늦게 떨어진다. 그래도 미소는 그대로다.'],
      ['그의 눈이 당신 이름 언저리에서 잠시 멈춘다. 그래도 내민 손은 거두지 않는다.', '"오래 걸어오셨군요. 붉은 길로." 그가 조용히 빗자루를 내민다.'],
      ['그가 숨을 한 번 고른다. "어떤 길을 걸어오셨는지는 묻지 않겠습니다. 오늘 여기 오신 것만 보겠습니다."', '곁에 있던 아이가 그의 옷자락 뒤로 숨는다. 그는 아이의 머리를 쓰다듬고, 당신에게 일을 건넨다.'],
    ],
    serveTask: {
      temple: [
        ['"마당 낙엽 좀 쓸어 주시겠어요? 빗자루는 저기 있습니다."', '대빗자루로 마당을 쓴다. 다 쓸고 돌아보면 처음 쓴 자리에 잎이 또 내려앉아 있다.', '스님이 웃는다. "그래서 날마다 쓰는 겁니다. 오늘 몫은 다 하셨어요."'],
        ['"공양간에 그릇이 쌓였어요. 설거지를 부탁드려도 될까요?"', '찬물에 손을 담그고 놋그릇을 하나씩 닦는다. 그릇마다 누군가의 한 끼가 지나갔다.', '"그릇이 깨끗해야 내일 밥도 맛있지요." 스님이 마른 행주를 건넨다.'],
        ['"법당 촛대에 촛농이 굳었습니다. 긁어내 주시겠어요?"', '대나무 칼로 굳은 촛농을 긁는다. 몇 겹씩 쌓인 기도가 얇은 조각이 되어 떨어진다.', '"불은 꺼져도 마음은 남지요. 이제 새 초를 꽂을 수 있겠습니다."'],
        ['"연못 이끼를 좀 걷어 주세요. 물고기들이 숨을 못 쉽니다."', '뜰채로 초록 이끼를 걷어 낸다. 물이 맑아지자 붉은 잉어 한 마리가 손 그늘 아래로 들어온다.', '"놓아준 목숨들이 사는 연못입니다. 고맙다고 할 거예요. 말은 못 해도."'],
        ['"내일 아침 탁발 그릇을 닦아야 해요. 함께 하시겠어요?"', '검은 발우를 천으로 문지른다. 바닥에 얼굴이 비칠 때까지.', '"빈 그릇이라야 받을 수 있지요." 스님이 발우를 가지런히 엎어 둔다.'],
        ['"불단 꽃이 시들었어요. 새 꽃으로 갈아 주시겠어요?"', '시든 연꽃을 걷고, 봉오리를 하나씩 접어 연다. 꽃잎 끝이 손끝에 차갑다.', '"시든 꽃도 버리지 마세요. 뒤뜰에 묻으면 흙이 됩니다."'],
      ],
      church: [
        ['"무료 급식 줄이 길어요. 배식대에 서 주시겠어요?"', '국자로 수프를 뜬다. 그릇을 받는 손들이 저마다 다르게 떨린다.', '"한 그릇 더 달라는 분께는 그냥 더 드려요." 관리인이 냄비 바닥을 긁는다.'],
        ['"예배당 의자를 좀 닦아 주실래요? 곧 주일이라서요."', '긴 나무 의자를 줄마다 닦는다. 등받이 몇 군데에 누군가 손톱으로 새긴 작은 십자가가 있다.', '"그 자국은 지우지 마세요. 거기서 오래 버틴 사람들이 있었어요."'],
        ['"기부받은 옷이 상자째 쌓였어요. 크기별로 나눠 주시겠어요?"', '아이 외투, 낡은 정장, 한 번도 입지 않은 듯한 원피스. 주머니 하나에서 구겨진 쪽지가 나온다.', '관리인이 쪽지를 받아 펴 보고는, 아무 말 없이 다시 접어 상자에 넣는다.'],
        ['"종탑 계단에 먼지가 쌓였어요. 위에서부터 쓸어 주세요."', '좁은 나선 계단을 쓸며 올라간다. 꼭대기의 작은 창으로 도시가 사진 한 장처럼 펼쳐진다.', '"거기서 보면 다들 작지요. 그래서 종 치는 사람은 겸손해집니다."'],
        ['"성가대 악보가 뒤섞였어요. 번호대로 정리해 주실래요?"', '누렇게 바랜 악보를 번호대로 맞춘다. 어떤 장에는 연필로 숨 쉴 자리가 표시되어 있다.', '"숨 쉴 자리를 아는 게 노래의 반이래요." 관리인이 악보철을 받아 든다.'],
      ],
      mosque: [
        ['"신발장이 엉망이에요. 짝을 맞춰 정리해 주시겠어요?"', '흩어진 신발의 짝을 찾아 나란히 놓는다. 커다란 구두 옆에 작은 샌들이 붙어 있다.', '"나올 때 자기 신발을 바로 찾으면, 사람들은 이유도 모르고 기분이 좋아지지요."'],
        ['"세정하는 곳 물통을 채워 주세요. 기도 시간이 다가와요."', '물통을 날라 줄줄이 채운다. 물 떨어지는 소리가 기도 전의 고요를 먼저 채운다.', '"깨끗한 물은 손보다 마음을 먼저 씻는다고 하지요."'],
        ['"기도 카펫을 털어야 하는데, 한쪽을 잡아 주시겠어요?"', '둘이서 긴 카펫 양 끝을 잡고 턴다. 먼지가 햇빛 속에서 천천히 가라앉는다.', '관리인이 카펫 무늬를 손바닥으로 쓸어 편다. "이제 다들 바르게 설 수 있겠네요."'],
        ['"대추야자를 나눠 담아야 해요. 해 질 녘에 오는 분들 몫이에요."', '작은 접시마다 대추야자 셋, 물 한 잔. 셀 때마다 손끝이 끈적해진다.', '"셋이면 됩니다. 배를 채우려는 게 아니라, 마음을 여는 거니까요."'],
        ['"마당 수돗가 배수구가 막혔어요. 같이 좀 뚫어 주실래요?"', '나뭇잎과 머리카락을 손으로 걷어 낸다. 고여 있던 물이 소리를 내며 빠져나간다.', '"막힌 건 결국 누가 손을 넣어야 풀리지요." 관리인이 웃으며 비누를 건넨다.'],
      ],
      gurdwara: [
        ['"랑가르 부엌에서 로티를 구워야 해요. 반죽은 다 되어 있어요."', '달군 철판에 반죽을 펴 올린다. 부풀어 오르는 로티를 뒤집을 때마다 손등이 달아오른다.', '"누가 먹을지 모르고 굽는 빵이 제일 맛있대요." 관리인이 로티를 바구니에 쌓는다.'],
        ['"바닥에 줄지어 앉은 분들께 달을 날라 주세요."', '양동이를 들고 줄을 따라 걷는다. 정장 입은 사람 옆에 맨발의 노인이 같은 높이로 앉아 있다.', '"여기선 아무도 의자에 앉지 않아요. 그래서 모두 같은 높이지요."'],
        ['"신발 맡는 곳 일을 부탁해도 될까요? 저희가 가장 귀하게 여기는 일이에요."', '맡겨진 신발의 먼지를 털고 닦는다. 남의 신발을 닦는 일은 손보다 고개를 먼저 숙이게 한다.', '관리인이 고개를 끄덕인다. "그래서 귀한 일이에요."'],
        ['"설거지할 쇠접시가 산더미예요. 같이 하실래요?"', '쇠접시를 헹구어 탑처럼 쌓는다. 접시 부딪히는 소리가 부엌의 노래처럼 이어진다.', '"오늘 몇 사람이 먹었는지는 접시가 압니다."'],
        ['"양파 껍질 좀 까 주세요. 눈물 나는 건 덤이에요."', '양파를 까다 눈물이 흐른다. 옆에서 같이 까던 소년도 울고, 둘이 마주 보고 웃는다.', '"여기서 흘리는 눈물은 다 양파 탓으로 해요." 관리인이 앞치마를 건넨다.'],
      ],
    },
    hserveBtn: '회당 일을 거든다 (하루 한 번)',
    hserveDone: '오늘 회당 일은 다 했다. 대사제가 내일 다시 오라며 손을 젓는다.',
    hserveNoLine: ['"그럼 다음에 오게. 재는 기다려 주니."', '"억지로 하는 속죄는 무게가 없네."', '"마음이 서면 오게. 회당은 문을 닫지 않네."'],
    hserveHi: [
      '대사제가 재 묻은 소매를 턴다. "손이 남는가. 그럼 이리 오게."',
      '"속죄를 노전으로만 하는 건 아니네." 대사제가 빗자루를 가리킨다.',
      '대사제가 촛불 너머로 고개를 든다. "오늘도 일이 많네. 거들 텐가?"',
    ],
    hserveSees: [
      ['"이름 끝이 그을렸군. 이곳에선 흔한 일이네."', '대사제가 당신 이름을 힐끗 본다. "아직 옅군. 지금 씻으면 쉽네."'],
      ['"붉은 이름을 달고 여기까지 내려왔군. 위에서 씻었으면 좋았을 것을."', '"그 빛은 회당 촛불 아래서 더 잘 보이네. 숨길 생각은 말게."'],
      ['대사제가 당신 이름을 한참 들여다본다. "…아래층에서나 보던 빛이군."', '"그만큼 붉으면 노전 몇 닢으로는 어림없네. 손을 쓰게."'],
      ['"그 빛이면 쓰러질 때마다 무언가를 떨구겠지. 일부터 하게. 말은 그다음이네."', '대사제가 촛불을 당신 쪽으로 조금 민다. "이 빛 아래서도 붉군. 앉지 말고, 일어서서 하게."'],
    ],
    hserveTask: [
      ['"바닥의 재를 쓸어 주게. 날마다 내려앉네."', '회당 바닥의 재를 쓸어 모은다. 위층에서 떨어진 것인지 누군가의 이름이 탄 것인지, 아무도 모른다.', '"자루에 담아 두게. 버리지는 말고. 재에도 주인이 있을지 모르니."'],
      ['"제단 촛농을 긁어 주게. 지옥의 초는 빨리 녹아."', '검게 굳은 촛농을 긁어낸다. 조각마다 유황 냄새가 배어 있다.', '"이 초 하나가 누군가의 1,000닢이었네. 남은 것까지 정갈하게 해 주게."'],
      ['"헌금함을 함께 세세. 셈이 틀리면 내가 혼나네."', '녹슨 노전을 열 닢씩 쌓는다. 몇 닢에는 이로 깨문 자국이 있다.', '"진짜인지 깨물어 본 게지. 지옥에서도 의심은 버릇이네." 대사제가 장부에 숫자를 적는다.'],
      ['"방금 실려 온 영혼이 있네. 이마를 닦아 주게."', '젖은 천으로 낯선 영혼의 이마를 닦는다. 눈을 뜨지 않은 채, 그가 아주 작게 고맙다고 말한다.', '"쓰러져 온 자에게 처음 닿는 손이 무엇인지가 중요하네. 오늘은 자네 손이었군."'],
      ['"벽의 이름들이 흐려졌네. 덧새겨 주게."', '끌로 벽에 새겨진 이름을 한 획씩 다시 판다. 처음 보는 이름인데 손이 머뭇거리지 않는다.', '"여기 이름이 남아 있는 동안은, 위층 누군가가 그들을 기억하는 걸세."'],
      ['"물통을 채워 오게. 회당 앞 목마른 자들 몫이네."', '뜨거운 물통을 들고 회당 앞 줄을 따라 한 모금씩 따라 준다. 누구도 두 모금을 청하지 않는다.', '"지옥에서 물을 나누는 자는 드무네. 그래서 오래 기억되지."'],
    ],
  },
  th: {
    row: 'คราบเลือดบนชื่อ',
    rowVal: '{n} · โอกาสทำอุปกรณ์หล่นเมื่อล้ม {p}%',
    rowTip: 'สีที่ซึมเข้าไปในชื่อตามที่ทำร้ายผู้อื่นในชาตินี้ คนอื่นจะเห็นชื่อของคุณแดงเท่านี้ และโอกาสทำอุปกรณ์หล่นเมื่อล้มก็สูงขึ้นตามสีนี้\nความดีอย่างการบริจาค · การสวดมนต์ · การอาสาช่วยงาน จะลบคราบเลือดได้สองเท่าของแต้มความดีนั้น แต่ความชั่วที่จดไว้ในบัญชี (การพิพากษา) จะไม่ถูกลบ',
    toastWash: 'คราบเลือด −{n}',
    clean: 'คราบเลือดหลุดออกจากชื่อจนหมด แม้เส้นในบัญชียังอยู่ แต่ชื่อก็กลับมาเป็นสีเดิมแล้ว',
    tierUp: [
      'ปลายชื่อเริ่มมีสีแดงเรื่อ ตอนนี้ยังเป็นแค่สีแสงสนธยา',
      'ชื่อแดงจนสังเกตเห็นได้ คนที่เดินผ่านต้องอ่านชื่อซ้ำอีกรอบ',
      'ชื่อแดงเข้มขึ้นแล้ว สายตาที่สบกันหยุดที่ชื่อก่อนจะถึงใบหน้า',
      'ชื่อเป็นสีเลือดแล้ว ถ้าล้มลงตอนนี้ จะต้องทำอะไรสักอย่างหล่นแน่',
    ],
    tierDown: [
      'สีแดงบนชื่อแทบหายไปหมดแล้ว เหลือแค่สีแสงสนธยาจาง ๆ ที่ปลาย',
      'ชื่อจางลงมาก ตอนนี้เหลือแค่สีแสงสนธยา',
      'ชื่อจางลงไปชั้นหนึ่ง ยังแดงอยู่ แต่ไม่แสบตาแล้ว',
      'คราบเลือดหลุดไปบ้าง แต่ชื่อก็ยังแดงเข้มอยู่ดี',
    ],
    giftStain: 'คราบเลือดบนชื่อ {n} · ทุก {u} ลดลง {w}',
    atoneStain: 'คราบเลือดบนชื่อ {n} · ถวายทุก 1,000 เหรียญ ลดลง {w}',
    serveBtn: 'อาสาช่วยงาน (วันละครั้ง)',
    serveDone: 'วันนี้ช่วยงานไปแล้ว พรุ่งนี้ค่อยมาใหม่',
    serveTired: 'ร่างกายเหนื่อยเกินไป ต้องพักก่อนมือถึงจะขยับได้ดี',
    serveYes: 'ช่วย', serveNo: 'ไว้คราวหน้า',
    serveNoLine: ['"ไม่เป็นไร ประตูเปิดอยู่เสมอ"', '"มาใหม่คราวหน้านะ งานรอได้"', '"แค่แวะมาวันนี้ก็พอแล้ว"'],
    serveHi: {
      temple: [
        'พระพนมมือแล้วก้มศีรษะ "กำลังขาดคนช่วยพอดี"',
        'พระรวบชายจีวรขึ้น "มาได้จังหวะพอดี มีงานให้ช่วย"',
        '"งานวัดไม่มีวันหมด จึงดี" พระยิ้ม',
      ],
      church: [
        'ผู้ดูแลถอดถุงมือยางแล้วเดินเข้ามา "จะมาช่วยเหรอ ขอบคุณนะ"',
        '"วันนี้คนน้อยจัง ช่วยหน่อยได้ไหม"',
        'ผู้ดูแลเขย่าพวงกุญแจกรุ๊งกริ๊ง "งานมีให้ทำเสมอแหละ"',
      ],
      mosque: [
        'ผู้ดูแลเงยหน้าขึ้นจากข้างชั้นวางรองเท้า "ขอความสงบจงมีแด่ท่าน จะช่วยไหม"',
        '"ยินดีต้อนรับคนช่วยงานเสมอ ทางนี้เลย"',
        'ผู้ดูแลพับแขนเสื้อขึ้น "งานเล็ก ๆ พระองค์ก็ทรงเห็นทั้งหมด"',
      ],
      gurdwara: [
        'ผู้ดูแลที่โพกผ้าบนศีรษะทักทาย "ครัวต้องการคนเสมอ"',
        '"ที่นี่ทุกคนเป็นแขก และทุกคนเป็นคนทำงาน เข้ามาเถอะ"',
        'ผู้ดูแลยื่นผ้าโพกให้ผืนหนึ่ง "คลุมศีรษะก่อน แล้วล้างมือนะ"',
      ],
    },
    serveSees: [
      ['เขามองคุณครู่หนึ่ง "…แบกอะไรหนัก ๆ มาสินะ ไม่เป็นไร ที่นี่มีที่ให้วางลง"', '"หน้าดูหมองไปหน่อยนะ" เขาไม่ถามอะไรต่อ'],
      ['"ชื่อมีเงาทอดอยู่" เขาลดเสียงลง "เหงื่อชะล้างอะไรได้มากกว่าที่คิด"', 'สายตาเขาละจากชื่อของคุณช้าไปหนึ่งจังหวะ แต่รอยยิ้มยังเหมือนเดิม'],
      ['สายตาเขาหยุดที่ชื่อของคุณครู่หนึ่ง แต่มือที่ยื่นมาก็ไม่ได้ชักกลับ', '"เดินมาไกลสินะ บนทางสีแดง" เขายื่นไม้กวาดให้เงียบ ๆ'],
      ['เขาสูดหายใจหนึ่งครั้ง "จะไม่ถามว่าเดินทางไหนมา จะดูแค่ว่าวันนี้คุณมาที่นี่"', 'เด็กที่อยู่ข้าง ๆ หลบไปหลังชายเสื้อของเขา เขาลูบหัวเด็ก แล้วยื่นงานให้คุณ'],
    ],
    serveTask: {
      temple: [
        ['"ช่วยกวาดใบไม้ในลานหน่อยได้ไหม ไม้กวาดอยู่ทางนั้น"', 'กวาดลานด้วยไม้กวาดทางมะพร้าว กวาดเสร็จหันกลับไป ใบไม้ก็ร่วงลงที่เดิมอีกแล้ว', 'พระยิ้ม "จึงต้องกวาดทุกวัน วันนี้ทำส่วนของวันนี้ครบแล้ว"'],
        ['"ในโรงครัวมีถ้วยชามกองอยู่ ช่วยล้างให้หน่อยได้ไหม"', 'จุ่มมือลงในน้ำเย็นแล้วล้างชามทองเหลืองทีละใบ ทุกใบเคยผ่านมื้ออาหารของใครสักคน', '"ชามสะอาด ข้าวพรุ่งนี้ก็อร่อย" พระยื่นผ้าแห้งให้'],
        ['"น้ำตาเทียนบนเชิงเทียนในโบสถ์แข็งแล้ว ช่วยขูดออกได้ไหม"', 'ขูดน้ำตาเทียนด้วยมีดไม้ไผ่ คำอธิษฐานที่ทับกันหลายชั้นหลุดออกเป็นแผ่นบาง ๆ', '"ไฟดับไป ใจยังอยู่ ตอนนี้ปักเทียนใหม่ได้แล้ว"'],
        ['"ช่วยตักตะไคร่ในสระหน่อย ปลาหายใจไม่ออก"', 'ตักตะไคร่สีเขียวด้วยกระชอน น้ำใสขึ้น ปลาคาร์ปสีแดงตัวหนึ่งว่ายเข้ามาใต้เงามือ', '"สระนี้เป็นที่อยู่ของชีวิตที่ปล่อยไว้ พวกมันคงอยากขอบคุณ แม้พูดไม่ได้"'],
        ['"พรุ่งนี้เช้าต้องบิณฑบาต ต้องเช็ดบาตร ช่วยกันไหม"', 'ใช้ผ้าถูบาตรสีดำ จนก้นบาตรสะท้อนหน้าตัวเอง', '"บาตรต้องว่างจึงรับได้" พระคว่ำบาตรเรียงไว้อย่างเรียบร้อย'],
        ['"ดอกไม้บนโต๊ะหมู่เหี่ยวแล้ว ช่วยเปลี่ยนดอกใหม่ได้ไหม"', 'เก็บดอกบัวที่เหี่ยวออก แล้วพับกลีบดอกตูมให้บานทีละดอก ปลายกลีบเย็นที่ปลายนิ้ว', '"ดอกที่เหี่ยวก็อย่าทิ้ง เอาไปฝังหลังวัด มันจะกลายเป็นดิน"'],
      ],
      church: [
        ['"แถวรับอาหารฟรียาวมาก ช่วยยืนที่โต๊ะแจกหน่อยได้ไหม"', 'ตักซุปด้วยกระบวย มือที่ยื่นชามมารับสั่นต่างกันไปทุกมือ', '"ใครขอเพิ่มอีกชามก็ให้ไปเลยนะ" ผู้ดูแลขูดก้นหม้อ'],
        ['"ช่วยเช็ดม้านั่งในโบสถ์หน่อยได้ไหม ใกล้วันอาทิตย์แล้ว"', 'เช็ดม้านั่งไม้ยาวทีละแถว พนักพิงบางจุดมีกางเขนเล็ก ๆ ที่ใครสักคนใช้เล็บสลักไว้', '"รอยนั้นอย่าลบนะ เคยมีคนนั่งอดทนอยู่ตรงนั้นนาน"'],
        ['"เสื้อผ้าที่ได้รับบริจาคกองเป็นลัง ช่วยแยกตามขนาดได้ไหม"', 'เสื้อโค้ตเด็ก สูทเก่า ชุดกระโปรงที่ดูเหมือนไม่เคยใส่ ในกระเป๋าใบหนึ่งมีกระดาษยับ ๆ', 'ผู้ดูแลรับกระดาษไปคลี่ดู แล้วพับเก็บใส่ลังโดยไม่พูดอะไร'],
        ['"บันไดหอระฆังมีฝุ่นเกาะ ช่วยกวาดจากข้างบนลงมา"', 'กวาดบันไดวนแคบ ๆ ขึ้นไป จากหน้าต่างเล็กบนยอด เมืองแผ่กว้างเหมือนภาพถ่ายใบหนึ่ง', '"มองจากตรงนั้นทุกคนดูเล็กไปหมด คนตีระฆังจึงถ่อมตัว"'],
        ['"โน้ตเพลงคณะนักร้องปนกันหมด ช่วยเรียงตามเลขได้ไหม"', 'เรียงโน้ตเพลงสีเหลืองซีดตามเลข บางแผ่นมีดินสอขีดบอกตำแหน่งหายใจ', '"รู้ว่าหายใจตรงไหนก็ร้องได้ครึ่งเพลงแล้ว" ผู้ดูแลรับแฟ้มโน้ตไป'],
      ],
      mosque: [
        ['"ชั้นวางรองเท้ารกไปหมด ช่วยจับคู่เรียงให้หน่อยได้ไหม"', 'หาคู่รองเท้าที่กระจัดกระจายมาวางเรียงกัน รองเท้าแตะเล็ก ๆ อยู่ข้างรองเท้าหนังคู่ใหญ่', '"ตอนออกไปถ้าเจอรองเท้าตัวเองทันที คนจะอารมณ์ดีโดยไม่รู้เหตุผล"'],
        ['"ช่วยเติมถังน้ำที่ที่ชำระร่างกายหน่อย ใกล้เวลาละหมาดแล้ว"', 'แบกถังน้ำไปเติมทีละถัง เสียงน้ำหยดเติมความสงบก่อนการละหมาดก่อนใคร', '"น้ำสะอาดชำระใจก่อนชำระมือ เขาว่ากันอย่างนั้น"'],
        ['"ต้องสะบัดพรมละหมาด ช่วยจับอีกข้างได้ไหม"', 'จับปลายพรมยาวคนละข้างแล้วสะบัด ฝุ่นค่อย ๆ ตกลงในแสงแดด', 'ผู้ดูแลใช้ฝ่ามือลูบลายพรมให้เรียบ "ทีนี้ทุกคนก็ยืนได้ตรงแล้ว"'],
        ['"ต้องแบ่งอินทผลัมใส่จาน เป็นส่วนของคนที่มาตอนตะวันตกดิน"', 'จานเล็กแต่ละใบใส่อินทผลัมสามผล น้ำหนึ่งแก้ว นับไปนับมาปลายนิ้วก็เหนียว', '"สามผลก็พอ ไม่ได้มาเพื่อให้อิ่ม แต่เพื่อเปิดใจ"'],
        ['"ท่อระบายน้ำที่ก๊อกน้ำในลานตัน ช่วยกันทะลวงหน่อยได้ไหม"', 'ใช้มือดึงใบไม้กับเส้นผมออก น้ำที่ขังอยู่ไหลออกไปพร้อมเสียงดัง', '"ของที่ตันสุดท้ายก็ต้องมีคนเอามือล้วง" ผู้ดูแลยิ้มแล้วยื่นสบู่ให้'],
      ],
      gurdwara: [
        ['"ในครัวลังการ์ต้องอบโรตี แป้งนวดไว้พร้อมแล้ว"', 'แผ่แป้งบนกระทะเหล็กร้อน ทุกครั้งที่พลิกโรตีที่พองขึ้น หลังมือก็ร้อนผ่าว', '"ขนมปังที่อบโดยไม่รู้ว่าใครจะกินอร่อยที่สุด" ผู้ดูแลเรียงโรตีใส่ตะกร้า'],
        ['"ช่วยยกดาลไปให้คนที่นั่งเรียงแถวบนพื้นหน่อย"', 'หิ้วถังเดินตามแถว ข้างคนใส่สูทมีชายชราเท้าเปล่านั่งอยู่ในระดับเดียวกัน', '"ที่นี่ไม่มีใครนั่งเก้าอี้ ทุกคนจึงอยู่ระดับเดียวกัน"'],
        ['"ช่วยงานที่รับฝากรองเท้าได้ไหม เป็นงานที่เราถือว่ามีค่าที่สุด"', 'ปัดฝุ่นแล้วเช็ดรองเท้าที่ฝากไว้ การเช็ดรองเท้าของคนอื่นทำให้ก้มศีรษะก่อนมือจะขยับ', 'ผู้ดูแลพยักหน้า "จึงเป็นงานที่มีค่า"'],
        ['"จานเหล็กที่ต้องล้างกองเป็นภูเขา ช่วยกันไหม"', 'ล้างจานเหล็กแล้วซ้อนเป็นหอคอย เสียงจานกระทบกันดังต่อเนื่องเหมือนเพลงของครัว', '"วันนี้มีกี่คนมากิน จานรู้ดี"'],
        ['"ช่วยปอกหอมใหญ่หน่อย น้ำตาไหลแถมให้ฟรี"', 'ปอกหอมจนน้ำตาไหล เด็กชายที่ปอกอยู่ข้าง ๆ ก็ร้องไห้ ทั้งสองมองหน้ากันแล้วหัวเราะ', '"น้ำตาที่ไหลที่นี่ ให้โทษหอมใหญ่ทั้งหมด" ผู้ดูแลยื่นผ้ากันเปื้อนให้'],
      ],
    },
    hserveBtn: 'ช่วยงานในโถงไถ่บาป (วันละครั้ง)',
    hserveDone: 'วันนี้ช่วยงานโถงครบแล้ว มหาสมณะโบกมือให้กลับมาใหม่พรุ่งนี้',
    hserveNoLine: ['"งั้นมาใหม่คราวหน้า ขี้เถ้ารอได้"', '"การไถ่บาปที่ฝืนทำไม่มีน้ำหนัก"', '"ใจพร้อมเมื่อไรก็มา โถงไม่เคยปิดประตู"'],
    hserveHi: [
      'มหาสมณะปัดแขนเสื้อที่เปื้อนขี้เถ้า "มือว่างอยู่หรือ งั้นมานี่"',
      '"การไถ่บาปไม่ได้มีแค่เหรียญหรอก" มหาสมณะชี้ไปที่ไม้กวาด',
      'มหาสมณะเงยหน้าขึ้นหลังเปลวเทียน "วันนี้งานเยอะอีกแล้ว จะช่วยไหม"',
    ],
    hserveSees: [
      ['"ปลายชื่อไหม้เกรียมหน่อยนะ ที่นี่เป็นเรื่องธรรมดา"', 'มหาสมณะเหลือบมองชื่อคุณ "ยังจางอยู่ ล้างตอนนี้ยังง่าย"'],
      ['"ห้อยชื่อสีแดงลงมาถึงที่นี่เชียวหรือ ล้างตั้งแต่ข้างบนก็ดีแล้วแท้ ๆ"', '"สีนั้นยิ่งเห็นชัดใต้แสงเทียนของโถง อย่าคิดซ่อนเลย"'],
      ['มหาสมณะจ้องชื่อคุณอยู่นาน "…สีแบบนี้เคยเห็นแต่ชั้นล่าง"', '"แดงขนาดนี้ เหรียญไม่กี่เหรียญไม่พอหรอก ใช้มือเถอะ"'],
      ['"สีขนาดนั้น ล้มทีไรคงทำอะไรหล่นทุกที ทำงานก่อน แล้วค่อยพูด"', 'มหาสมณะเลื่อนเทียนมาทางคุณเล็กน้อย "ใต้แสงนี้ก็ยังแดง อย่านั่ง ยืนทำเถอะ"'],
    ],
    hserveTask: [
      ['"ช่วยกวาดขี้เถ้าบนพื้น มันตกลงมาทุกวัน"', 'กวาดขี้เถ้าบนพื้นโถงมารวมกัน ไม่มีใครรู้ว่าร่วงมาจากชั้นบน หรือเป็นชื่อของใครที่ไหม้ไป', '"ใส่กระสอบเก็บไว้ อย่าทิ้งล่ะ ขี้เถ้าก็อาจมีเจ้าของ"'],
      ['"ช่วยขูดน้ำตาเทียนบนแท่นบูชา เทียนนรกละลายเร็ว"', 'ขูดน้ำตาเทียนที่แข็งเป็นสีดำ ทุกชิ้นมีกลิ่นกำมะถันติดอยู่', '"เทียนเล่มหนึ่งคือ 1,000 เหรียญของใครสักคน ทำส่วนที่เหลือให้เรียบร้อยด้วย"'],
      ['"มานับตู้รับเงินด้วยกัน นับผิดข้าโดนดุ"', 'เรียงเหรียญสนิมทีละสิบ บางเหรียญมีรอยฟันกัด', '"กัดดูว่าของจริงไหมล่ะสิ ในนรกความสงสัยก็เป็นนิสัย" มหาสมณะจดตัวเลขลงบัญชี'],
      ['"มีวิญญาณเพิ่งถูกหามมา ช่วยเช็ดหน้าผากให้ที"', 'ใช้ผ้าเปียกเช็ดหน้าผากวิญญาณแปลกหน้า เขาไม่ลืมตา แต่พูดขอบคุณเบา ๆ', '"มือแรกที่แตะคนที่ล้มมาสำคัญนัก วันนี้เป็นมือของเจ้า"'],
      ['"ชื่อบนผนังเลือนแล้ว ช่วยแกะซ้ำที"', 'ใช้สิ่วแกะชื่อบนผนังซ้ำทีละเส้น เป็นชื่อที่ไม่เคยเห็น แต่มือไม่ลังเล', '"ตราบใดที่ชื่อยังอยู่ตรงนี้ ใครสักคนข้างบนก็ยังจำพวกเขาได้"'],
      ['"ไปตักน้ำมาเติมถัง เป็นส่วนของคนกระหายน้ำหน้าโถง"', 'หิ้วถังน้ำร้อนเดินตามแถวหน้าโถง รินให้คนละอึก ไม่มีใครขอสองอึก', '"ในนรกคนที่แบ่งน้ำมีน้อย จึงถูกจดจำไปนาน"'],
    ],
  },
  en: {
    row: 'Blood on your name',
    rowVal: '{n} · {p}% chance to drop gear when you fall',
    rowTip: 'How much the harm you did in this life has soaked into your name. Others see your name this red, and your chance of dropping gear when you fall rises with it.\nGood deeds — giving, praying, serving — wash away twice their worth. The evil written in the ledger (judgment) is never erased.',
    toastWash: 'Blood −{n}',
    clean: 'The last of the blood has left your name. The line in the ledger stays, but your name is its own colour again.',
    tierUp: [
      'A reddish tinge creeps into the end of your name. For now, it is only the colour of dusk.',
      'Your name is noticeably red. People passing by read it twice.',
      'Your name has turned a deep red. Eyes stop on it before they reach your face.',
      'Your name is the colour of blood. Fall now, and something will slip from your hands.',
    ],
    tierDown: [
      'The red has almost left your name. Only a trace of dusk lingers at the end.',
      'Your name has faded a good deal. It is only dusk-coloured now.',
      'Your name has faded a layer. Still red, but it no longer stings the eye.',
      'Some of the blood has washed out. Your name is still a deep red.',
    ],
    giftStain: 'Blood on your name {n} · −{w} for every {u}',
    atoneStain: 'Blood on your name {n} · −{w} for every 1,000 obols offered',
    serveBtn: 'Volunteer (once a day)',
    serveDone: 'You already served today. Come back tomorrow.',
    serveTired: 'You are too worn out. Rest first, or your hands will not keep up.',
    serveYes: 'Help out', serveNo: 'Another time',
    serveNoLine: ['"That\u2019s all right. The door is always open."', '"Come another day. The work will wait."', '"Stopping by today is enough."'],
    serveHi: {
      temple: [
        'The monk presses his palms together and bows. "We were just short of hands."',
        'The monk gathers up the edge of his robe. "You came at the right time. There is work."',
        '"Temple work never ends. That is the good of it." The monk smiles.',
      ],
      church: [
        'The caretaker peels off rubber gloves and comes over. "Here to help? Thank you."',
        '"We\u2019re short-handed today. Could you pitch in for a bit?"',
        'The caretaker jingles a ring of keys. "There\u2019s always something to do."',
      ],
      mosque: [
        'By the shoe racks, the caretaker looks up. "Peace be with you. Will you help?"',
        '"Helping hands are always welcome. This way."',
        'The caretaker rolls up a sleeve. "He sees the small work too."',
      ],
      gurdwara: [
        'A caretaker with a cloth wrapped over his head welcomes you. "The kitchen always needs people."',
        '"Here everyone is a guest, and everyone is a worker. Come in."',
        'The caretaker hands you a head scarf. "Cover your head first, then wash your hands."',
      ],
    },
    serveSees: [
      ['He looks at you for a moment. "\u2026You\u2019ve brought something heavy. That\u2019s all right. There\u2019s a place to set it down here."', '"Your face looks a little scorched." He asks nothing more.'],
      ['"There\u2019s a shadow over your name." He lowers his voice. "Sweat washes away more than you\u2019d think."', 'His eyes leave your name a beat too late. His smile stays all the same.'],
      ['His gaze pauses at the edge of your name. Still, he does not take back his hand.', '"You\u2019ve walked a long way. On a red road." He quietly holds out a broom.'],
      ['He takes one breath. "I won\u2019t ask what road you came by. I\u2019ll only see that you came here today."', 'A child beside him hides behind his robe. He strokes the child\u2019s hair, then hands you the work.'],
    ],
    serveTask: {
      temple: [
        ['"Would you sweep the leaves in the yard? The broom is over there."', 'You sweep the yard with a long broom. When you look back, leaves have settled again where you began.', 'The monk smiles. "That is why we sweep every day. You have done today\u2019s share."'],
        ['"The bowls are piling up in the kitchen. May I ask you to wash them?"', 'You put your hands in cold water and wash the brass bowls one by one. A meal has passed through each of them.', '"Clean bowls make tomorrow\u2019s rice taste better." The monk hands you a dry cloth.'],
        ['"Wax has hardened on the hall\u2019s candlesticks. Would you scrape it off?"', 'You scrape the wax with a bamboo blade. Prayers stacked layer on layer come away in thin flakes.', '"The flame goes out, but the heart stays. Now we can set new candles."'],
        ['"Please skim the moss from the pond. The fish can\u2019t breathe."', 'You lift green moss out with a net. As the water clears, a red carp glides into the shade of your hand.', '"This pond is home to lives that were set free. They\u2019d thank you, if they could speak."'],
        ['"The alms bowls need cleaning for tomorrow morning. Will you join me?"', 'You rub the black bowls with a cloth until your face shows in the bottom.', '"Only an empty bowl can receive." The monk turns the bowls over in a neat row.'],
        ['"The flowers on the altar have wilted. Would you change them?"', 'You clear the wilted lotuses and fold each bud open, petal by petal. The tips are cool against your fingers.', '"Don\u2019t throw the wilted ones away. Bury them out back. They become soil."'],
      ],
      church: [
        ['"The line for the free meal is long. Could you stand at the serving table?"', 'You ladle out soup. Every hand that takes a bowl trembles in its own way.', '"If anyone asks for seconds, just give them seconds." The caretaker scrapes the bottom of the pot.'],
        ['"Would you wipe down the pews? Sunday is coming."', 'You wipe the long wooden pews row by row. Here and there on the backrests, someone has scratched a tiny cross with a fingernail.', '"Leave those marks. People held on there for a long time."'],
        ['"Donated clothes are piling up by the box. Could you sort them by size?"', 'A child\u2019s coat, a worn suit, a dress that looks never worn. A crumpled note falls out of one pocket.', 'The caretaker takes the note, unfolds it, then folds it again and puts it back in the box without a word.'],
        ['"Dust has gathered on the bell tower stairs. Sweep down from the top."', 'You sweep your way up the narrow spiral. From the little window at the top, the city spreads out like a photograph.', '"From up there everyone looks small. That\u2019s why bell-ringers are humble."'],
        ['"The choir\u2019s sheet music is all mixed up. Could you put it in order?"', 'You sort the yellowed sheets by number. On some pages, someone has pencilled in where to breathe.', '"Knowing where to breathe is half the song." The caretaker takes the folder.'],
      ],
      mosque: [
        ['"The shoe racks are a mess. Could you pair them up?"', 'You find the pairs among the scattered shoes and set them side by side. Little sandals sit next to big leather shoes.', '"When people find their shoes right away on the way out, they feel good and never know why."'],
        ['"Please fill the water for the washing area. Prayer time is near."', 'You carry water and fill the basins one by one. The sound of dripping fills the quiet before prayer.', '"Clean water washes the heart before the hands, they say."'],
        ['"The prayer rugs need shaking out. Could you take one end?"', 'The two of you shake a long rug between you. Dust drifts slowly down through the sunlight.', 'The caretaker smooths the pattern flat with a palm. "Now everyone can stand straight."'],
        ['"We need to portion out the dates. They\u2019re for those who come at sunset."', 'Three dates on each small plate, one glass of water. Your fingertips grow sticky as you count.', '"Three is enough. It isn\u2019t to fill the stomach. It\u2019s to open the heart."'],
        ['"The drain at the yard tap is clogged. Help me clear it?"', 'You pull out leaves and hair by hand. The standing water drains away with a gurgle.', '"In the end, something clogged needs someone to put a hand in." The caretaker smiles and hands you soap.'],
      ],
      gurdwara: [
        ['"We need roti baked in the langar kitchen. The dough is ready."', 'You spread dough on a hot iron plate. Each time you flip a puffing roti, the back of your hand burns.', '"Bread baked without knowing who will eat it tastes best, they say." The caretaker stacks the roti in a basket.'],
        ['"Please carry dal to the people sitting in rows on the floor."', 'You walk the rows with a bucket. Beside a man in a suit, a barefoot old man sits at the same height.', '"No one sits on a chair here. So everyone is at the same height."'],
        ['"Could you help where the shoes are kept? It\u2019s the work we hold most precious."', 'You brush the dust from the shoes left in your care and wipe them clean. Cleaning another person\u2019s shoes bows your head before it moves your hands.', 'The caretaker nods. "That\u2019s why it\u2019s precious."'],
        ['"There\u2019s a mountain of steel plates to wash. Join me?"', 'You rinse steel plates and stack them in towers. Their clatter runs on like the kitchen\u2019s own song.', '"The plates know how many people ate today."'],
        ['"Peel some onions, please. The tears come free."', 'Tears run as you peel. The boy peeling beside you is crying too, and you look at each other and laugh.', '"Every tear shed here, we blame on the onions." The caretaker hands you an apron.'],
      ],
    },
    hserveBtn: 'Help in the hall (once a day)',
    hserveDone: 'You\u2019ve done today\u2019s work in the hall. The high priest waves you off until tomorrow.',
    hserveNoLine: ['"Then come another time. The ash will wait."', '"Atonement done grudgingly weighs nothing."', '"Come when your heart is ready. The hall never closes its doors."'],
    hserveHi: [
      'The high priest brushes ash from his sleeve. "Hands to spare? Then come here."',
      '"Atonement isn\u2019t paid in obols alone." The high priest points to a broom.',
      'The high priest looks up past the candle flame. "Much to do again today. Will you help?"',
    ],
    hserveSees: [
      ['"The end of your name is singed. Common enough down here."', 'The high priest glances at your name. "Still faint. Easy to wash now."'],
      ['"Came all the way down here with a red name. You should have washed it up above."', '"That colour shows better under the hall\u2019s candles. Don\u2019t bother hiding it."'],
      ['The high priest studies your name for a long time. "\u2026A colour I\u2019ve only seen on the lower floors."', '"This red won\u2019t come out with a few obols. Use your hands."'],
      ['"With that colour you\u2019ll drop something every time you fall. Work first. Talk after."', 'The high priest pushes the candle a little toward you. "Still red, even in this light. Don\u2019t sit. Do it standing."'],
    ],
    hserveTask: [
      ['"Sweep up the ash on the floor. It settles every day."', 'You sweep the ash of the hall floor into a pile. No one knows whether it fell from the floors above or is someone\u2019s burnt name.', '"Bag it and keep it. Don\u2019t throw it out. Even ash may have an owner."'],
      ['"Scrape the wax off the altar. Hell\u2019s candles melt fast."', 'You scrape away wax hardened black. Every flake smells of sulphur.', '"Each candle was someone\u2019s 1,000 obols. Leave what remains tidy."'],
      ['"Count the offering box with me. If the sum is wrong, I get the scolding."', 'You stack rusted obols in tens. A few bear tooth marks.', '"Bitten to check they\u2019re real. Even in hell, doubt is a habit." The high priest writes the figure in the ledger.'],
      ['"A soul was just carried in. Wipe his brow."', 'You wipe a stranger\u2019s brow with a damp cloth. Without opening his eyes, he says a very small thank-you.', '"What matters is whose hand first touches the fallen. Today it was yours."'],
      ['"The names on the wall have faded. Carve them again."', 'You recut a name on the wall stroke by stroke with a chisel. You have never seen it before, yet your hand does not hesitate.', '"As long as a name remains here, someone above still remembers them."'],
      ['"Fill the water bucket. It\u2019s for the thirsty at the hall\u2019s door."', 'You carry a hot bucket along the line outside and pour one sip each. No one asks for a second.', '"Few in hell share water. That\u2019s why they\u2019re remembered so long."'],
    ],
  },
};
