// 188차: 파리 집(오스만 아파트 · 지붕 밑 방) 분양 상담 말 · 지붕 밑 방 가구 안내
import type { Lang } from './i18n.ts';

type Sales = { about: Record<'paris' | 'parisroom', string[]>; unit: Record<'paris' | 'parisroom', string[]>; unitShort: Record<'paris' | 'parisroom', string> };
export interface ParisHomeStrings {
  sales: Sales;
  /** 지붕 밑 방만 가진 사람이 가구점에 들렀을 때 */
  atticNoPlan: string;
}

export const X188: Record<Lang, ParisHomeStrings> = {
  ko: {
    sales: {
      unitShort: { paris: '3층 대로 쪽 세대', parisroom: '7층 지붕 밑 방' },
      about: {
        paris: [
          '레지당스 뒤 롱푸앙이에요. 백오십 년 된 오스만 양식 건물이죠.',
          '3층은 ‘귀족 층’이라고 불러요. 천장이 가장 높고, 발코니가 대로를 따라 길게 이어져 있거든요.',
          '샹젤리제까지 걸어서 이 분. 개선문은 창가에서 보여요.',
        ],
        parisroom: [
          '레 망사르드예요. 예전엔 이 건물 하녀들이 묵던 7층 지붕 밑 방들이죠.',
          '지금은 다 손봐서 작은 부엌, 샤워실, 변기까지 방 안에 있어요. 복도 공동 화장실 시절은 끝났죠.',
          '좁아도 이 동네 주소예요. 아침마다 함석 지붕 위로 해가 먼저 들어와요.',
        ],
      },
      unit: {
        paris: [
          '방 셋 · 욕실 · 부엌 · 대로 쪽 돌 발코니가 있어요. 바닥은 헤링본 쪽마루, 거실엔 대리석 벽난로가 그대로예요.',
          '천장 몰딩은 손대지 않았어요. 이런 건 새로 만들 수가 없거든요.',
        ],
        parisroom: [
          '9제곱미터 한 칸이에요. 침대 · 책상 · 옷장 · 작은 부엌 · 샤워실까지 붙박이로 딸려 있어요.',
          '가구가 다 갖춰져 있어서 따로 놓을 자리는 없어요. 대신 지붕 창으로 하늘이 통째로 보여요.',
        ],
      },
    },
    atticNoPlan: '가구가 딸린 지붕 밑 방이라 더 놓을 자리가 없다.',
  },
  th: {
    sales: {
      unitShort: { paris: 'ยูนิตชั้น 3 ฝั่งถนนใหญ่', parisroom: 'ห้องใต้หลังคาชั้น 7' },
      about: {
        paris: [
          'เรซีด็องซ์ ดู รงปวง ค่ะ ตึกสไตล์โอสมันอายุร้อยห้าสิบปี',
          'ชั้น 3 เขาเรียกว่า “ชั้นขุนนาง” เพดานสูงที่สุด ระเบียงยาวไปตามถนนใหญ่',
          'เดินไปช็องเซลีเซสองนาที เห็นประตูชัยจากหน้าต่างเลยค่ะ',
        ],
        parisroom: [
          'เล มองซาร์ด ค่ะ เมื่อก่อนเป็นห้องใต้หลังคาชั้น 7 ที่สาวใช้ของตึกนี้พักกัน',
          'ตอนนี้ปรับปรุงหมดแล้ว มีครัวเล็ก ห้องอาบน้ำ ส้วมในห้อง ยุคห้องน้ำรวมที่ทางเดินจบไปแล้ว',
          'แคบหน่อยแต่ได้ที่อยู่ย่านนี้ ทุกเช้าแดดส่องข้ามหลังคาสังกะสีมาก่อนใคร',
        ],
      },
      unit: {
        paris: [
          'สามห้องนอน ห้องน้ำ ครัว ระเบียงหินฝั่งถนนใหญ่ พื้นปาร์เกต์ลายก้างปลา เตาผิงหินอ่อนในห้องนั่งเล่นยังอยู่ครบ',
          'บัวเพดานเราไม่แตะเลย ของแบบนี้ทำใหม่ไม่ได้แล้ว',
        ],
        parisroom: [
          'ห้องเดียว 9 ตารางเมตร มีเตียง โต๊ะ ตู้เสื้อผ้า ครัวเล็ก ห้องอาบน้ำติดตั้งมาครบ',
          'เฟอร์นิเจอร์ครบแล้ว ไม่มีที่วางเพิ่ม แต่หน้าต่างหลังคาเห็นท้องฟ้าทั้งผืน',
        ],
      },
    },
    atticNoPlan: 'ห้องใต้หลังคานี้มีเฟอร์นิเจอร์ครบแล้ว ไม่มีที่วางเพิ่ม',
  },
  en: {
    sales: {
      unitShort: { paris: 'third-floor avenue-side home', parisroom: 'seventh-floor attic room' },
      about: {
        paris: [
          'This is the Résidence du Rond-Point — a Haussmann building, a hundred and fifty years old.',
          'The third floor is the “noble floor.” Highest ceilings, and the balcony runs the whole length of the avenue.',
          'Two minutes’ walk to the Champs-Élysées. You can see the Arc de Triomphe from the window.',
        ],
        parisroom: [
          'Les Mansardes — the seventh-floor attic rooms where the building’s maids used to sleep.',
          'All renovated now: a little kitchen, a shower, a toilet, all inside the room. The shared toilet on the landing is history.',
          'It’s small, but you get an address in this neighborhood. Every morning, the first rays of sunlight come streaming in over the zinc roofs.',
        ],
      },
      unit: {
        paris: [
          'Three bedrooms, a bathroom, a kitchen and a stone balcony on the avenue. Herringbone parquet, and the marble fireplace is still in the salon.',
          'We left the ceiling mouldings alone. Nobody can make those anymore.',
        ],
        parisroom: [
          'One room, nine square metres. Bed, desk, wardrobe, kitchenette and shower all built in.',
          'It comes furnished, so there’s no space to add anything — but the roof window gives you the whole sky.',
        ],
      },
    },
    atticNoPlan: 'It’s a furnished attic room — there’s no space to put anything else.',
  },
};
