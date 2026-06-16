/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MonthlyIncome {
  id: string;
  month: string;           // e.g. "มิถุนายน 2569", "กรกฎาคม 2569"
  salary: number;          // เงินเดือน/ค่าตอบแทน
  ot: number;              // ค่าล่วงเวลา (OT)
  allowance: number;       // เบี้ยเลี้ยง
  accommodation: number;   // ค่าที่พัก
  travel: number;          // ค่าเดินทาง
  food: number;            // ค่าอาหาร
  other: number;           // รายได้อื่นๆ
}

export interface Student {
  id: string;              // รหัสนักเรียน/นักศึกษา (e.g. 66301230001)
  fullName: string;        // ชื่อ-สกุล
  level: 'ปวช.3' | 'ปวส.2'; // ระดับชั้น
  major: string;           // สาขาวิชา
  department: string;      // แผนกวิชา
  academicYear: string;    // ปีการศึกษา (e.g. "2569")
  semester: '1' | '2';     // ภาคเรียน
  startDate: string;       // วันที่เริ่มฝึก
  endDate: string;         // วันที่สิ้นสุดการฝึกงาน
  companyName: string;     // ชื่อสถานประกอบการ
  companyLocation: string; // ที่ตั้ง/พิกัดสถานประกอบการ
  phone: string;           // เบอร์โทร
  coordinator: string;     // ผู้ประสานงาน
  email: string;           // อีเมล
  monthlyIncomes: MonthlyIncome[];
}

export interface AuthSession {
  role: 'admin' | 'user' | null;
  studentId: string | null; // If user is student
}
