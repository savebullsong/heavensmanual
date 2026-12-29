// 313차 · 336차: 배경 음악 곡표와 자리 규칙. 곡을 바꾸면 파일 이름도 바꾼다 (서비스 워커가 음악은 이름으로 계속 간직한다).
//   관문 = 모든 층의 층주의 터 · 층계 대기소 / 죽은 뒤의 여정 = 지옥 1~12층 / 온사의 저녁 초대 = 지옥 13~24층
//   천국의 지붕 = 천국 어디나 (건물 안 · 구름섬 · 천국의 인스턴스까지) / 도시의 심장부 = 현실의 인스턴스 (zone.interior.inst가 있는 곳) / 나머지 = Dreamlike Realm
// 여섯 곡의 음량은 파일에서 맞춰 두었다 (-16.9 LUFS · 128kbps · 표지 그림 없음) — 새 곡도 같은 값으로 넣는다.
export type TrackId = 'dream' | 'gate' | 'journey' | 'onsa' | 'roof' | 'city';
export const TRACKS: Record<TrackId, { url: string; title: string }> = {
  dream: { url: 'audio/dreamlike-realm.mp3', title: 'Dreamlike Realm' },
  gate: { url: 'audio/gate.mp3', title: '관문' },
  journey: { url: 'audio/journey-after-death.mp3', title: '죽은 뒤의 여정' },
  onsa: { url: 'audio/onsa-supper.mp3', title: '온사의 저녁 초대' },
  roof: { url: 'audio/heavens-roof.mp3', title: '천국의 지붕' },
  city: { url: 'audio/heart-of-the-city.mp3', title: '도시의 심장부' },
};
/** 음악이 보는 자리: floor = 지옥 몇 층 (지옥이 아니면 null) · gate = 층주의 터나 층계 대기소 · area = 336차 천국 · 현실의 인스턴스 (지옥이 아닐 때만) */
export interface MusicSpot { floor: number | null; gate: boolean; area?: 'heaven' | 'inst' }
export const floorTrack = (floor: number): TrackId => (floor >= 1 && floor <= 12 ? 'journey' : floor >= 13 && floor <= 24 ? 'onsa' : 'dream');
export function trackFor(s: MusicSpot): TrackId {
  if (s.floor === null) return s.area === 'heaven' ? 'roof' : s.area === 'inst' ? 'city' : 'dream';
  return s.gate ? 'gate' : floorTrack(s.floor);
}
/** 경계를 밟고 오갈 때 곡이 왔다 갔다 하지 않게: 들어설 때는 금방(1초), 나올 때는 조금 머문 뒤(5초). 층이나 세계가 바뀌면 바로 */
export const GATE_IN_MS = 1000, GATE_OUT_MS = 5000;
export function makeMusicPicker() {
  let cur: TrackId | null = null, floor: number | null | undefined, area: MusicSpot['area'], since = 0;
  return (s: MusicSpot, now: number): TrackId => {
    const w = trackFor(s);
    if (cur === null || s.floor !== floor || s.area !== area) { floor = s.floor; area = s.area; since = 0; return (cur = w); }
    if (w === cur) { since = 0; return cur; }
    if (!since) since = now;
    if (now - since >= (w === 'gate' ? GATE_IN_MS : GATE_OUT_MS)) { since = 0; cur = w; }
    return cur;
  };
}
