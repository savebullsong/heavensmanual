// 131차 글자: 자리 비움 · 나가기 규칙 안내
import type { Lang } from './i18n.ts';

interface Tx131 {
  /** 창을 내려 둔 사람의 머리 위 */
  afkTag: string;
  /** 접속해 로고가 끝난 뒤 아래쪽 안내 (한 번) */
  quitRule: string;
  /** 지난번에 싸우다 껐을 때 (더 진하게) */
  quitRuleCombat: string;
}

export const X131: Record<Lang, Tx131> = {
  ko: {
    afkTag: '자리 비움',
    quitRule: '마을 · 건물 안 같은 안전한 곳이 아닌 데서 게임을 끄면, 몸이 5초 동안 그 자리에 남습니다. 싸우는 중이었다면 30초.',
    quitRuleCombat: '지난번엔 싸우는 중에 게임을 껐습니다 — 몸은 30초 동안 그 자리에 남아 있었습니다. 안전한 곳에서 끄세요.',
  },
  th: {
    afkTag: 'ไม่อยู่',
    quitRule: 'ถ้าปิดเกมนอกที่ปลอดภัย (หมู่บ้าน · ในอาคาร) ร่างจะค้างอยู่ตรงนั้น 5 วินาที ถ้ากำลังต่อสู้อยู่จะค้าง 30 วินาที',
    quitRuleCombat: 'ครั้งก่อนคุณปิดเกมระหว่างต่อสู้ — ร่างค้างอยู่ตรงนั้น 30 วินาที โปรดปิดในที่ปลอดภัย',
  },
  en: {
    afkTag: 'Away',
    quitRule: 'Close the game anywhere unsafe (outside villages or buildings) and your body stays where it is for 5 seconds — 30 if you were fighting.',
    quitRuleCombat: 'Last time you closed the game mid-fight — your body stayed there for 30 seconds. Close it somewhere safe.',
  },
};
