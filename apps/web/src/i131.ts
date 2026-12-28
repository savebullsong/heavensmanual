// 131차 글자: 자리 비움 · 나가기 규칙 안내
// 326차: 예전 규칙(5초 · 싸우던 중 30초)이 적힌 채였다 — 지금 규칙대로: 지옥 들판은 최대 8시간(서버 HUNT_MS) · 현실 거리는 2분(GHOST_MS) · 마을 · 건물 안 · 천국은 맞지 않는다
import type { Lang } from './i18n.ts';

interface Tx131 {
  /** 창을 내려 둔 사람의 머리 위 */
  afkTag: string;
  /** 접속해 로고가 끝난 뒤 아래쪽 안내 (한 번) — 지금 지옥에 있을 때 */
  quitHell: string;
  /** 지금 현실에 있을 때 */
  quitReal: string;
  /** 현실에서, 지난번에 싸우다 껐을 때 (더 진하게) */
  quitRealCombat: string;
}

export const X131: Record<Lang, Tx131> = {
  ko: {
    afkTag: '자리 비움',
    quitHell: '지옥 들판에서 게임을 끄면 몸이 그 자리에 남아 최대 8시간 스스로 싸웁니다. 마을이나 건물 안에서 끄면 안전합니다.',
    quitReal: '거리에서 게임을 끄면 몸이 2분쯤 그 자리에 남습니다. 건물 안에서 끄면 안전합니다.',
    quitRealCombat: '지난번엔 거리에서 싸우던 중에 게임을 껐습니다 — 몸이 2분쯤 그 자리에 남아 있었습니다. 건물 안에서 끄세요.',
  },
  th: {
    afkTag: 'ไม่อยู่',
    quitHell: 'ถ้าปิดเกมกลางทุ่งนรก ร่างจะอยู่ตรงนั้นและสู้เองได้นานสูงสุด 8 ชั่วโมง ปิดในหมู่บ้านหรือในอาคารจะปลอดภัย',
    quitReal: 'ถ้าปิดเกมบนถนน ร่างจะค้างอยู่ตรงนั้นราว 2 นาที ปิดในอาคารจะปลอดภัย',
    quitRealCombat: 'ครั้งก่อนคุณปิดเกมขณะต่อสู้อยู่บนถนน — ร่างค้างอยู่ตรงนั้นราว 2 นาที โปรดปิดในอาคาร',
  },
  en: {
    afkTag: 'Away',
    quitHell: 'Close the game out in the fields of hell and your body stays there, fighting on its own for up to 8 hours. Close it in a village or indoors to be safe.',
    quitReal: 'Close the game on the street and your body stays there for about 2 minutes. Close it indoors to be safe.',
    quitRealCombat: 'Last time you closed the game mid-fight on the street — your body stayed there for about 2 minutes. Close it indoors.',
  },
};
