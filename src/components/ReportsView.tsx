import React, { useState, useMemo } from 'react';
import { Student, MonthlyIncome } from '../types';
import { FileSpreadsheet, Printer, ClipboardCheck, Users, Landmark, Award, Calendar, BookOpen, ChevronRight, User } from 'lucide-react';

interface ReportsViewProps {
  students: Student[];
  selectedStudent: Student | null;
  onSelectStudent: (student: Student | null) => void;
}

export function ReportsView({
  students,
  selectedStudent,
  onSelectStudent
}: ReportsViewProps) {
  
  // Calculate Grand College Statistics
  const collegeStats = useMemo(() => {
    let grandTotalLocal = 0;
    let vc3Sum = 0;
    let vc3Logs = 0;
    let hvc2Sum = 0;
    let hvc2Logs = 0;

    students.forEach(s => {
      s.monthlyIncomes.forEach(m => {
        const sum = m.salary + m.ot + m.allowance + m.accommodation + m.travel + m.food + m.other;
        grandTotalLocal += sum;
        
        if (s.level === 'ปวช.3') {
          vc3Sum += sum;
          vc3Logs++;
        } else if (s.level === 'ปวส.2') {
          hvc2Sum += sum;
          hvc2Logs++;
        }
      });
    });

    const vc3Avg = vc3Logs > 0 ? Math.round(vc3Sum / vc3Logs) : 0;
    const hvc2Avg = hvc2Logs > 0 ? Math.round(hvc2Sum / hvc2Logs) : 0;

    return {
      grandTotal: grandTotalLocal,
      vc3Avg,
      hvc2Avg,
      vc3Total: vc3Sum,
      hvc2Total: hvc2Sum
    };
  }, [students]);

  // Personal report calculations for current student
  const pReportInfo = useMemo(() => {
    if (!selectedStudent) return { total: 0, avg: 0, logsCount: 0 };
    const total = selectedStudent.monthlyIncomes.reduce((acc, m) => {
      return acc + m.salary + m.ot + m.allowance + m.accommodation + m.travel + m.food + m.other;
    }, 0);
    return {
      total,
      avg: selectedStudent.monthlyIncomes.length > 0 ? Math.round(total / selectedStudent.monthlyIncomes.length) : 0,
      logsCount: selectedStudent.monthlyIncomes.length
    };
  }, [selectedStudent]);

  // Currency utility
  const formatBaht = (num: number) => {
    return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(num);
  };

  // State to handle visual notification
  const [copySuccess, setCopySuccess] = useState(false);

  // EXPORT 1: Google Sheets compatible TSV clipboard copier
  const handleCopyToGoogleSheets = () => {
    let tsv = 'รหัสนักศึกษา\tชื่อ-นามสกุล\tระดับชั้น\tแผนกวิชา\tสาขาวิชา\tปีการศึกษา\tสถานประกอบการ\tวันที่ฝึกงาน\tรายได้รวมตลอดการฝึก\n';
    
    students.forEach(s => {
      const totalIn = s.monthlyIncomes.reduce((acc, m) => {
        return acc + m.salary + m.ot + m.allowance + m.accommodation + m.travel + m.food + m.other;
      }, 0);
      tsv += `${s.id}\t${s.fullName}\t${s.level}\t${s.department}\t${s.major}\t${s.academicYear}\t${s.companyName}\t${s.startDate} ถึง ${s.endDate}\t${totalIn}\n`;
    });

    navigator.clipboard.writeText(tsv).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    });
  };

  // EXPORT 2: Excel (.csv) exporter with UTF-8 BOM
  const handleExportToExcel = () => {
    let csvContent = '\uFEFF'; // UTF-8 BOM to prevent Thai garbled characters in Microsoft Excel
    csvContent += 'รหัสนักศึกษา,ชื่อ-สกุล,ระดับชั้น,แผนกวิชา,สาขาวิชา,ปีการศึกษา,ภาคเรียน,สถานประกอบการ,วันที่เริ่มฝึก,วันที่สิ้นสุดฝึก,รายได้รวมตลอดการฝึก(บาท)\n';

    students.forEach(s => {
      const totalIn = s.monthlyIncomes.reduce((acc, m) => {
        return acc + m.salary + m.ot + m.allowance + m.accommodation + m.travel + m.food + m.other;
      }, 0);

      // Sanitize fields of commas to avoid CSV alignment failure
      const cleanName = s.fullName.replace(/,/g, ' ');
      const cleanDept = s.department.replace(/,/g, ' ');
      const cleanMajor = s.major.replace(/,/g, ' ');
      const cleanCompName = s.companyName.replace(/,/g, ' ');

      csvContent += `${s.id},${cleanName},${s.level},${cleanDept},${cleanMajor},${s.academicYear},${s.semester},${cleanCompName},${s.startDate},${s.endDate},${totalIn}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `รายงานรายได้ฝึกงานนักศึกษา_ทวิภาคี_${new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // EXPORT 3: Print and PDF handler (Opens standard browser print dialog)
  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="reports-main-layout">
      {/* Page Title & Exports bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight font-sans">ส่วนรายงานและการส่งออกข้อมูล</h2>
          <p className="text-xs text-slate-400 mt-0.5">ออกรายงานสรุปรายสถานศึกษาและระบบพิมพ์เอกสารทวิภาคีทางการ</p>
        </div>

        {/* Global Export actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Excel CSV */}
          <button
            onClick={handleExportToExcel}
            className="text-xs font-bold bg-emerald-55 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100/80 px-3.5 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-2xs"
          >
            <FileSpreadsheet className="h-4 w-4" />
            ส่งออก Excel (.csv)
          </button>

          {/* Copy to Google Sheets */}
          <button
            onClick={handleCopyToGoogleSheets}
            className={`text-xs font-bold px-3.5 py-2.5 rounded-xl border flex items-center gap-2 transition-all shadow-2xs 
              ${copySuccess 
                ? 'bg-green-100 text-green-850 border-green-300' 
                : 'bg-indigo-55 bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/80'}`}
          >
            <ClipboardCheck className="h-4 w-4 animate-pulse" />
            {copySuccess ? 'คัดลอกตารางแล้ว!' : 'คัดลอกสำหรับ Google Sheets'}
          </button>

          {/* Print PDF helper */}
          <button
            onClick={handlePrintPDF}
            className="text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-3.5 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-sm"
          >
            <Printer className="h-4 w-4" />
            พิมพ์รายงาน / PDF
          </button>
        </div>
      </div>

      {/* Copy notification help bar */}
      {copySuccess && (
        <div className="bg-emerald-500 text-white text-xs font-semibold p-3.5 rounded-xl text-center shadow-md animate-bounce print:hidden">
          คัดลอกแบบคั่นแท็บ (TSV) ไปที่ Clipboard ของท่านแล้ว! ท่านสามารถเปิดโปรแกรม <strong className="underline">Google Sheets</strong> หรือ Excel และกด <strong className="underline">Ctrl+V (หรือ Cmd+V)</strong> เพื่อวางตารางข้อมูลที่จัดรูปแบบอย่างสวยงามทันบทเรียน
        </div>
      )}

      {/* Grid: 2 columns. Left: Overview report. Right: Personal Report Selector/Viewer */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        
        {/* College Overview Statistics (Table of students & sums) */}
        <div className="xl:col-span-2 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-5 h-fit print:hidden">
          <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-3">
            <Users className="h-4 w-4 text-indigo-500" />
            รายงานภาพรวมทวิภาคีสถานศึกษา
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-center">
              <span className="text-4xs text-slate-400 font-bold block uppercase">รายได้สะสมทั้งวิทยาลัย</span>
              <p className="text-lg font-black text-slate-800 font-mono mt-1">{formatBaht(collegeStats.grandTotal)}</p>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-center">
              <span className="text-4xs text-slate-500 font-bold block uppercase">นักศึกษาปฏิบัติงานจริง</span>
              <p className="text-lg font-black text-indigo-700 mt-1">{students.length} <span className="text-2xs font-bold">คน</span></p>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <dt className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">รายได้เฉลี่ยตามระดับชั้นเรียน</dt>
            
            <div className="flex justify-between items-center text-xs p-2 bg-indigo-50/45 rounded-lg border border-indigo-100/50">
              <span className="font-semibold text-slate-700">ประกาศนียบัตรวิชาชีพ (ปวช.3)</span>
              <span className="font-bold font-mono text-indigo-750 text-indigo-700">{formatBaht(collegeStats.vc3Avg)} /ด.</span>
            </div>

            <div className="flex justify-between items-center text-xs p-2 bg-pink-50/45 rounded-lg border border-pink-100/50">
              <span className="font-semibold text-slate-700">ประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.2)</span>
              <span className="font-bold font-mono text-pink-750 text-pink-700">{formatBaht(collegeStats.hvc2Avg)} /ด.</span>
            </div>
          </div>

          {/* Quick Click Guide list */}
          <div className="space-y-2 pt-3 border-t border-slate-100">
            <label className="text-xs font-bold text-slate-600 block">เลือกรายบุคคลเพื่อออกใบรายงาน:</label>
            <div className="divide-y divide-slate-50 max-h-56 overflow-y-auto border border-slate-200 rounded-xl bg-slate-50/30">
              {students.map(s => (
                <button
                  key={s.id + '-rep-sel'}
                  onClick={() => onSelectStudent(s)}
                  className={`w-full text-left text-xs px-3 py-2.5 transition-colors flex items-center justify-between hover:bg-indigo-50/30
                    ${selectedStudent?.id === s.id ? 'bg-indigo-50 text-indigo-800 font-bold' : 'text-slate-650 font-medium'}`}
                >
                  <span className="truncate max-w-[170px]">{s.fullName}</span>
                  <span className="font-mono text-3xs bg-white text-slate-400 font-bold px-1.5 py-0.5 rounded border border-slate-100 flex items-center">
                    {s.level}
                    <ChevronRight className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Personal Report Placement (Takes 3 Cols) */}
        <div className="xl:col-span-3 bg-white p-6 rounded-2xl border border-slate-150 shadow-sm print:p-0 print:border-none print:shadow-none min-h-[500px] flex flex-col justify-between">
          {selectedStudent ? (
            <div id="print-area" className="space-y-6">
              
              {/* Report Document Header (Stylized on web, formal on print) */}
              <div className="text-center space-y-2 border-b-2 border-slate-900 pb-4">
                <div className="text-slate-400 print:hidden font-mono text-4xs uppercase tracking-widest font-bold">Official Report Dossier</div>
                <h3 className="text-xl font-black text-slate-900 uppercase">ใบสรุปรายงานการฝึกฝนประสบการณ์วิชาชีพ</h3>
                <p className="text-xs font-bold text-slate-650">วิทยาลัยเทคนิคและอาชีวศึกษาทวิภาคีภาคส่วนอุตสาหกรรม</p>
                <div className="text-2xs font-mono text-slate-450">ปีการศึกษา {selectedStudent.academicYear} / ภาคเรียนที่ {selectedStudent.semester}</div>
              </div>

              {/* Student Bio Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                
                {/* Block Left */}
                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100 print:bg-white print:p-0 print:border-none">
                  <span className="text-2xs font-black text-indigo-700 uppercase block tracking-wider mt-1 print:text-xs">1) ข้อมูลส่วนตัวผู้เรียน</span>
                  <div className="space-y-1">
                    <p className="text-slate-500">รหัสนักเรียน: <strong className="text-slate-800 font-mono">{selectedStudent.id}</strong></p>
                    <p className="text-slate-500">ชื่อ-นามสกุล: <strong className="text-slate-800 font-bold text-sm">{selectedStudent.fullName}</strong></p>
                    <p className="text-slate-500">ระดับการศึกษา: <strong className="text-slate-800 font-semibold">{selectedStudent.level}</strong></p>
                    <p className="text-slate-500">แผนก - สาขาวิชา: <strong className="text-slate-800">{selectedStudent.department} / {selectedStudent.major}</strong></p>
                  </div>
                </div>

                {/* Block Right */}
                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100 print:bg-white print:p-0 print:border-none">
                  <span className="text-2xs font-black text-indigo-700 uppercase block tracking-wider mt-1 print:text-xs">2) แหล่งฝึกประสบการณ์</span>
                  <div className="space-y-1">
                    <p className="text-slate-500">สถานประกอบการ: <strong className="text-slate-800 font-bold">{selectedStudent.companyName}</strong></p>
                    <p className="text-slate-500">ที่ตั้งสถานประกอบการ: <strong className="text-slate-700">{selectedStudent.companyLocation}</strong></p>
                    <p className="text-slate-500">เบอร์โทรศัพท์: <strong className="text-slate-800 font-mono">{selectedStudent.phone || '-'}</strong></p>
                    <p className="text-slate-500">ผู้ประสานงานพี่เลี้ยง: <strong className="text-slate-700">{selectedStudent.coordinator || '-'}</strong> <strong className="font-mono text-3xs text-slate-450">({selectedStudent.email || '-'})</strong></p>
                  </div>
                </div>

              </div>

              {/* History text block */}
              <div className="text-xs bg-slate-100/50 p-3 rounded-lg border border-slate-150 flex items-center justify-between print:bg-white print:p-0 print:border-none">
                <span className="font-bold text-slate-700">ประวัติการปฏิบัติงาน:</span>
                <span className="font-semibold text-slate-800">วันที่ค้ำสัญญา {selectedStudent.startDate} ถึง {selectedStudent.endDate}</span>
              </div>

              {/* Income Log tabular list inside personal document */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest">3) ประวัติแถลงการณ์รายรับและบัญชีสวัสดิการ</h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden print:border-slate-800">
                  <table className="w-full text-2xs">
                    <thead>
                      <tr className="bg-slate-900 text-white font-semibold print:bg-slate-100 print:text-slate-900 border-b print:border-slate-800">
                        <th className="py-2 px-3 text-left">งวดประจำเดือน</th>
                        <th className="py-2 px-3 text-right text-xs">เงินตอบแทนหลัก</th>
                        <th className="py-2 px-3 text-right">ค่าล่วงเวลา</th>
                        <th className="py-2 px-3 text-right">เบี้ยเลี้ยง</th>
                        <th className="py-2 px-3 text-right">ค่าที่พัก/รถ/อาหาร</th>
                        <th className="py-2 px-3 text-right">พิเศษ/อื่นๆ</th>
                        <th className="py-2 px-3 text-right text-xs font-bold">รวมสุทธิ/เดือน</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {selectedStudent.monthlyIncomes.map(item => {
                        const itemTotal = item.salary + item.ot + item.allowance + item.accommodation + item.travel + item.food + item.other;
                        const logisticsSum = item.accommodation + item.travel + item.food;
                        return (
                          <tr key={item.id + '-p-rep'} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-bold text-slate-700">{item.month}</td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-700">{formatBaht(item.salary)}</td>
                            <td className="py-2 px-3 text-right font-mono">{formatBaht(item.ot)}</td>
                            <td className="py-2 px-3 text-right font-mono">{formatBaht(item.allowance)}</td>
                            <td className="py-2 px-3 text-right font-mono">{formatBaht(logisticsSum)}</td>
                            <td className="py-2 px-3 text-right font-mono">{formatBaht(item.other)}</td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700">{formatBaht(itemTotal)}</td>
                          </tr>
                        );
                      })}
                      {selectedStudent.monthlyIncomes.length === 0 && (
                        <tr>
                          <td colSpan={7} className="text-center py-6 text-slate-400 italic font-medium">
                            ไม่พบบันทึกการฝากรายจ่ายรายสัปดาห์/รายเดือนสำหรับผู้เรียนคนนี้
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals Summary Card inside personal document */}
              <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center justify-between print:bg-slate-100 print:text-slate-950 print:border print:border-slate-800">
                <div>
                  <span className="text-3xs text-slate-300 print:text-slate-500 uppercase font-semibold">สรุปรายงานยอดรายได้สะสมทวิภาคี</span>
                  <div className="text-xs">รายได้รวมตลอดช่วงระยะเวลาการฝึกประสบการณ์วิชาชีพ</div>
                </div>
                <div className="text-right">
                  <span className="text-2xs font-extrabold text-white block print:text-slate-900 font-mono">
                    ยอดสุทธิสะสมทั้งหมด
                  </span>
                  <span className="text-xl font-black text-emerald-400 print:text-emerald-700 font-mono">
                    {formatBaht(pReportInfo.total)}
                  </span>
                </div>
              </div>

              {/* Official signature block (Only shown on PDF print natively or at the bottom of web review) */}
              <div className="pt-8 grid grid-cols-2 gap-6 text-center text-xs border-t-2 border-dashed border-slate-200 mt-12 print:border-slate-800">
                <div className="space-y-10">
                  <p className="text-slate-400">ลงชื่อผู้เรียนยืนยันรายได้</p>
                  <div className="space-y-1">
                    <p className="font-semibold underline">.................................................................</p>
                    <p className="text-slate-500">({selectedStudent.fullName})</p>
                    <p className="text-4xs text-slate-400">ผู้กรอกและลงวันบัญชีรายได้ทางกฎหมาย</p>
                  </div>
                </div>
                <div className="space-y-10">
                  <p className="text-slate-400">ลงชื่อผู้ดูแลงานทวิภาคี / พี่เลี้ยงคุมฝึก</p>
                  <div className="space-y-1">
                    <p className="font-semibold underline">.................................................................</p>
                    <p className="text-slate-500">({selectedStudent.coordinator || '..............................................'})</p>
                    <p className="text-4xs text-slate-400 font-medium">ตำแหน่ง พลผู้คุมงานทวิภาคี / เจ้าหน้าที่อาชีวะ</p>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center text-slate-400 flex flex-col items-center justify-center space-y-3 py-16">
              <User className="h-10 w-10 text-slate-300 animate-pulse" />
              <div>
                <p className="text-sm font-bold text-slate-600">ไม่มีประวัตินักศึกษาที่กำลังถูกเปิดเอกสาร</p>
                <p className="text-2xs text-slate-400 mt-0.5">กรุณาคลิกเลือกชื่อผู้นักศึกษารอบข้างเพื่อแสดงใบรายงานทอนและออกใบรับรอง</p>
              </div>
            </div>
          )}

          {/* Selector helper back bottom */}
          {selectedStudent && (
            <div className="mt-8 flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100 print:hidden text-xs">
              <span className="text-slate-450">หากเกิดปัญหาตัวหนังสือเพี้ยน กรุณาอิงการ Export Excel โดยตรง</span>
              <button
                onClick={() => onSelectStudent(null)}
                className="text-xs font-semibold text-rose-650 text-rose-600 hover:text-rose-800 transition-colors"
              >
                ปิดเอกสาร
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
