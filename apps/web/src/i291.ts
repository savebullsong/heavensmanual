/**
 * 291차 — 현실 육격 개편: 12까지는 빨리 · 12부터는 지옥 영격 41 · 42 …을 올리는 만큼 더디게 · 힘은 미묘하게(12가 11을 두세 대 남기고) ·
 *   12부터 육격 하나에 몸의 포인트 2 · 거리의 적 세 등급 · 인스턴스 층 · 의뢰의 값
 */
import type { Lang } from './i18n.ts';

export interface Tx291 {
  /** 예전부터 현실에 살던 몸에게 한 번 — [곡선 · 포인트({p} — 12 위의 몸만) · 센 패거리] */
  w291: string[];
  /** 12 위에서 육격이 오를 때 덧붙는 몫 */
  upPts: string;
}

const KO: Tx291 = {
  w291: [
    '몸의 격이 오르는 길이 바뀌었다 — 12까지는 훨씬 빨리 오르고, 12부터는 한 단계마다 지옥의 깊은 영격만큼 더디다. 한 단계의 힘은 미묘하게만 (현실의 몸은 영혼보다 약하다).',
    '12 위의 육격은 하나에 몸의 포인트 2점 — 지금까지의 몫으로 {p}점이 늘었다. 영혼 창에서 찍을 수 있다.',
    '거리의 패거리가 질겨졌다. 마피아 · 조직 행동대장 무리와 괴이한 싱시는 비싼 장비나 구급상자 없이 덤비지 말 것.',
  ],
  upPts: '몸의 포인트 +{p}',
};

const TH: Tx291 = {
  w291: [
    'เส้นทางการขึ้นระดับกายเปลี่ยนไป — ถึง 12 จะขึ้นเร็วกว่าเดิมมาก หลังจาก 12 แต่ละระดับช้าเท่าระดับวิญญาณลึก ๆ ในนรก ส่วนพลังที่เพิ่มขึ้นแต่ละระดับมีเพียงเล็กน้อย (ร่างกายในโลกจริงอ่อนกว่าวิญญาณ)',
    'ระดับกายที่เกิน 12 ได้แต้มร่างกายระดับละ 2 แต้ม — จากที่สะสมมาได้เพิ่ม {p} แต้ม ลงแต้มได้ที่หน้าต่างวิญญาณ',
    'แก๊งบนถนนทนทานขึ้น อย่าเข้าไปหากลุ่มมาเฟีย · หัวหน้าหน่วยบู๊ของแก๊ง หรือซิงซีประหลาด ถ้าไม่มีอุปกรณ์ราคาแพงหรือชุดปฐมพยาบาล',
  ],
  upPts: 'แต้มร่างกาย +{p}',
};

const EN: Tx291 = {
  w291: [
    'The way your body ranks up has changed — up to 12 it climbs much faster; past 12, each rank takes as long as a deep soul rank in Hell. Each rank adds only a little strength (a living body is weaker than a soul).',
    'Body ranks above 12 give 2 body points each — you gained {p} for the ranks you already have. Spend them in the soul window.',
    'Street gangs got tougher. Don’t take on a mafia pack, gang enforcers or the Uncanny Sing Si without pricey gear or first-aid kits.',
  ],
  upPts: 'Body points +{p}',
};

export const X291: Record<Lang, Tx291> = { ko: KO, th: TH, en: EN };
