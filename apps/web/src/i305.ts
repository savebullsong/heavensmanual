/**
 * 305차 글자: 의뢰의 표적이 되는 가게의 이름 (모두 지어낸 것 — 지도 자료의 실제 가게 이름과 겹치지 않는지 확인했다). 어디에 쓰는지는 crimeshops.ts
 * [간판에 쓰는 그 나라 말, 한국어, 태국어, 영어]
 */
import type { Lang } from './i18n.ts';

export type Nm = [local: string, ko: string, th: string, en: string];
export type CrimeGroup = 'mart' | 'food' | 'cafe' | 'bar' | 'pharmacy' | 'salon' | 'laundry' | 'clothes' | 'tools' | 'antique' | 'jewel';
const s = (ko: string, th: string, en: string): Nm => [ko, ko, th, en]; // 서울: 간판은 한국어
const b = (th: string, ko: string, en: string): Nm => [th, ko, th, en]; // 방콕: 간판은 태국어
const h = (zh: string, en: string): Nm => [zh, en, en, en]; // 홍콩: 간판은 한자 · 이름표는 영어 (113차와 같게)
// 카페 이름의 영어엔 Café · Coffee · Bakery 가운데 하나를 꼭 넣는다 (지도에 식당으로 적힌 카페가 이름으로 카페가 된다 — names.ts cafeNamed)
export const POOL305: Record<'seoul' | 'bkk' | 'hk', Record<CrimeGroup, Nm[]>> = {
  seoul: {
    mart: [s('달무리골 마트', 'ดัลมูรีโกลมาร์ท', 'Dalmurigol Mart'), s('밤도깨비네 편의점', 'ร้านสะดวกซื้อบ้านโทแกบี', 'Night Goblin Convenience'), s('온종일상회', 'ร้านอนจงอิล', 'Onjongil Store'), s('모퉁이별 편의점', 'ร้านสะดวกซื้อดาวหัวมุม', 'Corner Star Convenience')],
    food: [s('느린국자', 'ทัพพีเชื่องช้า', 'The Slow Ladle'), s('솥뚜껑 아래', 'ใต้ฝาหม้อ', 'Under the Lid'), s('고봉한술', 'ข้าวพูนช้อน', 'A Heaping Spoon'), s('담벼락식당', 'ครัวข้างกำแพง', 'Stone Wall Diner'), s('세숟갈반', 'สามช้อนครึ่ง', 'Three and a Half Spoons'), s('뒷마당부엌', 'ครัวหลังบ้าน', 'Backyard Kitchen')],
    cafe: [s('볕든의자', 'เก้าอี้รับแดดคาเฟ่', 'Sunlit Chair Café'), s('비 오는 목요일에', 'คาเฟ่วันพฤหัสฝนตก', 'Rainy Thursday Coffee'), s('설탕 반 스푼만', 'น้ำตาลครึ่งช้อนคาเฟ่', 'Half a Sugar Café'), s('종이배 띄우는 집', 'คาเฟ่เรือกระดาษ', 'Paper Boat Coffee')],
    bar: [s('막차 십 분 전', 'สิบนาทีก่อนรถเที่ยวสุดท้าย', 'Ten to the Last Train'), s('초승달 지하', 'ใต้ดินจันทร์เสี้ยว', 'Crescent Basement'), s('빈잔들', 'แก้วเปล่า', 'The Empties')],
    pharmacy: [s('푸른약손약국', 'ร้านยามือหมอสีคราม', 'Blue Hand Pharmacy'), s('새벽달약국', 'ร้านยาจันทร์รุ่งสาง', 'Dawn Moon Pharmacy'), s('담쟁이집약국', 'ร้านยาบ้านไม้เลื้อย', 'Ivy House Pharmacy')],
    salon: [s('가위소리', 'เสียงกรรไกร', 'Sound of Scissors'), s('구름머리방', 'ร้านทำผมก้อนเมฆ', 'Cloud Hair Room'), s('거울 두 장', 'กระจกสองบาน', 'Two Mirrors')],
    laundry: [s('하얀빨래집게', 'ไม้หนีบผ้าสีขาว', 'White Clothespin Laundry'), s('다림질하는 밤', 'คืนรีดผ้า', 'Ironing Night Laundry')],
    clothes: [s('단추 세 개', 'กระดุมสามเม็ด', 'Three Buttons'), s('풀린 실밥', 'ด้ายหลุดลุ่ย', 'Loose Thread'), s('옷걸이 하나', 'ไม้แขวนอันเดียว', 'One Hanger')],
    tools: [s('굽은못철물', 'ฮาร์ดแวร์ตะปูงอ', 'Bent Nail Hardware'), s('망치아재철물', 'ฮาร์ดแวร์ลุงค้อน', 'Uncle Hammer Hardware'), s('녹슨렌치', 'ประแจขึ้นสนิม', 'Rusty Wrench')],
    antique: [s('낡은서랍', 'ลิ้นชักเก่า', 'The Old Drawer'), s('멈춘시계방', 'ร้านนาฬิกาหยุดเดิน', 'Stopped Clock Shop'), s('먼지 앉은 선반', 'ชั้นวางฝุ่นจับ', 'Dusty Shelf')],
    jewel: [s('이슬 한 방울 보석', 'เพชรพลอยหยดน้ำค้าง', 'One Dewdrop Jewelry'), s('그믐달 금은방', 'ร้านทองจันทร์ดับ', 'Dark Moon Goldsmith')],
  },
  bkk: {
    mart: [b('หิ่งห้อยหลงทางมินิมาร์ท', '길 잃은 반딧불 미니마트', 'Lost Firefly Mini Mart'), b('ร้านชำป้าสายบัว', '사이부아 아주머니네 가게', 'Auntie Saibua Grocery'), b('ตะวันลับมาร์ท', '따완랍 마트', 'Tawanlap Mart'), b('สามแมวสะดวกซื้อ', '고양이 세 마리 편의점', 'Three Cats Convenience')],
    food: [b('ครัวช้อนไม้เก่า', '낡은 나무숟가락 부엌', 'Old Wooden Spoon Kitchen'), b('ครัวยายบุญตา', '분따 할머니네 부엌', "Yai Bunta's Kitchen"), b('หม้อดินริมซอย', '골목 옆 질그릇', 'Clay Pot by the Soi'), b('โต๊ะตัวที่เจ็ด', '일곱 번째 식탁', 'The Seventh Table'), b('ครัวฝนพรำ', '가랑비 부엌', 'Drizzle Kitchen'), b('ชามสังกะสีบิ่น', '이 빠진 양은그릇', 'Chipped Tin Bowl')],
    cafe: [b('แมวหลับบ่ายคาเฟ่', '낮잠 자는 고양이 카페', 'Napping Cat Café'), b('กาแฟก้นซอยเจ็ดก้าว', '골목 끝 일곱 걸음 커피', 'Seven Steps Down Coffee'), b('เมฆก้อนเดียวคาเฟ่', '구름 한 점 카페', 'Single Cloud Café'), b('ขนมปังตีห้าครึ่ง', '다섯 시 반의 빵', 'Half Past Five Bakery')],
    bar: [b('บาร์จิ้งจกเมา', '취한 도마뱀 바', 'Tipsy Gecko Bar'), b('บาร์ฝนหลงฤดู', '철 잊은 비 바', 'Stray Rain Bar'), b('ระเบียงค้างคาว', '박쥐 테라스', 'Bat Terrace')],
    pharmacy: [b('ร้านยาใบบัวสามใบ', '연잎 세 장 약국', 'Three Lotus Leaves Pharmacy'), b('ร้านยาหมอตะเกียง', '등잔불 약국', 'Lamplight Pharmacy'), b('ร้านยาเปลือกไม้', '나무껍질 약국', 'Tree Bark Pharmacy')],
    salon: [b('กรรไกรป้าติ๋ว', '띠우 아주머니 가위', "Auntie Tiew's Scissors"), b('กระจกบานเก่า', '오래된 거울', 'The Old Mirror'), b('เล็บหงส์ดำ', '검은 백조 손톱', 'Black Swan Nails')],
    laundry: [b('ซักรีดผ้าหอมแดดเช้า', '아침볕 세탁소', 'Morning Sun Laundry'), b('ซักรีดตะกร้าหวาย', '등바구니 세탁소', 'Rattan Basket Laundry')],
    clothes: [b('ห้องเสื้อด้ายแดงเส้นเดียว', '붉은 실 한 가닥 의상실', 'One Red Thread'), b('ร้านเสื้อกระดุมห้าเม็ด', '단추 다섯 개', 'Five Buttons'), b('ตู้เสื้อผ้าคุณยาย', '할머니의 옷장', "Grandma's Wardrobe")],
    tools: [b('ฮาร์ดแวร์ตะปูงอ', '굽은 못 철물점', 'Bent Nail Hardware'), b('ช่างเหล็กลุงผล', '폰 아저씨 철물점', 'Uncle Phon Hardware'), b('ประแจขึ้นสนิม', '녹슨 렌치', 'Rusty Wrench')],
    antique: [b('นาฬิกาหยุดเดินของเก่า', '멈춘 시계 골동품', 'Stopped Clock Antiques'), b('ของฝากช้างไม้สามขา', '세 발 나무코끼리', 'Three-Legged Wooden Elephant'), b('ลิ้นชักคุณปู่', '할아버지의 서랍', "Grandpa's Drawer")],
    jewel: [b('เพชรพลอยน้ำค้างหยดเดียว', '이슬 한 방울 보석', 'One Dewdrop Jewellery'), b('ร้านทองจันทร์ดับ', '그믐달 금은방', 'Dark Moon Goldsmith')],
  },
  hk: {
    mart: [h('慢船士多', 'Slow Boat Store'), h('貓尾便利店', 'Cat Tail Convenience'), h('三更半士多', 'Half Past Midnight Store'), h('紙袋便利店', 'Paper Bag Convenience')],
    food: [h('缺角碗', 'The Chipped Bowl'), h('樓梯底飯堂', 'Under the Stairs Canteen'), h('兩張半枱', 'Two and a Half Tables'), h('雨棚小廚', 'Awning Kitchen'), h('夜更粥麵', 'Night Shift Congee & Noodles'), h('長柄湯殼', 'The Long Ladle')],
    cafe: [h('半杯暖', 'Half Cup Warm Café'), h('窗邊第二位', 'Second Window Seat Coffee'), h('藤籃餅店', 'Rattan Basket Bakery'), h('五點半麵包', 'Half Past Five Bakery')],
    bar: [h('第八級樓梯', 'Eighth Step Bar'), h('漏雨酒吧', 'The Leaky Roof'), h('尾班車前', 'Before the Last Tram')],
    pharmacy: [h('筲箕草藥房', 'Bamboo Sieve Pharmacy'), h('青藤角藥房', 'Ivy Corner Pharmacy'), h('燈芯藥房', 'Lampwick Pharmacy')],
    salon: [h('三把剪', 'Three Scissors'), h('舊鏡髮廊', 'Old Mirror Salon'), h('剪刀聲', 'Sound of Scissors')],
    laundry: [h('白恤衫洗衣', 'White Shirt Laundry'), h('木衣夾洗衣', 'Wooden Peg Laundry')],
    clothes: [h('線頭時裝', 'Loose Thread'), h('五粒半鈕', 'Five and a Half Buttons'), h('獨一衣架', 'One Hanger')],
    tools: [h('彎釘五金', 'Bent Nail Hardware'), h('鏽士巴拿', 'Rusty Spanner'), h('鎚仔叔五金', 'Uncle Hammer Hardware')],
    antique: [h('停擺鐘', 'The Stopped Clock'), h('舊櫃桶', 'The Old Drawer'), h('塵封架', 'Dusty Shelf')],
    jewel: [h('一滴露珠寶', 'One Dewdrop Jewellery'), h('月缺金舖', 'Waning Moon Goldsmith'), h('斷鏈珠寶', 'Broken Chain Jewellery')],
  },
};
const by = (k: 1 | 2 | 3) => Object.fromEntries(Object.entries(POOL305).map(([c, g]) => [c, Object.fromEntries(Object.entries(g).map(([n, l]) => [n, l.map((x) => x[k])]))])) as Record<'seoul' | 'bkk' | 'hk', Record<CrimeGroup, string[]>>;
/** 말마다 (텍스트 장부 · 검수용) */
export const X305: Record<Lang, Record<'seoul' | 'bkk' | 'hk', Record<CrimeGroup, string[]>>> = { ko: by(1), th: by(2), en: by(3) };
