// 132차 글자: 싸우는 중 말 걸기 잠금 · 글자판 내리기 · 뒤로 가기
import type { Lang } from './i18n.ts';

interface Tx132 {
  /** 싸우는 중이라 말 걸기 · 프로필이 잠겼을 때 (아래쪽 한 줄) */
  talkLock: string;
  /** 휴대폰 글자판 위에 뜨는 단추 */
  kbDown: string;
  /** 닫을 것이 없을 때 뒤로 가기를 누르면 */
  backAgain: string;
}

export const X132: Record<Lang, Tx132> = {
  ko: {
    talkLock: '싸우는 중에는 말을 걸거나 프로필을 볼 수 없습니다. 싸움이 끝나고 3초 뒤에 누르세요.',
    kbDown: '키보드 내리기',
    backAgain: '뒤로 가기를 한 번 더 누르면 게임을 나갑니다.',
  },
  th: {
    talkLock: 'ระหว่างต่อสู้ คุยหรือดูโปรไฟล์ไม่ได้ กดอีกครั้งหลังจบการต่อสู้ 3 วินาที',
    kbDown: 'ซ่อนแป้นพิมพ์',
    backAgain: 'กดย้อนกลับอีกครั้งเพื่อออกจากเกม',
  },
  en: {
    talkLock: "You can't talk or view profiles mid-fight. Tap again 3 seconds after the fight ends.",
    kbDown: 'Hide keyboard',
    backAgain: 'Press back once more to leave the game.',
  },
};
