/**
 * 241차 '도움말' 페이지 글 (/help) — 소개 페이지 아래 링크 · 게임 안 'Heaven’s Manual 정보'에서 연다.
 * 이야기의 비밀은 적지 않는다. 처음 온 영혼이 설명 없이는 알 수 없는 규칙만.
 * 줄 형식: 빈 문자열 없음 · '- ' 로 시작하면 목록 · '> ' 로 시작하면 금테 상자(공지 그대로 옮긴 글)
 */
import type { PageLang } from './abouttext.ts';

export interface HelpSec { id: string; t: string; b: string[] }
export interface HelpDoc { title: string; lead: string; toc: string; top: string; secs: HelpSec[] }

export const HELP: Record<PageLang, HelpDoc> = {
  ko: {
    title: '도움말',
    lead: '길을 잃지 않을 만큼만 적었습니다. 이야기의 비밀은 적지 않았습니다 — 그것은 직접 걸어가 만나 주세요.',
    toc: '차례',
    top: '맨 위로',
    secs: [
      { id: 'worlds', t: '세 개의 세계', b: [
        '이 세계는 현실, 천국, 지옥으로 이루어져 있습니다. 당신은 현실에서 눈을 뜹니다.',
        '현실의 삶은 한 번뿐이고, 언젠가는 반드시 끝납니다. 삶이 끝나면 그동안 쌓인 카르마가 다음 행선지를 정합니다 — 천국인지 지옥인지, 지옥이라면 몇 층인지.',
        '지옥은 여러 층으로 이어져 있습니다. 깊이 내려갈수록 악마는 사나워지고, 손에 쥐는 것도 많아집니다. 지옥에서는 쓰러져도 끝나지 않습니다.',
        '천국과 지옥에는 다시 태어나는 일을 맡은 이가 있습니다. 다시 태어나면 새 몸으로 현실에 돌아옵니다.',
      ] },
      { id: 'time', t: '윤회력 — 이 세계의 시간', b: [
        '이 세계의 날짜는 윤회력으로 셉니다. 당신의 두 시간이 윤회력 하루이고, 당신의 5분이 윤회력 한 시간입니다.',
        '당신의 하루는 윤회력 12일입니다. 열이틀째 날은 예배일입니다.',
        '하루에 한 번, 열이틀에 한 번처럼 기다림이 붙은 일은 모두 윤회력을 따릅니다. 윤회력의 하루는 어느 도시에서나 같습니다.',
      ] },
      { id: 'body', t: '몸과 영혼', b: [
        '현실에서는 몸으로 삽니다. 힘 · 민첩 · 생명력은 그 몸이 타고난 것입니다. 몸이 단련되어 육격이 오를 때마다 스탯을 하나씩 찍을 수 있고, 육격은 12까지 스무 날쯤 걸리고, 그 뒤로는 더디게 99까지 오릅니다. 새 몸으로 태어나면 육격은 1로 돌아갑니다.',
        '천국과 지옥에서는 영혼으로 싸웁니다. 영격은 아주 천천히 오르고, 오를 때마다 스탯을 두 점씩 찍습니다. 영격은 다시 태어나도 사라지지 않습니다.',
        '- 힘: 손에 쥔 무기의 위력',
        '- 민첩: 활이나 총 같은 원거리 공격, 그리고 몸놀림',
        '- 생명력: 버틸 수 있는 체력',
        '- 신앙: 치명타와 회복, 그리고 기적',
        '신앙은 0에서 시작해 기도 · 경전 · 봉사 · 기부로만 깊어집니다.',
      ] },
      { id: 'fight', t: '싸움의 규칙', b: [
        '방어는 받는 피해를 줄이지 않습니다. 대신 빗맞을 확률을 높입니다. 모든 것이 주사위라서, 아무리 단단한 갑옷도 가끔은 정통으로 뚫립니다.',
        '싸움에서 몇 초만 벗어나도 체력이 천천히 차오릅니다. 질 것 같으면 물러서는 것도 실력입니다.',
        '먼저 손을 댄 쪽은 기록에 남습니다. 맞서는 것과 먼저 덤비는 것은 다르게 셈합니다.',
        '설정에서 「자동 회복 사용」을 켜면, 체력이 정해 둔 선(10~80%) 밑으로 떨어질 때 빠른 칸에 올려 둔 회복품을 1초에 하나씩 씁니다. 목마름 · 굶주림 · 피로 · 부상 · 병으로 체력의 끝이 내려앉았다면 그 끝까지만 채웁니다.',
      ] },
      { id: 'quit', t: '지옥에서 자리를 비울 때', b: [
        '> 지옥에서는 안전지대에서만 종료가 가능하다. 이를 어길 경우 영혼은 최대 윤회력 4일(당신의 시간 8시간)간 위험에 노출된다.',
        '안전지대는 층마다 있는 마을과 쉼터입니다. 그 안에서는 싸움이 일어나지 않습니다.',
        '안전지대 밖에서 창을 닫거나 화면이 꺼지면, 몸은 그 자리에 남아 당신을 노리는 악마에게 맞서 싸웁니다. 멀리서 쏘는 적은 쫓아가서 칩니다. 쫓아갈 때도 위험한 땅은 밟지 않고 돌아서 갑니다.',
        '권속이 곁에 있었다면 함께 싸우고, 자동 회복을 켜 두었다면 빠른 칸의 회복품도 씁니다.',
        '위험한 땅 위에 서 있었다면 먼저 가까운 안전한 칸으로 비켜섭니다. 그래도 쓰러지면, 돌아왔을 때 쓰러진 채로 눈을 뜹니다.',
        '돌아오면 몸이 마지막으로 서 있던 자리에서 다시 시작합니다.',
        '현실과 천국에서는 창을 닫으면 몸이 잠시 남았다가 사라집니다.',
      ] },
      { id: 'karma', t: '카르마 — 선업과 악업', b: [
        '남을 해치거나 빼앗으면 악업이, 돕고 기도하고 베풀면 선업이 쌓입니다. 선업은 먼저 이번 생의 악업을 지우고, 지울 것이 남지 않았을 때 비로소 선업으로 쌓입니다.',
        '이번 생의 악업은 이름 위에 붉은빛으로 드러납니다. 빛이 짙어지면 도시마다 그것을 막아서는 이들이 다가옵니다.',
        '태어나서 다시 태어나기까지 — 천국과 지옥에서 보낸 날까지가 한 여정입니다. 카르마는 그 여정에만 남고, 다시 태어나면 0에서 시작합니다.',
      ] },
      { id: 'money', t: '돈 — 나라와 세계 사이', b: [
        '현실의 돈은 그 나라의 실제 화폐입니다. 다른 나라로 건너가면 지갑의 돈은 저절로 그 나라 돈으로 바뀌지만, 은행에 맡긴 돈은 맡긴 나라의 은행에서만 찾을 수 있습니다.',
        '세금과 은행의 규칙은 나라마다 다릅니다. 공평하지 않아도 그대로 두었습니다.',
        '지옥의 돈은 노전입니다. 현실의 돈을 노전으로 바꿀 때는 1달러에 1닢, 노전을 다음 생의 돈으로 되바꿀 때는 2만 닢에 1달러입니다.',
        '세계 사이로 돈이 오갈 때마다 타계자산세가 붙습니다. 10%에서 시작해 많이 옮길수록 무거워지되 60%를 넘지 않고, 지난 한 달 동안 옮긴 몫까지 함께 셉니다.',
        '세계의 경계를 넘어간 물건은 넘어간 세계의 것이 됩니다. 어떤 물건은 그곳에서 쓸모를 잃고, 어떤 물건은 뜻밖의 값을 합니다.',
      ] },
      { id: 'life', t: '살아가기', b: [
        '현실의 가게와 회사에서 일하면 일한 만큼 그 나라의 임금을 받습니다. 약속한 날에 나오지 않으면 해고될 수 있습니다. 사정해 보면 다시 받아 주는 사장도 있습니다.',
        '현실과 지옥의 몸은 목마르고, 배고프고, 지칩니다. 내버려 두면 체력의 끝이 내려앉습니다. 먹고, 마시고, 자야 합니다.',
        '감기 · 더위먹음 · 과로 같은 병은 힘 · 민첩 · 생명력을 깎습니다. 약국과 병원, 그리고 쉼이 약입니다.',
        '짐에는 무게가 있습니다. 감당할 무게를 넘으면 걸음이 느려지고 회복이 더뎌지며, 훨씬 넘기면 기어가게 됩니다.',
      ] },
      { id: 'together', t: '함께하기', b: [
        '지옥에서는 권속과 계약할 수 있습니다. 권속은 곁에서 함께 싸우고, 쓰러지면 한동안 일어나지 못합니다.',
        '다른 영혼과 파티를 맺으면, 괴물이 떨어트린 물건은 곁에 있는 파티원끼리 주사위로 나눕니다.',
        '지옥에서 쓰러지면 지니던 물건을 떨굴 수 있습니다. 다른 영혼이 주워 갈 수도 있고, 아무도 줍지 않은 물건은 값을 치르고 되찾을 수 있습니다.',
      ] },
      { id: 'letter', t: '편지와 문의', b: [
        '불편한 점이 있거나 세계의 버그를 발견하면, 게임 안의 종교 시설에서 편지를 보내 주세요. 더 나은 방향에 대한 생각도 언제든 반갑습니다.',
        '메일로도 받습니다 — abyss@heavensmanual.com',
      ] },
    ],
  },
  th: {
    title: 'คู่มือ',
    lead: 'เราเขียนไว้เพียงพอให้ท่านไม่หลงทาง ความลับของเรื่องราวไม่ได้เขียนไว้ที่นี่ — โปรดเดินไปพบมันด้วยตัวเอง',
    toc: 'สารบัญ',
    top: 'กลับขึ้นด้านบน',
    secs: [
      { id: 'worlds', t: 'สามโลก', b: [
        'โลกนี้ประกอบด้วยโลกจริง สวรรค์ และนรก ท่านจะลืมตาขึ้นในโลกจริง',
        'ชีวิตในโลกจริงมีเพียงครั้งเดียว และวันหนึ่งจะต้องจบลงอย่างแน่นอน เมื่อชีวิตจบลง กรรมที่สะสมไว้จะเป็นตัวกำหนดว่าท่านจะไปที่ใดต่อ — สวรรค์หรือนรก และหากเป็นนรก จะเป็นชั้นที่เท่าไร',
        'นรกต่อลึกลงไปหลายชั้น ยิ่งลงลึก ปีศาจยิ่งดุร้าย และสิ่งที่ได้มาก็ยิ่งมาก ในนรก การล้มลงไม่ใช่จุดจบ',
        'ทั้งสวรรค์และนรกมีผู้ดูแลการเกิดใหม่ เมื่อเกิดใหม่ ท่านจะกลับสู่โลกจริงในร่างใหม่',
      ] },
      { id: 'time', t: 'ปฏิทินเวียนเกิด — เวลาของโลกนี้', b: [
        'วันในโลกนี้นับตามปฏิทินเวียนเกิด สองชั่วโมงของท่านเท่ากับหนึ่งวันตามปฏิทินนี้ และห้านาทีของท่านเท่ากับหนึ่งชั่วโมงในเกม',
        'หนึ่งวันของท่านเท่ากับ 12 วันในปฏิทินเวียนเกิด วันที่สิบสองคือวันประกอบพิธี',
        'สิ่งที่ต้องรอ เช่น วันละครั้ง หรือทุกสิบสองวัน ล้วนนับตามปฏิทินเวียนเกิด และหนึ่งวันของปฏิทินนี้เท่ากันในทุกเมือง',
      ] },
      { id: 'body', t: 'ร่างกายและวิญญาณ', b: [
        'ในโลกจริง ท่านใช้ชีวิตด้วยร่างกาย พลัง ความคล่องแคล่ว และความอึด คือสิ่งที่ร่างนั้นติดตัวมาแต่กำเนิด ทุกครั้งที่ร่างกายแกร่งขึ้นจนระดับร่างกายเพิ่ม ท่านจะเพิ่มค่าสถานะได้หนึ่งแต้ม ระดับร่างกายถึง 12 ได้ในราวยี่สิบวัน หลังจากนั้นจะขึ้นช้าลงไปจนถึง 99 และกลับไปเป็น 1 เมื่อเกิดใหม่ในร่างใหม่',
        'ในสวรรค์และนรก ท่านต่อสู้ด้วยวิญญาณ ระดับวิญญาณขึ้นช้ามาก ทุกครั้งที่ระดับเพิ่มขึ้น ท่านจะแบ่งแต้มเพิ่มค่าสถานะได้สองแต้ม และระดับวิญญาณไม่หายไปแม้เกิดใหม่',
        '- พลัง: ความแรงของอาวุธในมือ',
        '- ความคล่องแคล่ว: การโจมตีระยะไกลด้วยธนูหรือปืน และความคล่องตัวในการเคลื่อนไหว',
        '- ความอึด: พลังชีวิตที่ร่างจะทนได้',
        '- ศรัทธา: การโจมตีคริติคอล การฟื้นฟู และปาฏิหาริย์',
        'ศรัทธาเริ่มจาก 0 และลึกซึ้งขึ้นได้ด้วยการสวดภาวนา การอ่านคัมภีร์ การรับใช้ และการบริจาคเท่านั้น',
      ] },
      { id: 'fight', t: 'กฎของการต่อสู้', b: [
        'การป้องกันไม่ได้ลดความเสียหาย แต่เพิ่มโอกาสที่การโจมตีจะพลาด ทุกอย่างคือการทอยลูกเต๋า เกราะที่แข็งแกร่งเพียงใดก็ยังถูกเจาะเข้าเต็ม ๆ ได้บ้าง',
        'เพียงออกห่างจากการต่อสู้ไม่กี่วินาที พลังชีวิตก็จะค่อย ๆ ฟื้นคืน ถ้ารู้ว่าจะแพ้ การถอยก็เป็นฝีมืออย่างหนึ่ง',
        'ฝ่ายที่ลงมือก่อนจะถูกบันทึกไว้ การสู้กลับกับการเข้าทำร้ายก่อนถูกนับต่างกัน',
        'หากเปิด «ใช้ยาฟื้นฟูอัตโนมัติ» ในการตั้งค่า เมื่อพลังชีวิตลดต่ำกว่าเส้นที่ตั้งไว้ (10–80%) จะใช้ของฟื้นฟูในช่องด่วนวินาทีละหนึ่งชิ้น หากเพดานพลังชีวิตลดลงเพราะความกระหาย ความหิว ความเหนื่อย บาดแผล หรือโรค จะเติมให้ถึงแค่เพดานนั้น',
      ] },
      { id: 'quit', t: 'เมื่อไม่อยู่หน้าจอขณะอยู่ในนรก', b: [
        '> ในนรก ออกจากเกมได้เฉพาะในเขตปลอดภัยเท่านั้น หากฝ่าฝืน วิญญาณจะตกอยู่ในอันตรายนานสูงสุด 4 วันปฏิทินเวียนเกิด (8 ชั่วโมงในเวลาของคุณ)',
        'เขตปลอดภัยคือหมู่บ้านและที่พักที่มีอยู่ในทุกชั้น ภายในนั้นจะไม่มีการต่อสู้',
        'หากปิดหน้าต่างหรือจอดับนอกเขตปลอดภัย ร่างของท่านจะยังอยู่ที่เดิมและสู้กลับปีศาจที่หมายเอาชีวิต ศัตรูที่ยิงมาจากระยะไกลจะถูกตามไปฟันถึงตัว และระหว่างไล่ตามก็จะอ้อมพื้นที่อันตรายไม่เหยียบลงไป',
        'หากบริวารอยู่ข้างกาย มันจะสู้ไปด้วย และหากเปิดยาฟื้นฟูอัตโนมัติไว้ ร่างก็จะใช้ไอเทมฟื้นฟูในช่องด่วนด้วย',
        'หากยืนอยู่บนพื้นที่อันตราย ร่างจะหลบไปยังช่องที่ปลอดภัยใกล้ที่สุดก่อน หากยังล้มลง เมื่อกลับมาท่านจะลืมตาในสภาพที่ล้มอยู่',
        'เมื่อกลับมา ท่านจะเริ่มต่อจากจุดสุดท้ายที่ร่างยืนอยู่',
        'ในโลกจริงและสวรรค์ เมื่อปิดหน้าต่าง ร่างจะอยู่ต่ออีกครู่หนึ่งแล้วหายไป',
      ] },
      { id: 'karma', t: 'กรรม — ความดีและความชั่ว', b: [
        'การทำร้ายหรือแย่งชิงของผู้อื่นเพิ่มความชั่ว ส่วนการช่วยเหลือ สวดภาวนา และให้ทานเพิ่มความดี ความดีจะหักล้างความชั่วในชาตินี้ก่อน เมื่อความชั่วหมดแล้วจึงเริ่มสะสมความดี',
        'ความชั่วในชาตินี้ปรากฏเป็นแสงสีแดงเหนือชื่อของคุณ ยิ่งแสงเข้มขึ้น ผู้พิทักษ์ในแต่ละเมืองก็จะเริ่มตามล่าคุณ',
        'ตั้งแต่เกิดจนเกิดใหม่ — รวมถึงวันที่อยู่ในสวรรค์และนรก — คือหนึ่งการเดินทาง กรรมคงอยู่เฉพาะในการเดินทางนั้น และเริ่มจาก 0 เมื่อเกิดใหม่',
      ] },
      { id: 'money', t: 'เงิน — ระหว่างประเทศและระหว่างโลก', b: [
        'เงินในโลกจริงคือเงินตราจริงของประเทศนั้น เมื่อข้ามไปประเทศอื่น เงินในกระเป๋าจะแลกเป็นเงินของประเทศนั้นเอง แต่เงินที่ฝากธนาคาร ถอนได้เฉพาะที่ธนาคารในประเทศที่ฝากไว้',
        'ภาษีและกฎของธนาคารต่างกันไปในแต่ละประเทศ แม้ไม่ยุติธรรม เราก็ปล่อยไว้อย่างนั้น',
        'เงินของนรกคือโอบอล แลกเงินโลกจริงเป็นโอบอลได้ 1 ดอลลาร์ต่อ 1 โอบอล และแลกโอบอลกลับเป็นเงินของชาติหน้าได้ 20,000 โอบอลต่อ 1 ดอลลาร์',
        'ทุกครั้งที่เงินข้ามโลก จะถูกหักภาษีทรัพย์ข้ามภพ เริ่มที่ 10% ยิ่งย้ายมากยิ่งหนัก แต่ไม่เกิน 60% และนับรวมยอดที่ย้ายไปในเดือนที่ผ่านมาด้วย',
        'ของที่ข้ามพรมแดนของโลกไปแล้วจะกลายเป็นของโลกนั้น บางชิ้นหมดประโยชน์ที่นั่น บางชิ้นกลับมีค่าเกินคาด',
      ] },
      { id: 'life', t: 'การใช้ชีวิต', b: [
        'ทำงานในร้านหรือบริษัทในโลกจริง จะได้ค่าจ้างของประเทศนั้นตามที่ทำ หากไม่มาตามวันที่นัดไว้ อาจถูกไล่ออก แต่ลองขอร้องดู เจ้าของบางคนก็ยอมรับกลับ',
        'ร่างในโลกจริงและในนรกรู้จักกระหาย หิว และเหนื่อย หากปล่อยไว้ เพดานพลังชีวิตจะลดลง ต้องกิน ต้องดื่ม และต้องนอน',
        'โรคอย่างหวัด โรคลมแดด และการทำงานหนักเกินไป จะลดพลัง ความคล่องแคล่ว และความอึด ร้านขายยา โรงพยาบาล และการพักผ่อนคือยา',
        'สัมภาระมีน้ำหนัก หากเกินกว่าที่รับไหว ฝีเท้าจะช้าลงและการฟื้นฟูจะช้าลง หากเกินไปมาก จะต้องคลานไป',
      ] },
      { id: 'together', t: 'ร่วมทาง', b: [
        'ในนรกท่านทำสัญญากับบริวารได้ บริวารจะสู้อยู่ข้างกาย และเมื่อล้มลงจะลุกไม่ได้ไปสักพัก',
        'เมื่อตั้งปาร์ตี้กับวิญญาณอื่น ของที่ปีศาจทำหล่นจะแบ่งกันด้วยลูกเต๋าในหมู่สมาชิกที่อยู่ใกล้กัน',
        'หากล้มลงในนรก อาจทำของที่ติดตัวหล่น วิญญาณอื่นอาจเก็บไป ส่วนของที่ไม่มีใครเก็บ สามารถจ่ายค่าตอบแทนแล้วรับคืนได้',
      ] },
      { id: 'letter', t: 'จดหมายและการติดต่อ', b: [
        'หากพบความไม่สะดวกหรือข้อบกพร่องของโลก โปรดส่งจดหมายจากศาสนสถานในเกม เรายินดีรับข้อเสนอแนะเพื่อปรับปรุงเกมเสมอ',
        'ส่งอีเมลได้เช่นกัน — abyss@heavensmanual.com',
      ] },
    ],
  },
  en: {
    title: 'Help',
    lead: 'We wrote just enough to keep you from getting lost. The secrets of the story are not here — walk on and meet them yourself.',
    toc: 'Contents',
    top: 'Back to top',
    secs: [
      { id: 'worlds', t: 'Three worlds', b: [
        'This world is made of the living world, heaven and hell. You open your eyes in the living world.',
        'Life in the living world happens once, and it always ends. When it does, the karma you gathered decides where you go next — heaven or hell, and if hell, which floor.',
        'Hell runs down through many floors. The deeper you go, the fiercer the demons and the richer the spoils. In hell, falling is not the end.',
        'Both heaven and hell have someone in charge of rebirth. When you are reborn, you return to the living world in a new body.',
      ] },
      { id: 'time', t: 'The Samsara calendar — time in this world', b: [
        'Days here are counted on the Samsara calendar. Two of your hours make one Samsara day, and five of your minutes make one Samsara hour.',
        'One of your days is 12 Samsara days. The twelfth day is the day of worship.',
        'Anything with a wait — once a day, once every twelve days — follows the Samsara calendar. A Samsara day is the same in every city.',
      ] },
      { id: 'body', t: 'Body and soul', b: [
        'In the living world you live in a body. Strength, agility and vitality are what that body was born with. Each time it hardens and its body level rises, you place one stat point. Body level reaches 12 in about twenty days, then climbs more slowly up to 99, and returns to 1 when you are born into a new body.',
        'In heaven and hell you fight as a soul. Your soul rank rises very slowly. Each time it rises, you can assign two stat points. Your soul rank stays with you through every rebirth.',
        '- Strength: the force of the weapon in your hand',
        '- Agility: attacks with ranged weapons such as bows and guns, and how nimbly you move',
        '- Vitality: how much HP you can hold',
        '- Faith: critical hits, healing, and miracles',
        'Faith starts at 0 and deepens only through prayer, scripture, service and giving.',
      ] },
      { id: 'fight', t: 'Rules of a fight', b: [
        'Defense does not reduce the damage you take. It raises the chance that a blow misses. Everything is a roll of the dice, so even the hardest armor is sometimes pierced clean through.',
        'Step out of a fight for a few seconds and your HP slowly comes back. If you are losing, backing off is a skill too.',
        'The game records who strikes first. Fighting back and starting a fight count differently.',
        'Turn on “Auto heal” in settings to use one healing item from your quick slot every second when your HP falls below your chosen threshold (10–80%). If thirst, hunger, fatigue, injury or illness has lowered your max HP, you can only heal up to that limit.',
      ] },
      { id: 'quit', t: 'Going AFK in Hell', b: [
        '> In hell you may only quit inside a safe zone. Break this rule and your soul stays exposed to danger for up to 4 Samsara days (8 hours of your time).',
        'Safe zones are the villages and shelters found on every floor. No fighting happens inside them.',
        'If you close the window or the screen goes dark outside a safe zone, your body stays where it stood and fights back against the demons that come for you. Enemies shooting from afar are chased down and struck, and the chase goes around dangerous ground rather than across it.',
        'If your familiar was at your side, it fights with you. If auto heal is on, your body also uses the healing items in your quick slot.',
        'If you were standing on dangerous ground, your body first steps aside to the nearest safe tile. If it still falls, you’ll still be down when you return.',
        'When you return, you pick up from the last spot your body stood.',
        'In the living world and in heaven, your body lingers for a moment after you close the window, then disappears.',
      ] },
      { id: 'karma', t: 'Karma — good karma and Evil', b: [
        'Hurting or robbing others adds to your Evil. Helping others, praying and giving earn you good karma. Your good karma first cancels out the Evil from this life. Only what’s left counts toward your good karma.',
        'The Evil you’ve accumulated in this life shows as a red glow above your name. As the glow deepens, the defenders of each city will come after you.',
        'From birth to rebirth — including the days spent in heaven and hell — is one journey. Karma stays within that journey and starts again from 0 when you are reborn.',
      ] },
      { id: 'money', t: 'Money — between countries and worlds', b: [
        'Money in the living world is that country’s real currency. Cross into another country and the money in your wallet changes on its own, but money in a bank can only be withdrawn from a bank in the country where you deposited it.',
        'Taxes and bank rules differ from country to country. They are not fair, and we left them that way.',
        'Hell’s money is the obol. Living-world money changes into obols at one obol per dollar; obols change back into your next life’s money at 20,000 obols per dollar.',
        'Every time money crosses between worlds, the afterlife estate tax applies. It starts at 10% and grows heavier the more you move, never above 60%, and it counts everything you moved in the past month.',
        'Anything that crosses a world’s border belongs to the world it crossed into. Some things lose their use there; others turn out to be worth far more than you expected.',
      ] },
      { id: 'life', t: 'Getting by', b: [
        'Work at a shop or company in the living world and you earn that country’s wages for the time you put in. Miss the days you promised and you may be fired. Plead your case — some bosses take you back.',
        'In the living world and in hell, you get thirsty, hungry and tired. Neglect those needs and your max HP drops. Make sure you eat, drink and sleep.',
        'Illnesses such as a cold, heatstroke or overwork cut your strength, agility and vitality. Pharmacies, hospitals and rest are the cure.',
        'Everything you carry has weight. Exceed your limit and you move and recover more slowly. Carry far too much and you’ll have to crawl.',
      ] },
      { id: 'together', t: 'Together', b: [
        'In hell you can make a pact with a familiar. It fights at your side, and once it falls it cannot rise for a while.',
        'Form a party with other souls, and what monsters drop is split by dice among the party members nearby.',
        'Fall in hell and you may drop what you carry. Another soul might pick it up; whatever nobody takes can be bought back for a price.',
      ] },
      { id: 'letter', t: 'Letters and contact', b: [
        'If something bothers you or you find a bug in the world, send a letter from a place of worship inside the game. Suggestions for improving the game are always welcome.',
        'We also take mail — abyss@heavensmanual.com',
      ] },
    ],
  },
};
