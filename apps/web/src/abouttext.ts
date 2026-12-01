/** 88차 'Heaven’s Manual 소개' 페이지 글 (사용자 원문을 다듬은 것) — 한 줄씩 천천히 나타난다. 빈 문자열은 문단 사이 쉼 */
export type PageLang = 'ko' | 'th' | 'en';
export const ABOUT: Record<PageLang, { sub: string; lines: string[]; sign: string; back: string; play: string; closeHint: string; mail: string; terms: string; privacy: string; leave: string; skip: string }> = {
  ko: {
    sub: '소개',
    lines: [
      '천국의 서비스를 이용하시는 여러분, 환영합니다.',
      '현실이나 지옥의 서비스를 이용하고 계시더라도, 저희는 언제나 여러분의 무사한 환생 여행을 기원합니다.',
      '',
      '저희가 드리는 서비스는 기본적으로 무료입니다.',
      '아무것도 결제하지 않아도 마지막 여정까지 닿을 수 있게 하는 것이 저희의 목표입니다.',
      '저희 역시 처음부터 한 사람의 참여자로 모험하고 있으며, 지금까지 아이템을 만들어 내거나 복제하는 기능은 전혀 없습니다.',
      '그래서 서비스 안에서 잃어버린 아이템을 되돌려 드리기 어렵다는 점을 너그러이 이해해 주시기 바랍니다.',
      '',
      '저희는 처음부터 이 여정이 얼마나 고된지 함께 겪으며 이해하고 싶었습니다.',
      '하지만 천국과 현실과 지옥으로 이루어진 이 세계는 근본적으로 공정함만을 좇지 않습니다.',
      '여러분은 처음부터 공정하지 않은 자리에서 시작합니다.',
      '선과 악을 고르는 순간마다 피할 수 없는 갈등에 놓일 수도 있습니다.',
      '어떤 선도, 어떤 악도 — 그 카르마는 이 세계 안에만 남습니다.',
      '',
      '저희는 현실을 풍자하지 않으며, 정치적 · 종교적 메시지를 담지 않습니다.',
      '추억 속 고전 장르의 뒤를 따라, 오래된 이야기를 꺼내어 끼워 둔 책갈피 같은 세계입니다.',
      '',
      '이 이야기의 원작은 한국에서 시작되었고, 만들어진 곳은 태국입니다.',
      '앞으로 세계 여러 도시와 그곳의 이야기를 더 담아내기 위한 긴 계획도 세워 두었습니다.',
      '극악의 난이도를 뚫고 마지막 여정에 닿은 영혼이 그다음 이야기를 찾아 떠날 수 있는 길도 찾고 있습니다.',
      '',
      '이 세계에 머무는 시간이 여러분의 현실에도 보탬이 되는 길을 찾고 싶습니다.',
      '예를 들어 이 세계를 통해 여러분의 사업을 알리거나 상품을 판매할 방법을 찾으실 수도 있을 것입니다.',
      '',
      '불편한 점이 있으시거나 버그를 발견하시면, 게임 안의 종교 시설에서 편지를 보내 주세요.',
      '더 나은 방향에 대한 생각이 있으시다면, 그 또한 언제든 편지로 들려주세요.',
    ],
    sign: '여러분의 무사한 환생을 기원합니다.',
    back: '게임으로 돌아가기', play: '게임 시작하기', closeHint: '이 탭을 닫으면 하던 게임으로 돌아갑니다.', mail: '문의', terms: '이용약관', privacy: '개인정보처리방침', leave: '서비스 탈퇴', skip: '건너뛰기',
  },
  th: {
    sub: 'แนะนำ',
    lines: [
      'ยินดีต้อนรับทุกท่านที่ใช้บริการของสวรรค์',
      'แม้ท่านจะกำลังใช้บริการของโลกจริงหรือนรกอยู่ก็ตาม เราขออวยพรให้การเดินทางสู่การเกิดใหม่ของท่านปลอดภัยเสมอ',
      '',
      'บริการของเราโดยพื้นฐานไม่มีค่าใช้จ่าย',
      'เป้าหมายของเราคือให้ทุกคนไปถึงการเดินทางครั้งสุดท้ายได้ แม้จะไม่จ่ายเงินเลยแม้แต่บาทเดียว',
      'เราเองก็ผจญภัยในฐานะผู้เล่นคนหนึ่งมาตั้งแต่แรก และจนถึงวันนี้ไม่มีฟังก์ชันสร้างหรือคัดลอกไอเทมเลยแม้แต่น้อย',
      'ด้วยเหตุนี้ เราจึงชดเชยไอเทมที่สูญหายภายในบริการให้ได้ยาก หวังว่าท่านจะเข้าใจ',
      '',
      'ตั้งแต่แรกเริ่ม เราอยากเข้าใจว่าการเดินทางนี้ยากลำบากเพียงใด ด้วยการเดินไปพร้อมกับท่าน',
      'แต่โดยพื้นฐานแล้ว โลกที่ประกอบด้วยสวรรค์ โลกจริง และนรกนี้ ไม่ได้ไขว่คว้าเพียงความยุติธรรม',
      'ท่านเริ่มต้นจากจุดที่ไม่ยุติธรรมตั้งแต่แรก',
      'ทุกครั้งที่ต้องเลือกระหว่างความดีกับความชั่ว ท่านอาจเผชิญความขัดแย้งที่หลีกเลี่ยงไม่ได้',
      'ไม่ว่าความดีหรือความชั่วใด — กรรมนั้นจะคงอยู่เพียงในโลกนี้เท่านั้น',
      '',
      'เราไม่เสียดสีโลกจริง และไม่ใส่สารทางการเมืองหรือศาสนาใด ๆ',
      'นี่คือโลกที่เหมือนที่คั่นหนังสือ ซึ่งเดินตามรอยเกมแนวคลาสสิกในความทรงจำ และหยิบเรื่องเล่าเก่า ๆ ขึ้นมาใหม่',
      '',
      'ต้นฉบับของเรื่องนี้เริ่มต้นที่เกาหลี และถูกสร้างขึ้นที่ประเทศไทย',
      'เรายังมีแผนระยะยาวที่จะเก็บเมืองต่าง ๆ ทั่วโลกและเรื่องราวของเมืองเหล่านั้นเข้ามาให้มากขึ้น',
      'และกำลังหาทางให้วิญญาณที่ฝ่าความยากขั้นสุดจนถึงการเดินทางครั้งสุดท้าย ได้ออกไปตามหาเรื่องราวถัดไป',
      '',
      'เราอยากหาทางให้เวลาที่ท่านใช้อยู่ในโลกนี้ เป็นประโยชน์ต่อโลกจริงของท่านด้วย',
      'ตัวอย่างเช่น ท่านอาจหาวิธีใช้โลกนี้ประชาสัมพันธ์ธุรกิจหรือขายสินค้าของท่านได้',
      '',
      'หากพบความไม่สะดวกหรือข้อผิดพลาด โปรดไปที่ศาสนสถานในเกมแล้วส่งจดหมายถึงเรา',
      'หากมีความคิดเห็นเพื่อให้เราพัฒนาไปในทางที่ดีขึ้น ก็เขียนจดหมายมาบอกได้ทุกเมื่อ',
    ],
    sign: 'ขอให้การเกิดใหม่ของท่านปลอดภัย',
    back: 'กลับไปที่เกม', play: 'เข้าสู่เกม', closeHint: 'ปิดแท็บนี้เพื่อกลับไปเล่นเกมต่อ', mail: 'ติดต่อ', terms: 'ข้อกำหนดการใช้งาน', privacy: 'นโยบายความเป็นส่วนตัว', leave: 'ยกเลิกบัญชี', skip: 'ข้าม',
  },
  en: {
    sub: 'About',
    lines: [
      'Welcome, all of you who use the services of heaven.',
      'Even while you are using the services of the real world or of hell, we always wish you a safe journey to rebirth.',
      '',
      'Our service is free at its core.',
      'Our aim is that you can reach the final journey without paying for anything at all.',
      'We, too, have been adventuring as players from the very beginning, and to this day there is no feature that creates or copies items.',
      'For that reason we kindly ask for your understanding: items lost inside the service are hard for us to restore.',
      '',
      'From the start, we wanted to understand how hard this journey is by walking it ourselves.',
      'But at its root, this world of heaven, the real world and hell does not chase fairness alone.',
      'You begin from an unfair place.',
      'Each time you choose between good and evil, you may face conflicts you cannot avoid.',
      'Whatever good, whatever evil — its karma remains only within this world.',
      '',
      'We do not satirize reality, and we carry no political or religious message.',
      'This is a bookmark of a world, following the classic genres we remember and drawing out old stories.',
      '',
      'The original story began in Korea, and it is made in Thailand.',
      'We have long-term plans to bring in more of the world’s cities and their stories.',
      'We are also looking for a way for souls who break through the brutal difficulty and reach the final journey to go on to find the next story.',
      '',
      'We want the time you spend in this world to give something back to your own world too.',
      'For example, you might find ways to promote your business or sell your products through this world.',
      '',
      'If something is uncomfortable or you find a bug, please go to a religious building in the game and send us a letter.',
      'If you have thoughts on how we could grow in a better direction, tell us by letter any time.',
    ],
    sign: 'We wish you a safe rebirth.',
    back: 'Back to the game', play: 'Play the game', closeHint: 'Close this tab to return to your game.', mail: 'Contact', terms: 'Terms of Service', privacy: 'Privacy Policy', leave: 'Delete account', skip: 'Skip',
  },
};
const isLang = (s: unknown): s is PageLang => s === 'ko' || s === 'th' || s === 'en';
/** 페이지 말: 주소의 ?lang= (게임에서 넘어올 때) → 게임에서 고른 말 → 기기 말 → 영어 */
export function pageLang(): PageLang {
  const q = new URLSearchParams(location.search).get('lang');
  if (isLang(q)) return q;
  try { const s = (JSON.parse(localStorage.getItem('heavensmanual.save.v2') ?? '{}') as { lang?: unknown }).lang; if (isLang(s)) return s; } catch { /* 무시 */ }
  const list = (navigator.languages?.length ? navigator.languages : [navigator.language || 'en']) as string[];
  for (const l of list) { const b = l.toLowerCase().slice(0, 2); if (isLang(b)) return b; }
  return 'en';
}
export const LANG_NAMES: [PageLang, string][] = [['ko', '한국어'], ['en', 'English'], ['th', 'ไทย']];

/**
 * 89차 '게임으로 돌아가기' — 게임에서 새 탭으로 연 페이지면 이 탭을 닫는다. 닫히지 않는 곳(설치한 앱이 연 브라우저 창 등)이면
 * 다른 게임 화면을 새로 열지 않고 '이 탭을 닫으면 돌아간다'고만 알린다 (그 창은 설치한 앱과 기록을 따로 두는 곳이라 처음 온 사람처럼 시작되던 것).
 * 웹사이트에 먼저 온 사람에게는 '게임 시작하기'.
 */
export function wireGameLink(a: HTMLAnchorElement, A: (typeof ABOUT)[PageLang], fromGame: boolean, note: HTMLElement | null) {
  a.textContent = fromGame ? A.back : A.play;
  a.href = './';
  a.onclick = fromGame ? (e) => {
    if (a.dataset.tried) return; // 두 번째 누르면 그냥 게임 첫 화면으로
    e.preventDefault();
    a.dataset.tried = '1';
    window.close();
    setTimeout(() => { if (note) { note.textContent = A.closeHint; note.hidden = false; } }, 350);
  } : null;
}
export const fromGameParam = () => new URLSearchParams(location.search).get('from') === 'game';
