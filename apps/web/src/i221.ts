// 221차: 내려가는 길 — 아래층 층주가 쓰러져 그 문이 열린 동안만 (남쪽 끝 계단이 빛난다) · 직원 통로는 경비병을 거쳐서
import type { Lang } from './i18n.ts';

export interface T221 {
  /** 계단 위에 뜨는 글 ({t} 남은 시간 m:ss) */
  glow: string;
  /** 아래층 층주가 쓰러져 이 층의 내려가는 길이 열렸다 ({t} 남은 시간) · 들어와 보니 이미 열려 있다 */
  open: string; openJoin: string;
  /** 닫힌 내려가는 길을 밟았다 · 열린 길로 내려간다 */
  shut: string[]; go: string;
  /** 팔기 창: 0일 때 ▼ */
  qtyMax: string;
}

export const X221: Record<Lang, T221> = {
  ko: {
    glow: '▼ 아래층으로 · {t}',
    open: '아래층 층주가 쓰러졌다 — 남쪽 끝 내려가는 길이 {t} 동안 열린다.',
    openJoin: '아래층 문이 열려 있다 — 남쪽 끝 내려가는 길로 내려갈 수 있다 ({t} 남음).',
    shut: [
      '아래층 층주가 버티는 동안 이 길은 막혀 있다. 직원 통로 앞 경비병에게 가 보자.',
      '구덩이 아래에서 문 닫히는 소리만 울린다. 아래층 층주가 쓰러져야 열린다 — 아니면 직원 통로로.',
      '계단 끝이 어둠에 잠겨 있다. 아래층 층주가 살아 있다는 뜻이다. 직원 통로 쪽 경비병을 찾자.',
    ],
    go: '열린 길로 아래층에 내려간다.',
    qtyMax: '최대 수량으로',
  },
  th: {
    glow: '▼ ลงชั้นล่าง · {t}',
    open: 'เจ้าชั้นล่างล้มแล้ว — ทางลงสุดทิศใต้เปิด {t}',
    openJoin: 'ประตูชั้นล่างเปิดอยู่ — ลงทางสุดทิศใต้ได้ (เหลือ {t})',
    shut: [
      'ตราบใดที่เจ้าชั้นล่างยังยืนอยู่ ทางนี้ปิด ลองไปหาผู้คุมหน้าทางพนักงาน',
      'ใต้หลุมมีแต่เสียงประตูปิด เจ้าชั้นล่างต้องล้มก่อนจึงจะเปิด — ไม่ก็ไปทางพนักงาน',
      'ปลายบันไดจมอยู่ในความมืด แปลว่าเจ้าชั้นล่างยังมีชีวิต ไปหาผู้คุมทางพนักงานเถอะ',
    ],
    go: 'ลงชั้นล่างทางที่เปิดอยู่',
    qtyMax: 'จำนวนสูงสุด',
  },
  en: {
    glow: '▼ Way down · {t}',
    open: 'The floor lord below has fallen — the way down at the south end is open for {t}.',
    openJoin: 'The gate below is open — you can take the way down at the south end ({t} left).',
    shut: [
      'While the floor lord below holds out, this way is shut. Try the guard at the staff passage.',
      'Only the sound of a closing gate rises from the pit. It opens when the floor lord below falls — or take the staff passage.',
      'The bottom of the stairs is drowned in dark. The floor lord below still lives. Find the guard by the staff passage.',
    ],
    go: 'Taking the open way down.',
    qtyMax: 'Set to maximum',
  },
};
