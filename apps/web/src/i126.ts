// 126차 글자: 경계의 완성자를 모두 이겼을 때 불다 · 병원 진료과마다의 메뉴 · 누적 피로 회복 (영화 · 마사지 · 진료)
import type { Lang } from './i18n.ts';

/** 진료과 — 건물의 업종과 이름으로 고른다 (names deptOf) */
export type Dept = 'dent' | 'skin' | 'plastic' | 'hair' | 'eye' | 'internal' | 'general' | 'hospital' | 'vet';
/** 메뉴 한 줄: 값(바트 기준 — 보일 때 그 도시 돈으로) · 누적 피로를 몇 % 덜어 주나 */
export interface Treat { key: string; price: number; fat: number }
export const TREATS: Record<Dept, Treat[]> = {
  dent: [{ key: 'scaling', price: 1200, fat: 5 }, { key: 'filling', price: 2500, fat: 10 }, { key: 'rootcanal', price: 9000, fat: 10 }, { key: 'implant', price: 40000, fat: 30 }],
  skin: [{ key: 'acne', price: 1500, fat: 5 }, { key: 'toning', price: 3500, fat: 8 }, { key: 'botox', price: 6000, fat: 10 }, { key: 'lifting', price: 18000, fat: 20 }],
  plastic: [{ key: 'filler', price: 8000, fat: 8 }, { key: 'eyelid', price: 45000, fat: 15 }, { key: 'nose', price: 90000, fat: 20 }, { key: 'contour', price: 200000, fat: 30 }],
  hair: [{ key: 'scalp', price: 1800, fat: 6 }, { key: 'hairshot', price: 5000, fat: 8 }, { key: 'transplant', price: 150000, fat: 30 }],
  eye: [{ key: 'eyetest', price: 300, fat: 2 }, { key: 'dryeye', price: 1200, fat: 6 }, { key: 'lasik', price: 60000, fat: 20 }, { key: 'lasek', price: 55000, fat: 25 }],
  internal: [{ key: 'consult', price: 400, fat: 3 }, { key: 'iv', price: 1500, fat: 12 }, { key: 'endoscopy', price: 9000, fat: 15 }, { key: 'checkup', price: 20000, fat: 20 }],
  general: [{ key: 'consult', price: 300, fat: 3 }, { key: 'vitamin', price: 900, fat: 6 }, { key: 'iv', price: 1800, fat: 12 }],
  hospital: [{ key: 'er', price: 1500, fat: 5 }, { key: 'ward', price: 6000, fat: 20 }, { key: 'fullcheck', price: 25000, fat: 25 }],
  vet: [],
};

