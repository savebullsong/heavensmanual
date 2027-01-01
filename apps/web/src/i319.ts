// 319차 글 ② — 휴대전화(홈 · 앱 · 카메라) · 건물관리(CENTRAUM) · 단축키 이름
import type { Lang } from './i18n.ts';

export interface T319 {
  phone: {
    btn: string; home: string; close: string; back: string;
    app: { memo: string; people: string; cam: string; bld: string; guild: string; bond: string };
    guildOff: [string, string]; guildLogin: string; bondReal: [string, string]; bondNone: [string, string];
    keyPhone: string; keyVid: string;
  };
  cam: {
    photo: string; video: string; gif: string; shoot: string; stop: string; note: string; recent: string; none: string; save: string;
    rec: string; saved: string; videoSaved: string; noVideo: string; keys: string; fail: string;
  };
  bld: {
    title: string; tabs: [string, string, string, string, string];
    layout: { name: string; desc: string }[];
    furnish: string; reno: string; renoTitle: string; renoLine: string; now: string; free: string; cost: string; day: string;
    ask: string; askFree: string; go: string; poor: string; ing: string; ingShort: string; started: string; done: string; moved: string; oneAt: string;
    hutLock: string; hutBy: string;
    mine: string; forSale: string; price: string; paid: string; where: string; guide: string; guideOn: string; buyNote: string; cityHomes: string; myHomes: string; sellNote: string;
    unitKind: { full: string; studio: string };
    vacTitle: string; vacCount: string; myShop: string;
    on: string; wait: string; waitNone: string; onNone: string; empty: string; tag: { hut: string; home: string; shop: string }; tap: string;
    officeOpt: string; officeLine: string; mapHome: string; mapMine: string;
  };
}
export const X319: Record<Lang, T319> = {
  ko: {
    phone: {
      btn: '휴대전화', home: '홈', close: '닫기', back: '뒤로',
      app: { memo: '할 일', people: '기억나는 사람', cam: '카메라', bld: '건물관리', guild: '해방결사', bond: '결속' },
      guildOff: ['지옥에서만 열립니다', '해방결사는 지옥에서 모인 영혼들의 이름입니다. 지옥에 내려가면 이 화면에서 대화하고 사람을 모을 수 있습니다.'],
      guildLogin: '가입하고 로그인하면 해방결사에 들 수 있습니다.',
      bondReal: ['현실에는 닿지 않습니다', '결속은 영혼끼리 맺는 약속입니다. 천국이나 지옥에 있을 때 이 화면에서 이야기를 나눌 수 있습니다.'],
      bondNone: ['아직 결속한 사람이 없습니다', '천국이나 지옥에서 다른 사람을 누르고 결속을 청해 보세요. 모두 네 자리입니다.'],
      keyPhone: '휴대전화', keyVid: '동영상 녹화 (다시 누르면 그만)',
    },
    cam: {
      photo: '사진', video: '동영상', gif: 'GIF', shoot: '찍기', stop: '그만', note: '상태창과 단추는 찍히지 않습니다.', recent: '방금 찍은 것', none: '아직 찍은 것이 없습니다.', save: '다시 내려받기',
      rec: '녹화 {s}초', saved: '사진을 저장했습니다.', videoSaved: '동영상을 저장했습니다.', noVideo: '이 브라우저는 동영상을 저장하지 못합니다. GIF로 찍어 주세요.', keys: '{a} 사진 · {b} 동영상 · {c} GIF', fail: '찍지 못했습니다. 다시 눌러 주세요.',
    },
    bld: {
      title: '건물관리', tabs: ['천국', '현실', '상가', '대리판매', '인테리어'],
      layout: [
        { name: '기본형', desc: '욕실이 가운데 있고 침실과 테라스가 나뉩니다.' },
        { name: '거실형', desc: '욕실을 안쪽 구석으로 밀어 거실이 길게 트입니다.' },
        { name: '확장형', desc: '테라스를 헐어 방으로 씁니다. 가구 놓을 자리가 가장 넓습니다.' },
        { name: '테라스형', desc: '바깥 자리가 두 칸 더 넓습니다.' },
      ],
      furnish: '가구 배치', reno: '구조 변경 요청', renoTitle: '구조 변경', renoLine: '바꿀 구조를 고르세요. 새 벽에 걸리는 가구는 설치 대기로 옮겨 둡니다.', now: '지금 구조', free: '공사비 없음', cost: '공사비 {p}', day: '윤회력 하루',
      ask: '{home}을(를) {name}으로 바꿀까요? {city} 통장에서 공사비가 나갑니다 ({p}). 시작한 뒤에는 되돌릴 수 없습니다.', askFree: '{home}을(를) {name}으로 바꿀까요? 천국의 공사는 돈을 받지 않습니다.', go: '요청하기', poor: '{city} 통장 잔액이 모자랍니다. 더 필요한 돈: {n}',
      ing: '{name} 공사 중 · {t} 남음', ingShort: '공사 중', started: '공사를 맡겼습니다. 끝나면 CENTRAUM이 문자로 알려 드립니다.',
      done: '{home} 공사가 끝났습니다. {name}으로 바뀌었어요. 먼지는 다 털어 냈고, 자재 냄새는 사흘이면 빠집니다.', moved: ' 새 벽에 걸린 가구 {n}점은 설치 대기로 옮겨 두었습니다.', oneAt: '이 집은 이미 공사 중입니다.',
      hutLock: '아직 들어가 보지 않은 집입니다. 구름 위 오두막의 문을 한 번 열면 여기서 꾸밀 수 있습니다.', hutBy: '천국의 집도 CENTRAUM이 관리합니다.',
      mine: '내 집', forSale: '분양 중', price: '올해 시세 {p}', paid: '산 값보다 {d}', where: '위치', guide: '길 안내', guideOn: '{name} 1층 CENTRAUM 분양사무실로 안내합니다.',
      buyNote: '계약은 그 건물 1층의 CENTRAUM 분양사무실에서 합니다. 대금은 은행 계좌에서 한 번에 이체됩니다.', cityHomes: '도시별 시세', myHomes: '내 집', sellNote: '집을 팔 때는 어느 도시 은행에서나 할 수 있습니다. 시세는 윤회력으로 해가 바뀔 때마다 달라집니다.',
      unitKind: { full: '가구를 놓는 집', studio: '가구가 딸린 방' },
      vacTitle: '도시별 상가 매물', vacCount: '빈 매물 {n} · 입찰 가능 {m}', myShop: '내 상가',
      on: '설치됨', wait: '설치 대기 중', waitNone: '설치를 기다리는 가구가 없습니다.', onNone: '설치한 가구가 없습니다.', empty: '산 가구가 없습니다. 가구점에서 살 수 있습니다.', tag: { hut: '천국', home: '집', shop: '상가' }, tap: '가구를 누르면 배치도가 열립니다.',
      officeOpt: '분양 중인 집 보기', officeLine: '저희가 짓고 파는 집을 휴대전화로 보내 드렸어요. 위치까지 다 보이실 거예요.', mapHome: '분양 중인 집', mapMine: '내 집',
    },
  },
  th: {
    phone: {
      btn: 'มือถือ', home: 'หน้าหลัก', close: 'ปิด', back: 'กลับ',
      app: { memo: 'สิ่งที่ต้องทำ', people: 'คนที่จำได้', cam: 'กล้อง', bld: 'อาคาร', guild: 'สมาคมปลดแอก', bond: 'พันธะ' },
      guildOff: ['เปิดได้ในนรกเท่านั้น', 'สมาคมปลดแอกคือชื่อของวิญญาณที่รวมตัวกันในนรก ลงไปนรกเมื่อไร จะคุยและชวนคนได้จากหน้านี้'],
      guildLogin: 'สมัครและเข้าสู่ระบบแล้วจะเข้าสมาคมปลดแอกได้',
      bondReal: ['ส่งไปไม่ถึงโลกจริง', 'พันธะเป็นสัญญาระหว่างวิญญาณ อยู่สวรรค์หรือนรกเมื่อไร ก็คุยกันได้จากหน้านี้'],
      bondNone: ['ยังไม่มีใครผูกพันธะกับคุณ', 'ในสวรรค์หรือนรก ลองแตะคนอื่นแล้วขอผูกพันธะดู มีทั้งหมดสี่ที่'],
      keyPhone: 'โทรศัพท์', keyVid: 'อัดวิดีโอ (กดอีกครั้งเพื่อหยุด)',
    },
    cam: {
      photo: 'ภาพถ่าย', video: 'วิดีโอ', gif: 'GIF', shoot: 'ถ่าย', stop: 'หยุด', note: 'แถบสถานะกับปุ่มจะไม่ติดในภาพ', recent: 'เพิ่งถ่าย', none: 'ยังไม่ได้ถ่ายอะไร', save: 'ดาวน์โหลดอีกครั้ง',
      rec: 'กำลังอัด {s} วินาที', saved: 'บันทึกภาพแล้ว', videoSaved: 'บันทึกวิดีโอแล้ว', noVideo: 'เบราว์เซอร์นี้บันทึกวิดีโอไม่ได้ ลองถ่ายเป็น GIF แทน', keys: '{a} ภาพ · {b} วิดีโอ · {c} GIF', fail: 'ถ่ายไม่สำเร็จ ลองกดอีกครั้ง',
    },
    bld: {
      title: 'จัดการอาคาร', tabs: ['สวรรค์', 'โลกจริง', 'ร้านเช่า', 'ฝากขาย', 'ตกแต่ง'],
      layout: [
        { name: 'แบบมาตรฐาน', desc: 'ห้องน้ำอยู่กลาง ห้องนอนกับระเบียงแยกกัน' },
        { name: 'แบบห้องโถง', desc: 'ดันห้องน้ำไปมุมในสุด ห้องโถงโล่งยาว' },
        { name: 'แบบขยาย', desc: 'ทุบระเบียงทำเป็นห้อง วางเฟอร์นิเจอร์ได้มากที่สุด' },
        { name: 'แบบระเบียง', desc: 'พื้นที่ด้านนอกกว้างขึ้นอีกสองช่อง' },
      ],
      furnish: 'จัดเฟอร์นิเจอร์', reno: 'ขอเปลี่ยนผังบ้าน', renoTitle: 'เปลี่ยนผังบ้าน', renoLine: 'เลือกผังที่ต้องการ เฟอร์นิเจอร์ที่ชนผนังใหม่จะย้ายไปรอติดตั้ง', now: 'ผังตอนนี้', free: 'ไม่มีค่าก่อสร้าง', cost: 'ค่าก่อสร้าง {p}', day: 'หนึ่งวันสังสารวัฏ',
      ask: 'เปลี่ยน {home} เป็น{name}ไหม ค่าก่อสร้าง {p} จะหักจากบัญชี{city} เริ่มแล้วย้อนกลับไม่ได้', askFree: 'เปลี่ยน {home} เป็น{name}ไหม งานก่อสร้างบนสวรรค์ไม่คิดเงิน', go: 'ส่งคำขอ', poor: 'เงินในบัญชี{city}ขาดอีก {n}',
      ing: 'กำลังทำ{name} · เหลือ {t}', ingShort: 'กำลังก่อสร้าง', started: 'ส่งงานให้ช่างแล้ว เสร็จเมื่อไร CENTRAUM จะส่งข้อความบอก',
      done: '{home} ทำเสร็จแล้วค่ะ เปลี่ยนเป็น{name}เรียบร้อย ปัดฝุ่นให้หมดแล้ว กลิ่นวัสดุอีกสามวันก็หาย', moved: ' เฟอร์นิเจอร์ {n} ชิ้นที่ชนผนังใหม่ ย้ายไปรอติดตั้งให้แล้ว', oneAt: 'บ้านหลังนี้กำลังก่อสร้างอยู่',
      hutLock: 'บ้านที่ยังไม่เคยเข้าไป เปิดประตูกระท่อมบนเมฆสักครั้ง แล้วจะแต่งได้จากที่นี่', hutBy: 'บ้านบนสวรรค์ CENTRAUM ก็ดูแลเหมือนกัน',
      mine: 'บ้านฉัน', forSale: 'เปิดขาย', price: 'ราคาปีนี้ {p}', paid: 'เทียบราคาที่ซื้อ {d}', where: 'ที่ตั้ง', guide: 'นำทาง', guideOn: 'นำทางไปสำนักงานขาย CENTRAUM ชั้นหนึ่งของ {name}',
      buyNote: 'ทำสัญญาได้ที่สำนักงานขาย CENTRAUM ชั้นหนึ่งของตึกนั้น เงินโอนจากบัญชีธนาคารครั้งเดียวเต็มจำนวน', cityHomes: 'ราคาบ้านตามเมือง', myHomes: 'บ้านของฉัน', sellNote: 'ขายบ้านได้ที่ธนาคารในทุกเมือง ราคาเปลี่ยนเมื่อขึ้นปีใหม่ตามปฏิทินเวียนเกิด',
      unitKind: { full: 'บ้านเปล่า จัดของเอง', studio: 'ห้องพร้อมเฟอร์นิเจอร์' },
      vacTitle: 'ร้านให้เช่าตามเมือง', vacCount: 'ห้องว่าง {n} · ประมูลได้ {m}', myShop: 'ร้านของฉัน',
      on: 'ติดตั้งแล้ว', wait: 'รอติดตั้ง', waitNone: 'ไม่มีเฟอร์นิเจอร์ที่รอติดตั้ง', onNone: 'ยังไม่ได้ติดตั้งอะไร', empty: 'ยังไม่มีเฟอร์นิเจอร์ ซื้อได้ที่ร้านเฟอร์นิเจอร์', tag: { hut: 'สวรรค์', home: 'บ้าน', shop: 'ร้าน' }, tap: 'แตะเฟอร์นิเจอร์เพื่อเปิดผัง',
      officeOpt: 'ดูบ้านที่เปิดขาย', officeLine: 'ส่งบ้านที่เราสร้างและขายเข้าโทรศัพท์ให้แล้วค่ะ เห็นที่ตั้งครบเลยนะคะ', mapHome: 'บ้านที่เปิดขาย', mapMine: 'บ้านฉัน',
    },
  },
  en: {
    phone: {
      btn: 'Phone', home: 'Home', close: 'Close', back: 'Back',
      app: { memo: 'To-do', people: 'People I remember', cam: 'Camera', bld: 'Buildings', guild: 'Liberation', bond: 'Bond' },
      guildOff: ['Opens only in Hell', 'The Liberation Society is a name souls took together in Hell. Go down there and you can talk and gather people from this screen.'],
      guildLogin: 'Sign up and log in to join the Liberation Society.',
      bondReal: ["It doesn't reach the living world", 'A bond is a promise between souls. In Heaven or Hell you can talk to them on this screen.'],
      bondNone: ['No one is bonded to you yet', 'In Heaven or Hell, tap someone and ask for a bond. There are four seats in all.'],
      keyPhone: 'Phone', keyVid: 'Record video (press again to stop)',
    },
    cam: {
      photo: 'Photo', video: 'Video', gif: 'GIF', shoot: 'Shoot', stop: 'Stop', note: 'The status bar and buttons are left out of the picture.', recent: 'Just taken', none: 'Nothing taken yet.', save: 'Download again',
      rec: 'Recording {s}s', saved: 'Photo saved.', videoSaved: 'Video saved.', noVideo: "This browser can't save video. Use GIF instead.", keys: '{a} photo · {b} video · {c} GIF', fail: 'That one failed. Please try again.',
    },
    bld: {
      title: 'Buildings', tabs: ['Heaven', 'Real', 'Shops', 'Consign', 'Interior'],
      layout: [
        { name: 'Standard', desc: 'Bathroom in the middle, with a bedroom and a terrace.' },
        { name: 'Open living', desc: 'The bathroom moves to the far corner and the living room opens up.' },
        { name: 'Extended', desc: 'The terrace becomes a room. The most space for furniture.' },
        { name: 'Terrace', desc: 'Two more tiles of space outside.' },
      ],
      furnish: 'Place furniture', reno: 'Request new layout', renoTitle: 'New layout', renoLine: 'Pick a layout. Furniture that hits a new wall moves to waiting.', now: 'Current', free: 'No charge', cost: 'Works {p}', day: 'one samsara day',
      ask: 'Change {home} to {name}? {p} leaves your {city} account, and it cannot be undone once the works start.', askFree: 'Change {home} to {name}? Works in Heaven are free.', go: 'Request', poor: 'Your {city} account is {n} short.',
      ing: '{name} works · {t} left', ingShort: 'Works', started: 'The works are booked. CENTRAUM will text you when they are done.',
      done: 'The works at {home} are finished. It is now {name}. We swept up the dust, and the smell of paint goes in three days.', moved: ' {n} pieces that hit the new walls are now waiting to be placed.', oneAt: 'This home already has works going on.',
      hutLock: "You haven't been inside yet. Open the door of the cottage above the clouds once and you can furnish it here.", hutBy: 'CENTRAUM looks after homes in Heaven too.',
      mine: 'Mine', forSale: 'For sale', price: 'This year {p}', paid: '{d} vs. purchase', where: 'Location', guide: 'Guide me', guideOn: 'Guiding you to the CENTRAUM sales office on the ground floor of {name}.',
      buyNote: 'You sign at the CENTRAUM sales office on the ground floor of that building. The full price is transferred from your bank account at once.', cityHomes: 'Prices by city', myHomes: 'My homes', sellNote: 'You can sell a home at any bank in any city. Prices change with each new Samsara year.',
      unitKind: { full: 'Unfurnished home', studio: 'Furnished room' },
      vacTitle: 'Shops by city', vacCount: '{n} vacant · {m} open to bids', myShop: 'My shop',
      on: 'Placed', wait: 'Waiting to be placed', waitNone: 'Nothing is waiting.', onNone: 'Nothing is placed yet.', empty: 'No furniture yet. Furniture stores sell it.', tag: { hut: 'Heaven', home: 'Home', shop: 'Shop' }, tap: 'Tap a piece to open the floor plan.',
      officeOpt: 'See homes for sale', officeLine: "I've sent the homes we build and sell to your phone. You'll see where each one is.", mapHome: 'Homes for sale', mapMine: 'My home',
    },
  },
};
