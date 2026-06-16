import { Student } from './types';

export const initialStudents: Student[] = [
  {
    id: "66301230001",
    fullName: "กิตติพงษ์ แก้วมณี",
    level: "ปวช.3",
    major: "ยานยนต์",
    department: "ช่างยนต์",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-15",
    endDate: "2569-10-15",
    companyName: "บริษัท ฮอนด้า ออโตโมบิล (ประเทศไทย) จำกัด",
    companyLocation: "เขตบางนา กรุงเทพมหานคร",
    phone: "02-744-7777",
    coordinator: "คุณพรเทพ สุขเจริญ",
    email: "pornthep.s@honda.co.th",
    monthlyIncomes: [
      { id: "inc-1-1", month: "มิถุนายน 2569", salary: 6000, ot: 1500, allowance: 1000, accommodation: 1500, travel: 500, food: 1000, other: 300 },
      { id: "inc-1-2", month: "กรกฎาคม 2569", salary: 6000, ot: 2200, allowance: 1000, accommodation: 1500, travel: 500, food: 1200, other: 0 },
      { id: "inc-1-3", month: "สิงหาคม 2569", salary: 6000, ot: 1800, allowance: 1200, accommodation: 1500, travel: 600, food: 1000, other: 200 }
    ]
  },
  {
    id: "66301230002",
    fullName: "พัชราภา ประเสริฐกิจ",
    level: "ปวช.3",
    major: "การจัดการสำนักงานดิจิทัล",
    department: "คอมพิวเตอร์ธุรกิจ",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-15",
    endDate: "2569-10-15",
    companyName: "บริษัท ทรู คอร์ปอเรชั่น จำกัด (มหาชน)",
    companyLocation: "ถ.รัชดาภิเษก เขตห้วยขวาง กรุงเทพมหานคร",
    phone: "02-859-1111",
    coordinator: "คุณนลินี วงศ์สว่าง",
    email: "nalinee.won@truecorp.co.th",
    monthlyIncomes: [
      { id: "inc-2-1", month: "มิถุนายน 2569", salary: 5000, ot: 800, allowance: 500, accommodation: 0, travel: 800, food: 1000, other: 200 },
      { id: "inc-2-2", month: "กรกฎาคม 2569", salary: 5000, ot: 1000, allowance: 500, accommodation: 0, travel: 800, food: 1000, other: 0 },
      { id: "inc-2-3", month: "สิงหาคม 2569", salary: 5500, ot: 1200, allowance: 600, accommodation: 0, travel: 900, food: 1100, other: 150 }
    ]
  },
  {
    id: "65301230003",
    fullName: "ธนวัฒน์ พูนทรัพย์",
    level: "ปวส.2",
    major: "เทคโนโลยีสารสนเทศ",
    department: "เทคโนโลยีสารสนเทศ",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-10",
    endDate: "2569-11-10",
    companyName: "บริษัท เมอริท ไอที ซลูชั่นส์ จำกัด",
    companyLocation: "อาคารสาทรธานี ถ.สาทรเหนือ กรุงเทพมหานคร",
    phone: "02-636-8000",
    coordinator: "คุณสุรชัย รัตนวงศ์",
    email: "hr@merit-it.co.th",
    monthlyIncomes: [
      { id: "inc-3-1", month: "มิถุนายน 2569", salary: 9000, ot: 3000, allowance: 2000, accommodation: 2500, travel: 1200, food: 1500, other: 500 },
      { id: "inc-3-2", month: "กรกฎาคม 2569", salary: 9000, ot: 3500, allowance: 2000, accommodation: 2500, travel: 1200, food: 1800, other: 800 },
      { id: "inc-3-3", month: "สิงหาคม 2569", salary: 9500, ot: 2800, allowance: 2200, accommodation: 2500, travel: 1000, food: 1500, other: 400 }
    ]
  },
  {
    id: "65301230004",
    fullName: "อภิสิทธิ์ ดำรงธรรม",
    level: "ปวส.2",
    major: "ไฟฟ้ากำลัง",
    department: "ช่างไฟฟ้ากำลัง",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-15",
    endDate: "2569-10-15",
    companyName: "บริษัท พานาโซนิค อินดัสทรี (ประเทศไทย) จำกัด",
    companyLocation: "นิคมอุตสาหกรรมบางปู จ.สมุทรปราการ",
    phone: "02-012-3456",
    coordinator: "คุณวิทยา ใจตรง",
    email: "wittaya.j@panasonic.co.th",
    monthlyIncomes: [
      { id: "inc-4-1", month: "มิถุนายน 2569", salary: 8500, ot: 2500, allowance: 1500, accommodation: 2000, travel: 1000, food: 1200, other: 100 },
      { id: "inc-4-2", month: "กรกฎาคม 2569", salary: 8500, ot: 2000, allowance: 1500, accommodation: 2000, travel: 1000, food: 1200, other: 0 },
      { id: "inc-4-3", month: "สิงหาคม 2569", salary: 8500, ot: 3100, allowance: 1800, accommodation: 2000, travel: 1200, food: 1400, other: 300 }
    ]
  },
  {
    id: "66301230005",
    fullName: "ชนิกานต์ วรรณศิลป์",
    level: "ปวช.3",
    major: "อาหารและโภชนาการ",
    department: "คหกรรมศาสตร์",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-01",
    endDate: "2569-10-01",
    companyName: "บริษัท ไมเนอร์ ฟู้ด กรุ๊ป จำกัด (มหาชน)",
    companyLocation: "ถ.สุขุมวิท เขตวัฒนา กรุงเทพมหานคร",
    phone: "02-365-6000",
    coordinator: "คุณสุชาดา เลิศวิจิตร",
    email: "suchada_le@minor.com",
    monthlyIncomes: [
      { id: "inc-5-1", month: "มิถุนายน 2569", salary: 4500, ot: 1800, allowance: 1200, accommodation: 0, travel: 500, food: 2000, other: 100 },
      { id: "inc-5-2", month: "กรกฎาคม 2569", salary: 4500, ot: 2000, allowance: 1200, accommodation: 0, travel: 500, food: 2000, other: 200 }
    ]
  },
  {
    id: "65301230006",
    fullName: "ธีรเดช เจริญสุข",
    level: "ปวส.2",
    major: "ยานยนต์",
    department: "ช่างยนต์",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-15",
    endDate: "2569-10-15",
    companyName: "บริษัท มิตซูบิชิ มอเตอร์ส (ประเทศไทย) จำกัด",
    companyLocation: "นิคมอุตสาหกรรมแหลมฉบัง จ.ชลบุรี",
    phone: "038-498-000",
    coordinator: "คุณสมพงษ์ ยอดช่าง",
    email: "sompong.y@mitsubishi-motors.co.th",
    monthlyIncomes: [
      { id: "inc-6-1", month: "มิถุนายน 2569", salary: 9000, ot: 4000, allowance: 2500, accommodation: 3000, travel: 1500, food: 1500, other: 500 },
      { id: "inc-6-2", month: "กรกฎาคม 2569", salary: 9000, ot: 3800, allowance: 2500, accommodation: 3000, travel: 1200, food: 1500, other: 0 }
    ]
  },
  {
    id: "66301230007",
    fullName: "อนันดา พัฒนศิลป์",
    level: "ปวช.3",
    major: "ไฟฟ้ากำลัง",
    department: "ช่างไฟฟ้ากำลัง",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-15",
    endDate: "2569-10-15",
    companyName: "บริษัท ซีพี ออลล์ จำกัด (มหาชน)",
    companyLocation: "อาคารธาราสาทร ซอยสาทร 5 กรุงเทพมหานคร",
    phone: "02-071-9000",
    coordinator: "คุณปรียา สมบัติ",
    email: "preeya_som@cpall.co.th",
    monthlyIncomes: [
      { id: "inc-7-1", month: "มิถุนายน 2569", salary: 5000, ot: 1000, allowance: 800, accommodation: 0, travel: 500, food: 1000, other: 150 },
      { id: "inc-7-2", month: "กรกฎาคม 2569", salary: 5000, ot: 1500, allowance: 800, accommodation: 0, travel: 500, food: 1000, other: 0 }
    ]
  },
  {
    id: "65301230008",
    fullName: "สโรชา ถาวรยิ่ง",
    level: "ปวส.2",
    major: "การจัดการสำนักงานดิจิทัล",
    department: "คอมพิวเตอร์ธุรกิจ",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-20",
    endDate: "2569-11-20",
    companyName: "บริษัท ปตท. จำกัด (มหาชน)",
    companyLocation: "ถ.วิภาวดีรังสิต เขตจตุจักร กรุงเทพมหานคร",
    phone: "02-537-2000",
    coordinator: "คุณจรรยา บุญธรรม",
    email: "janya.b@pttplc.com",
    monthlyIncomes: [
      { id: "inc-8-1", month: "มิถุนายน 2569", salary: 10000, ot: 2000, allowance: 2000, accommodation: 0, travel: 1200, food: 1500, other: 500 },
      { id: "inc-8-2", month: "กรกฎาคม 2569", salary: 10000, ot: 2500, allowance: 2000, accommodation: 0, travel: 1500, food: 1800, other: 300 }
    ]
  },
  {
    id: "66301230009",
    fullName: "นภัสสร อุดมเดช",
    level: "ปวช.3",
    major: "เทคโนโลยีสารสนเทศ",
    department: "เทคโนโลยีสารสนเทศ",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-15",
    endDate: "2569-10-15",
    companyName: "บริษัท บีทีเอส กรุ๊ป โฮลดิ้งส์ จำกัด",
    companyLocation: "อาคารทีเอสที ถ.วิภาวดีรังสิต กรุงเทพประกอบการ",
    phone: "02-273-8611",
    coordinator: "คุณปิยะพงษ์ สว่างจิต",
    email: "piyapong.s@btsgroup.co.th",
    monthlyIncomes: [
      { id: "inc-9-1", month: "มิถุนายน 2569", salary: 6000, ot: 1200, allowance: 1000, accommodation: 1000, travel: 500, food: 1200, other: 200 },
      { id: "inc-9-2", month: "กรกฎาคม 2569", salary: 6000, ot: 1800, allowance: 1000, accommodation: 1000, travel: 500, food: 1200, other: 0 }
    ]
  },
  {
    id: "65301230010",
    fullName: "วิลาสินี มีทอง",
    level: "ปวส.2",
    major: "อาหารและโภชนาการ",
    department: "คหกรรมศาสตร์",
    academicYear: "2569",
    semester: "1",
    startDate: "2569-05-10",
    endDate: "2569-11-10",
    companyName: "บริษัท เอสซีจี จำกัด (มหาชน)",
    companyLocation: "เขตบางซื่อ กรุงเทพมหานคร",
    phone: "02-586-4444",
    coordinator: "คุณณัฐพล รุ่งเรือง",
    email: "nattaphol.r@scg.com",
    monthlyIncomes: [
      { id: "inc-10-1", month: "มิถุนายน 2569", salary: 8500, ot: 1500, allowance: 1500, accommodation: 0, travel: 1000, food: 1500, other: 200 },
      { id: "inc-10-2", month: "กรกฎาคม 2569", salary: 8500, ot: 2000, allowance: 1500, accommodation: 0, travel: 1200, food: 1500, other: 400 }
    ]
  }
];

export const initialDepartments = [
  "ช่างยนต์",
  "ช่างไฟฟ้ากำลัง",
  "เทคโนโลยีสารสนเทศ",
  "คอมพิวเตอร์ธุรกิจ",
  "คหกรรมศาสตร์"
];

export const initialMajors = [
  "ยานยนต์",
  "ไฟฟ้ากำลัง",
  "เทคโนโลยีสารสนเทศ",
  "การจัดการสำนักงานดิจิทัล",
  "อาหารและโภชนาการ"
];