interface Tx126 {
  buldaTsk: string[];
  dept: Record<Dept, string>;
  treat: Record<string, string>;
  treatDone: Record<string, string>;
  /** 메뉴 한 줄: {t} 치료 · {p} 값 · {f} 피로 */
  treatBtn: string;
  /** 다 한 뒤 알림 끝: 누적 피로 −{f}% */
  fatDown: string;
  vetNo: string;
  movieFat: string;
  massageFat: string;
}
export const X126: Record<Lang, Tx126> = {
  ko: {
    buldaTsk: [
      '쯧. 쯧쯧쯧.',
      '완성자들을 주먹으로 다 눕힌 놈은 또 처음 보네. 깨달음을 두들겨 팬다고 깨달음이 오진 않아.',
      '그 주먹이면 여기 앉아 있을 이유가 없지. 가. 다시 태어나서 그 힘, 쓸 데 좀 써.',
    ],
    dept: { dent: '치과', skin: '피부과', plastic: '성형외과', hair: '모발 클리닉', eye: '안과', internal: '내과', general: '의원', hospital: '종합병원', vet: '동물병원' },
    treat: {
      scaling: '스케일링', filling: '충치 치료', rootcanal: '신경 치료', implant: '임플란트',
      acne: '여드름 치료', toning: '레이저 토닝', botox: '보톡스', lifting: '리프팅',
      filler: '필러', eyelid: '쌍꺼풀 수술', nose: '코 성형', contour: '안면 윤곽',
      scalp: '두피 스케일링', hairshot: '탈모 주사', transplant: '모발 이식',
      eyetest: '시력 검사', dryeye: '안구건조증 치료', lasik: '라식', lasek: '라섹',
      consult: '진료', iv: '영양 수액', endoscopy: '수면 내시경', checkup: '종합 검진', vitamin: '비타민 주사',
      er: '응급 진료', ward: '하루 입원', fullcheck: '종합 건강검진',
    },
    treatDone: {
      scaling: '치석이 말끔히 떨어져 나갔다. 입안이 개운하다.', filling: '썩은 자리를 긁어내고 메웠다. 욱신거리던 것이 멎었다.',
      rootcanal: '신경을 걷어 냈다. 며칠 밤을 설치게 하던 통증이 사라졌다.', implant: '새 이가 단단히 박혔다. 몇 년 만에 마음 놓고 씹는다.',
      acne: '붉게 부풀던 자리가 가라앉았다.', toning: '얼굴빛이 한결 고르게 맑아졌다.', botox: '미간에 힘이 빠졌다. 찡그릴 일이 줄어든 얼굴이다.',
      lifting: '처지던 턱선이 올라붙었다. 거울 속 얼굴이 몇 해 젊다.',
      filler: '꺼진 자리가 채워졌다.', eyelid: '수면 마취에서 깨어났다. 눈매가 또렷해졌고, 오랜만에 푹 잤다.',
      nose: '붕대 아래로 콧날이 섰다. 마취 덕에 깊이 잤다.', contour: '긴 수술 끝에 깨어났다. 얼굴선이 바뀌었고 몸은 푹 쉬었다.',
      scalp: '두피가 시원하게 숨을 쉰다.', hairshot: '정수리가 따끔하다. 머리카락이 힘을 낼 것 같다.', transplant: '하루 종일 엎드려 있었다. 비어 있던 이마에 머리가 심겼다.',
      eyetest: '글자가 또렷하게 보인다.', dryeye: '뻑뻑하던 눈이 촉촉해졌다.', lasik: '안경 없이 세상이 선명하다.', lasek: '눈을 감고 오래 쉬었다. 뜨니 세상이 선명하다.',
      consult: '의사가 꼼꼼히 봐 주었다. 큰 병은 아니란다.', iv: '수액이 한 방울씩 들어가는 동안 깜빡 잠들었다.', endoscopy: '푹 자고 일어나니 검사가 끝나 있었다. 속은 깨끗하단다.',
      checkup: '하루 종일 검사를 받았다. 결과지는 대체로 괜찮다.', vitamin: '주사 한 대에 몸이 조금 가벼워졌다.',
      er: '응급실에서 처치를 받았다.', ward: '하얀 시트 위에서 하루를 꼬박 쉬었다.', fullcheck: '머리부터 발끝까지 다 들여다봤다. 쉬어 가라는 말을 들었다.',
    },
    treatBtn: '{t} {p} · 피로 −{f}%',
    fatDown: '누적 피로 −{f}%',
    vetNo: '여긴 동물병원이에요. 사람은 옆 의원으로 가세요.',
    movieFat: '영화 한 편에 마음이 풀렸다 · 누적 피로 −5%',
    massageFat: '굳은 몸이 풀렸다 · 누적 피로 −7%',
  },
  th: {
    buldaTsk: [
      'จึ๊ จึ๊ จึ๊',
      'เพิ่งเคยเห็นคนต่อยผู้สำเร็จล้มหมดทุกคนนี่แหละ ตีการตรัสรู้ให้น่วม การตรัสรู้ก็ไม่มาหรอก',
      'หมัดขนาดนั้นไม่มีเหตุให้นั่งอยู่ตรงนี้แล้ว ไปเถอะ เกิดใหม่ซะ แล้วเอาแรงนั้นไปใช้ให้ถูกที่',
    ],
    dept: { dent: 'ทันตกรรม', skin: 'ผิวหนัง', plastic: 'ศัลยกรรมตกแต่ง', hair: 'คลินิกผม', eye: 'จักษุ', internal: 'อายุรกรรม', general: 'คลินิก', hospital: 'โรงพยาบาล', vet: 'คลินิกสัตว์' },
    treat: {
      scaling: 'ขูดหินปูน', filling: 'อุดฟัน', rootcanal: 'รักษารากฟัน', implant: 'รากฟันเทียม',
      acne: 'รักษาสิว', toning: 'เลเซอร์โทนนิ่ง', botox: 'โบท็อกซ์', lifting: 'ยกกระชับ',
      filler: 'ฟิลเลอร์', eyelid: 'ทำตาสองชั้น', nose: 'เสริมจมูก', contour: 'ปรับโครงหน้า',
      scalp: 'ขัดหนังศีรษะ', hairshot: 'ฉีดแก้ผมร่วง', transplant: 'ปลูกผม',
      eyetest: 'วัดสายตา', dryeye: 'รักษาตาแห้ง', lasik: 'เลสิก', lasek: 'เลเสก',
      consult: 'ตรวจรักษา', iv: 'ให้น้ำเกลือวิตามิน', endoscopy: 'ส่องกล้องแบบหลับ', checkup: 'ตรวจละเอียด', vitamin: 'ฉีดวิตามิน',
      er: 'การรักษาฉุกเฉิน', ward: 'นอนโรงพยาบาลหนึ่งวัน', fullcheck: 'ตรวจสุขภาพทั้งตัว',
    },
    treatDone: {
      scaling: 'หินปูนหลุดหมด ปากรู้สึกสะอาด', filling: 'ขูดส่วนที่ผุออกแล้วอุด อาการปวดตุบ ๆ หายไป',
      rootcanal: 'เอาเส้นประสาทออกแล้ว ความปวดที่ทำให้นอนไม่หลับหลายคืนหายไป', implant: 'ฟันใหม่ฝังแน่น ได้เคี้ยวอย่างสบายใจในรอบหลายปี',
      acne: 'ตุ่มแดงบวมยุบลง', toning: 'สีผิวหน้าดูกระจ่างใสและสม่ำเสมอขึ้น', botox: 'กล้ามเนื้อหว่างคิ้วคลายลง ใบหน้าดูเหมือนมีเรื่องให้ขมวดคิ้วน้อยลง',
      lifting: 'กรอบหน้าที่หย่อนยกขึ้น หน้าในกระจกดูเด็กลงหลายปี',
      filler: 'ส่วนที่ยุบถูกเติมเต็ม', eyelid: 'ตื่นจากยาสลบ ตาดูคมชัด และได้หลับลึกในรอบนาน',
      nose: 'ใต้ผ้าพันแผลสันจมูกตั้งขึ้น ยาสลบทำให้หลับสนิท', contour: 'ตื่นหลังผ่าตัดนาน กรอบหน้าเปลี่ยน ร่างกายได้พักเต็มที่',
      scalp: 'หนังศีรษะหายใจได้โล่ง', hairshot: 'กลางศีรษะแสบนิด ๆ ผมน่าจะมีแรงขึ้น', transplant: 'นอนคว่ำทั้งวัน แนวผมเหนือหน้าผากที่เคยโล่งได้รับการปลูกผมแล้ว',
      eyetest: 'ตัวหนังสือเห็นชัดขึ้น', dryeye: 'ตาที่ฝืดกลับชุ่มชื้น', lasik: 'ไม่ต้องใส่แว่นก็เห็นโลกคมชัด', lasek: 'หลับตาพักนาน ลืมตาขึ้นมาโลกคมชัด',
      consult: 'หมอตรวจอย่างละเอียด บอกว่าไม่ใช่โรคร้ายแรง', iv: 'หลับไปตอนที่น้ำเกลือหยดทีละหยด', endoscopy: 'หลับสนิทแล้วตื่นมาตรวจเสร็จแล้ว ข้างในสะอาดดี',
      checkup: 'ตรวจทั้งวัน ผลส่วนใหญ่ปกติ', vitamin: 'ฉีดเข็มเดียว ตัวเบาขึ้นนิดหน่อย',
      er: 'ได้รับการปฐมพยาบาลในห้องฉุกเฉิน', ward: 'นอนพักบนผ้าปูขาวเต็มหนึ่งวัน', fullcheck: 'ตรวจตั้งแต่หัวจรดเท้า หมอบอกให้พักบ้าง',
    },
    treatBtn: '{t} {p} · ความล้า −{f}%',
    fatDown: 'ความล้าสะสม −{f}%',
    vetNo: 'ที่นี่คลินิกสัตว์นะคะ คนต้องไปคลินิกข้าง ๆ ค่ะ',
    movieFat: 'ดูหนังจบไปหนึ่งเรื่อง ใจคลายลง · ความล้าสะสม −5%',
    massageFat: 'ร่างกายที่ตึงคลายลง · ความล้าสะสม −7%',
  },
  en: {
    buldaTsk: [
      'Tsk. Tsk, tsk, tsk.',
      'Never seen anyone knock out every last one of the Finished with their bare fists. You can’t beat enlightenment into yourself by beating it out of them.',
      'With fists like that, there is no reason for you to sit here. Go. Be born again, and use that strength where it counts.',
    ],
    dept: { dent: 'Dentist', skin: 'Dermatology', plastic: 'Plastic surgery', hair: 'Hair clinic', eye: 'Eye clinic', internal: 'Internal medicine', general: 'Clinic', hospital: 'Hospital', vet: 'Vet' },
    treat: {
      scaling: 'Scaling', filling: 'Cavity filling', rootcanal: 'Root canal', implant: 'Implant',
      acne: 'Acne treatment', toning: 'Laser toning', botox: 'Botox', lifting: 'Lifting',
      filler: 'Filler', eyelid: 'Double-eyelid surgery', nose: 'Rhinoplasty', contour: 'Facial contouring',
      scalp: 'Scalp exfoliation', hairshot: 'Hair-loss shot', transplant: 'Hair transplant',
      eyetest: 'Eye test', dryeye: 'Dry-eye treatment', lasik: 'LASIK', lasek: 'LASEK',
      consult: 'Consultation', iv: 'Vitamin drip', endoscopy: 'Sedated endoscopy', checkup: 'Full check-up', vitamin: 'Vitamin shot',
      er: 'Emergency care', ward: 'One-day hospital stay', fullcheck: 'Full health screening',
    },
    treatDone: {
      scaling: 'The tartar is gone. Your mouth feels clean.', filling: 'The decay was drilled out and filled. The throbbing has stopped.',
      rootcanal: 'The nerve is out. The pain that kept you up for nights is gone.', implant: 'The new tooth is set firm. You chew without worry for the first time in years.',
      acne: 'The angry red bumps have settled.', toning: 'Your skin tone looks clearer and more even.', botox: 'The tension between your brows has eased. You look like you have less to frown about.',
      lifting: 'The sagging jawline has lifted. The face in the mirror looks years younger.',
      filler: 'The hollow is filled in.', eyelid: 'You wake from the sedation. Your eyes look sharper, and you slept deeply for once.',
      nose: 'A straighter bridge under the bandage. The anaesthetic gave you a deep sleep.', contour: 'You wake after a long operation. Your face has changed and your body has rested.',
      scalp: 'Your scalp can breathe.', hairshot: 'The crown stings a little. The hair may yet fight back.', transplant: 'You spent the whole day lying face down. Hair has been transplanted into the bare spots along your hairline.',
      eyetest: 'The letters are sharp.', dryeye: 'Your gritty eyes feel moist again.', lasik: 'The world is sharp without glasses.', lasek: 'You rested a long while with your eyes closed. Now the world is sharp.',
      consult: 'The doctor looked you over carefully. Nothing serious.', iv: 'You dozed off as the drip fell drop by drop.', endoscopy: 'You slept through it and woke to find it done. All clear inside.',
      checkup: 'A whole day of tests. The results look mostly fine.', vitamin: 'One shot, and your body feels a little lighter.',
      er: 'You were treated in the emergency room.', ward: 'A full day of rest on white sheets.', fullcheck: 'Checked from head to toe. You were told to rest more.',
    },
    treatBtn: '{t} {p} · fatigue −{f}%',
    fatDown: 'Built-up fatigue −{f}%',
    vetNo: 'This is a vet. People go to the clinic next door.',
    movieFat: 'One film, and your mind unwinds · built-up fatigue −5%',
    massageFat: 'Your stiff body loosens · built-up fatigue −7%',
  },
};
