/**
 * 현실 필드 보스의 때와 곳 — 게임(main.ts)과 실시간 서버(4-5b: 서버가 구역마다 하나를 굴린다)가 같은 표를 쓴다 (서버는 sync로 복사).
 *   zones: 나오는 구역 · every: 쓰러진 뒤 다시 나올 수 있기까지(밀리초) · chance: 그때마다 나올 확률 · window: 정해진 시간에만 (사막메뚜기 — locust164.ts)
 */
export const FB_REAL: Record<string, { zones: string[]; every: number; chance: number; window?: true }> = {
  locust: { zones: ['paris-champs'], every: 23 * 3600e3, chance: 1, window: true },
  gator: { zones: ['nyc-union'], every: 3 * 3600e3, chance: 0.35 }, // 187차 뉴욕 하수구 흰 악어 (가끔 맨홀에서 기어 나온다) // 164차 파리 사막메뚜기: 하루 한 번 30분 (locust164.ts) — 잡히면 그날은 끝
  loting: { zones: ['hk-harbour'], every: 3 * 3600e3, chance: 0.3 },
  budaryah: { zones: ['dubai-jbr'], every: 3 * 3600e3, chance: 0.32 }, // 230차 두바이 JBR 해변의 부 다르야 (밤바다에서 올라온다 — 낮에도 가끔)
  altantal: { zones: ['dubai-palm'], every: 3 * 3600e3, chance: 0.32 }, // 230차 팜 주메이라 잎 사이의 알 탄탈 // 128차 홍콩 부두의 로팅 (가끔 바다에서 올라온다)
  mafiaboss: { zones: ['bkk-soi8-17', 'bkk-soi20-33', 'bkk-nana', 'bkk-phromphong'], every: 2 * 3600e3, chance: 0.3 },
  bkkeater: { zones: ['bkk-nana', 'bkk-phromphong'], every: 6 * 3600e3, chance: 0.2 },
};
