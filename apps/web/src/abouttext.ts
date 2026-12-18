/** 88차 'Heaven’s Manual 소개' 페이지 글 (231차: 사용자 새 원문으로 바꿈 — 맞춤법만 고침) — 한 줄씩 천천히 나타난다. 빈 문자열은 문단 사이 쉼 */
export type PageLang = 'ko' | 'th' | 'en';
export const ABOUT: Record<PageLang, { sub: string; lines: string[]; sign: string; back: string; play: string; closeHint: string; mail: string; terms: string; privacy: string; leave: string; skip: string }> = {
  ko: {
    sub: '소개',
    lines: [
      '천국의 서비스를 이용하시는 여러분, 환영합니다.',
      '저희는 언제나 여러분의 무사한 환생 여행을 기원합니다.',
      '',
      '저희 서비스는 클래식하고 간단한 환경을 기반으로 합니다.',
      '웹브라우저만 있다면 PC와 모바일 모두 접속 즉시 서비스를 이용 가능합니다.',
      '소수 인원이 모여서 문제를 풀어나가기 적합한 환경입니다.',
      '',
      '자유롭고 강제적이지 않지만 언젠가 마지막 여정까지 우연처럼 닿을 수 있게 하는 것이 저희의 목표입니다.',
      '이 여행은 끝이 있습니다.',
      '최종 콘텐츠까지 모든 서비스는 무료로 가능하며 선택적으로 저희 서비스에 도움을 보태실 수도 있습니다.',
      '저희 역시 처음부터 한 사람의 참여자로 모험하고 있습니다.',
      '저희는 처음부터 이 여정이 얼마의 난이도가 있을지 겪으며 이해하고 싶었습니다.',
      '',
      '천국과 현실과 지옥으로 이루어진 이 세계는 근본적으로 공정함만을 좇지 않습니다.',
      '여러분은 처음부터 공정하지 않은 자리에서 시작합니다.',
      '선과 악을 고르는 순간마다 피할 수 없는 갈등에 놓일 수도 있습니다.',
      '어떤 선도, 어떤 악도 — 그 카르마는 이 세계 안에만 남습니다.',
      '',
      '저희는 현실을 풍자하지 않으며, 정치적 · 종교적 메시지를 담지 않습니다.',
      '이 이야기의 원작은 한국에서 만들어졌습니다.',
      '서비스는 원작의 이야기를 따라 구성됩니다.',
      '앞으로 세계 여러 도시와 그곳의 이야기를 더 담아내기 위한 계획도 있습니다.',
      '험난한 길을 뚫고 마지막 여정에 닿은 영혼이 그다음 이야기를 찾아 떠날 수 있는 길도 찾고 있습니다.',
      '이 세계에 머무는 시간이 여러분의 현실에도 보탬이 되는 길이 있을까도 고민하고 있습니다.',
      '',
      '불편한 점이 있으시거나 세계의 버그를 발견하시면, 게임 안의 종교 시설에서 편지를 보내 주세요.',
      '더 나은 방향에 대한 생각이 있으시다면, 그 또한 언제든 편지로 들려주세요.',
    ],
    sign: '여러분의 무사한 환생을 기원합니다.',
    back: '게임으로 돌아가기', play: '게임 시작하기', closeHint: '이 탭을 닫으면 하던 게임으로 돌아갑니다.', mail: '문의', terms: '이용약관', privacy: '개인정보처리방침', leave: '서비스 탈퇴', skip: '건너뛰기',
  },
  th: {
    sub: 'แนะนำ',
    lines: [
      'ยินดีต้อนรับทุกท่านที่ใช้บริการของสวรรค์',
      'เราขออวยพรให้การเดินทางสู่การเกิดใหม่ของท่านปลอดภัยเสมอ',
      '',
      'บริการของเราตั้งอยู่บนสภาพแวดล้อมที่คลาสสิกและเรียบง่าย',
      'ขอเพียงมีเว็บเบราว์เซอร์ ก็เข้าใช้บริการได้ทันทีทั้งบนคอมพิวเตอร์และมือถือ',
      'เป็นโลกที่เหมาะกับการรวมตัวกันเป็นกลุ่มเล็ก ๆ เพื่อช่วยกันคลี่คลายปัญหา',
      '',
      'ที่นี่อิสระและไม่มีอะไรบังคับ แต่เป้าหมายของเราคือ สักวันหนึ่งท่านจะไปถึงการเดินทางครั้งสุดท้ายได้ ราวกับเป็นความบังเอิญ',
      'การเดินทางนี้มีจุดสิ้นสุด',
      'ทุกบริการจนถึงเนื้อหาสุดท้ายใช้ได้ฟรี และหากต้องการ ท่านก็เลือกร่วมสนับสนุนบริการของเราได้',
      'เราเองก็ผจญภัยในฐานะผู้ร่วมเดินทางคนหนึ่งมาตั้งแต่แรก',
      'ตั้งแต่แรกเริ่ม เราอยากเข้าใจด้วยตัวเองว่าการเดินทางนี้ยากเพียงใด',
      '',
      'โดยพื้นฐานแล้ว โลกที่ประกอบด้วยสวรรค์ โลกจริง และนรกนี้ ไม่ได้ไขว่คว้าเพียงความยุติธรรม',
      'ท่านเริ่มต้นจากจุดที่ไม่ยุติธรรมตั้งแต่แรก',
      'ทุกครั้งที่ต้องเลือกระหว่างความดีกับความชั่ว ท่านอาจเผชิญความขัดแย้งที่หลีกเลี่ยงไม่ได้',
      'ไม่ว่าความดีหรือความชั่วใด — กรรมนั้นจะคงอยู่เพียงในโลกนี้เท่านั้น',
      '',
      'เราไม่เสียดสีโลกจริง และไม่ใส่สารทางการเมืองหรือศาสนาใด ๆ',
      'ต้นฉบับของเรื่องนี้สร้างขึ้นที่เกาหลี',
      'บริการนี้ดำเนินไปตามเรื่องราวของต้นฉบับ',
      'เรายังมีแผนที่จะเก็บเมืองต่าง ๆ ทั่วโลกและเรื่องราวของเมืองเหล่านั้นเข้ามาให้มากขึ้น',
      'และกำลังหาทางให้วิญญาณที่ฝ่าเส้นทางอันยากลำบากจนถึงการเดินทางครั้งสุดท้าย ได้ออกไปตามหาเรื่องราวถัดไป',
      'เรายังคิดอยู่ด้วยว่า เวลาที่ท่านใช้ในโลกนี้จะเป็นประโยชน์ต่อชีวิตจริงของท่านได้หรือไม่',
      '',
      'หากพบความไม่สะดวกหรือข้อผิดพลาดของโลกนี้ โปรดส่งจดหมายถึงเราจากศาสนสถานในเกม',
      'หากมีความคิดเห็นเพื่อทิศทางที่ดีกว่า ก็เขียนจดหมายมาบอกเราได้ทุกเมื่อเช่นกัน',
    ],
    sign: 'ขอให้การเกิดใหม่ของท่านปลอดภัย',
    back: 'กลับไปที่เกม', play: 'เข้าสู่เกม', closeHint: 'ปิดแท็บนี้เพื่อกลับไปเล่นเกมต่อ', mail: 'ติดต่อ', terms: 'ข้อกำหนดการใช้งาน', privacy: 'นโยบายความเป็นส่วนตัว', leave: 'ยกเลิกบัญชี', skip: 'ข้าม',
  },
  en: {
    sub: 'About',
    lines: [
      'Welcome, all of you who use the services of heaven.',
      'We always wish you a safe journey to rebirth.',
      '',
      'Our service is built on a classic, simple setting.',
      'All you need is a web browser — on PC or mobile, you can begin the moment you connect.',
      'It is a world well suited to a small group coming together to work through its problems.',
      '',
      'Nothing here is forced, and you are free; still, our aim is that one day, almost by chance, you reach the final journey.',
      'This journey has an end.',
      'Everything up to the final content is free, and if you wish, you may choose to lend a hand to our service.',
      'We, too, have been adventuring as one participant from the very beginning.',
      'From the start, we wanted to understand how hard this journey is by living through it.',
      '',
      'At its root, this world of heaven, the real world and hell does not chase fairness alone.',
      'You begin from an unfair place.',
      'Each time you choose between good and evil, you may face conflicts you cannot avoid.',
      'Whatever good, whatever evil — its karma remains only within this world.',
      '',
      'We do not satirize reality, and we carry no political or religious message.',
      'The original story was created in Korea.',
      'The service follows the story of the original.',
      'We also plan to bring in more of the world’s cities and their stories.',
      'We are looking for a way for souls who break through the hard road and reach the final journey to set out for the next story.',
      'We are also asking ourselves whether the time you spend in this world could give something back to your real life.',
      '',
      'If something is uncomfortable or you find a bug in the world, please send us a letter from a religious building in the game.',
      'If you have thoughts on a better direction, tell us by letter any time as well.',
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
