// 135차 글자: 새 버전 알림
import type { Lang } from './i18n.ts';

interface Tx135 {
  /** 새 판이 올라왔을 때 위쪽 가운데 작은 알약 */
  newVer: string;
  /** 알약의 단추 */
  newVerGo: string;
}

export const X135: Record<Lang, Tx135> = {
  ko: { newVer: '새 버전이 나왔습니다', newVerGo: '다시 열기' },
  th: { newVer: 'มีเวอร์ชันใหม่แล้ว', newVerGo: 'เปิดใหม่' },
  en: { newVer: 'A new version is out', newVerGo: 'Reload' },
};
