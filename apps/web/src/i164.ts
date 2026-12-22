/**
 * 164차: 파리가 도시가 되었다 — 유로 · 파리 날씨 · 파리 국제공항(비행편) · 파리 택시 · 프랑스의 모국.
 * 공항 · 시설 이름은 실제 고유 이름 대신 두루 쓰는 이름으로 (파리 국제공항).
 */
import type { Lang } from './i18n.ts';

export interface T164 {
  airport: string; ticketCity: string; cityShort: string; zone: string; lifeWhere: string;
  flightLine: string; landed: string;
  cabRumor: string[];
  apSign: string; immigSign: string; taxiSign: string;
}

/** 164차 사막메뚜기 알림 */
export const X164b: Record<Lang, { land: string; away: string }> = {
  ko: { land: '하늘이 누렇게 흐려진다 — 사람만 한 메뚜기가 샹젤리제에 내려앉았다.', away: '메뚜기 떼가 한꺼번에 날아올랐다. 거리가 다시 밝아진다.' },
  th: { land: 'ท้องฟ้าขุ่นเป็นสีเหลือง — ตั๊กแตนตัวเท่าคนลงมาเกาะบนช็องเซลีเซ', away: 'ฝูงตั๊กแตนบินขึ้นพร้อมกัน ถนนกลับมาสว่างอีกครั้ง' },
  en: { land: 'The sky turns a dusty yellow — a locust the size of a man has landed on the Champs-Élysées.', away: 'The swarm of locusts lifts off all at once. The street brightens again.' },
};

export const X164: Record<Lang, T164> = {
  ko: {
    airport: '파리 국제공항', ticketCity: '파리', cityShort: '파리', zone: '파리 · 샹젤리제', lifeWhere: '파리',
    flightLine: '창밖으로 구름이 지나간다. 구름이 걷히자 잿빛 지붕들이 끝없이 이어진 도시가 보인다.',
    landed: '파리에 내렸다. 공기가 차고, 어디선가 갓 구운 빵 냄새가 난다.',
    cabRumor: [
      '개선문 로터리는 차선이 없어요. 들어가는 사람이 이기는 거예요.',
      '샹젤리제에서 가게 앞에 줄 서는 사람들은 다 관광객이에요. 파리 사람은 골목으로 가요.',
      '요즘 시위가 잦아요. 길 막혀 있으면 돌아서 갈게요.',
      '바게트는 아침에 사야 해요. 저녁엔 고무처럼 질겨져요.',
      '그랑 팔레 앞에서 사진 찍는 사람들, 하루 종일 있어요.',
      '겨울엔 해가 늦게 떠요. 아홉 시에도 깜깜해요.',
      '2층 관광버스 뒤에 붙으면 끝이에요. 사진 찍느라 천천히 가거든요.',
      '팁은 안 주셔도 돼요. 그래도 주시면 고맙고요.',
      '하루에 한 번, 하늘이 누레지는 30분이 있어요. 그땐 샹젤리제에 서 있지 마세요.',
    ],
    apSign: '파리 국제공항', immigSign: '출국 심사', taxiSign: '택시 TAXI',
  },
  th: {
    airport: 'ท่าอากาศยานนานาชาติปารีส', ticketCity: 'ปารีส', cityShort: 'ปารีส', zone: 'ปารีส · ช็องเซลีเซ', lifeWhere: 'ปารีส',
    flightLine: 'เมฆลอยผ่านหน้าต่าง พอเมฆจางก็เห็นเมืองที่หลังคาสีเทาเรียงต่อกันไม่รู้จบ',
    landed: 'ถึงปารีสแล้ว อากาศเย็น มีกลิ่นขนมปังอบใหม่ลอยมาจากที่ไหนสักแห่ง',
    cabRumor: [
      'วงเวียนประตูชัยไม่มีเลน ใครกล้าเข้าก่อนคนนั้นชนะ',
      'ร้านที่คนต่อคิวบนช็องเซลีเซมีแต่นักท่องเที่ยว คนปารีสเขาไปตามซอย',
      'ช่วงนี้มีประท้วงบ่อย ถ้าถนนปิดผมจะอ้อมไปนะ',
      'บาแกตต้องซื้อตอนเช้า ตกเย็นจะเหนียวเหมือนยาง',
      'คนถ่ายรูปหน้ากรองด์ปาเลอยู่กันทั้งวัน',
      'หน้าหนาวพระอาทิตย์ขึ้นสาย เก้าโมงก็ยังมืด',
      'ถ้าไปติดหลังรถบัสนำเที่ยวสองชั้นก็จบ เขาขับช้าเพราะคนถ่ายรูป',
      'ไม่ต้องให้ทิปก็ได้ แต่ถ้าให้ก็ขอบคุณครับ',
      'วันละครั้งจะมีครึ่งชั่วโมงที่ท้องฟ้าขุ่นเป็นสีเหลือง ตอนนั้นอย่ายืนอยู่บนช็องเซลีเซนะ',
    ],
    apSign: 'ท่าอากาศยานนานาชาติปารีส', immigSign: 'ตรวจคนเข้าเมืองขาออก', taxiSign: 'แท็กซี่ TAXI',
  },
  en: {
    airport: 'Paris International Airport', ticketCity: 'Paris', cityShort: 'Paris', zone: 'Paris · Champs-Élysées', lifeWhere: 'Paris',
    flightLine: 'Clouds drift past the window. As they part, a city of grey roofs runs on without end.',
    landed: 'Landed in Paris. The air is cold, and somewhere there’s the smell of fresh bread.',
    cabRumor: [
      'The Étoile roundabout has no lanes. Whoever goes in first wins.',
      'The people lining up outside the shops on the Champs-Élysées are all tourists. Parisians head down the side streets.',
      'Lots of protests lately. If the road’s blocked, I’ll go around.',
      'Buy your baguette in the morning. By evening it chews like rubber.',
      'There are people taking pictures outside the Grand Palais all day long.',
      'In winter the sun comes up late. Still dark at nine.',
      'Get stuck behind a double-decker tour bus and that’s it. They crawl for the photos.',
      'No need to tip. But if you do, thank you.',
      'Once a day the sky goes a dusty yellow for half an hour. Stay off the Champs-Élysées then.',
    ],
    apSign: 'Paris International Airport', immigSign: 'Departures · Passport control', taxiSign: 'TAXI',
  },
};
