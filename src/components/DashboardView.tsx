import React, { useMemo } from 'react';
import { Student, MonthlyIncome } from '../types';
import { Users, Building2, Coins, TrendingUp, Award, ArrowUpRight } from 'lucide-react';

interface DashboardViewProps {
  students: Student[];
}

export function DashboardView({ students }: DashboardViewProps) {
  // Helper to calculate total income for a single monthly record
  const getMonthlyTotal = (m: MonthlyIncome) => {
    return m.salary + m.ot + m.allowance + m.accommodation + m.travel + m.food + m.other;
  };

  // 1. Overall Metrics
  const stats = useMemo(() => {
    const totalStudents = students.length;
    const vc3Count = students.filter(s => s.level === 'ปวช.3').length;
    const hvc2Count = students.filter(s => s.level === 'ปวส.2').length;
    
    const uniqueCompanies = new Set(students.map(s => s.companyName.trim()).filter(Boolean));
    const totalCompanies = uniqueCompanies.size;

    // All monthly logs
    let grandTotalIncome = 0;
    let totalLogsCount = 0;
    
    students.forEach(s => {
      s.monthlyIncomes.forEach(m => {
        grandTotalIncome += getMonthlyTotal(m);
        totalLogsCount++;
      });
    });

    const averageIncomeOverall = totalLogsCount > 0 ? grandTotalIncome / totalLogsCount : 0;

    return {
      totalStudents,
      vc3Count,
      hvc2Count,
      totalCompanies,
      averageIncomeOverall,
      grandTotalIncome
    };
  }, [students]);

  // 2. Average Income by Department
  const deptAverages = useMemo(() => {
    const map: Record<string, { total: number; count: number }> = {};
    
    students.forEach(s => {
      const dept = s.department || 'ไม่ระบุ';
      if (!map[dept]) {
        map[dept] = { total: 0, count: 0 };
      }
      s.monthlyIncomes.forEach(m => {
        map[dept].total += getMonthlyTotal(m);
        map[dept].count++;
      });
    });

    return Object.entries(map).map(([name, data]) => {
      const avg = data.count > 0 ? Math.round(data.total / data.count) : 0;
      return { name, avg };
    }).sort((a, b) => b.avg - a.avg);
  }, [students]);

  // 3. Average Income by Company (Top 10 highest paying)
  const companyAverages = useMemo(() => {
    const map: Record<string, { total: number; count: number }> = {};
    
    students.forEach(s => {
      const comp = s.companyName || 'ไม่ระบุ';
      if (!map[comp]) {
        map[comp] = { total: 0, count: 0 };
      }
      s.monthlyIncomes.forEach(m => {
        map[comp].total += getMonthlyTotal(m);
        map[comp].count++;
      });
    });

    return Object.entries(map).map(([name, data]) => {
      const avg = data.count > 0 ? Math.round(data.total / data.count) : 0;
      return { name, avg };
    })
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 10);
  }, [students]);

  // 4. Comparison levels (ปวช.3 VS ปวส.2)
  const levelComparison = useMemo(() => {
    let vc3Sum = 0;
    let vc3Logs = 0;
    let hvc2Sum = 0;
    let hvc2Logs = 0;

    students.forEach(s => {
      s.monthlyIncomes.forEach(m => {
        const sum = getMonthlyTotal(m);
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
      vc3: { count: stats.vc3Count, avg: vc3Avg },
      hvc2: { count: stats.hvc2Count, avg: hvc2Avg }
    };
  }, [students, stats]);

  // Custom formatted Thai Currency
  const formatBaht = (num: number) => {
    return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(num);
  };

  // Find max value in dept averages to dynamically scale bar charts
  const maxDeptAvg = Math.max(...deptAverages.map(d => d.avg), 1);
  const maxCompanyAvg = Math.max(...companyAverages.map(c => c.avg), 1);

  return (
    <div className="space-y-6" id="dashboard-main">
      {/* Top Header Row with Welcome & Intro */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 uppercase tracking-wide">แดชบอร์ดสรุปภาพรวม (Dashboard Overview)</h2>
          <p className="text-xs text-slate-500 mt-1">
            ข้อมูลรายได้และสวัสดิการของนักศึกษาในระบบอาชีวศึกษาทวิภาคีจำแนกตามภาคส่วนและสาขาวิชาต่างๆ
          </p>
        </div>
        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono bg-slate-50 border border-slate-200 px-2.5 py-1 rounded">
          อัปเดตล่าสุด: {new Date().toLocaleDateString('th-TH')}
        </div>
      </div>

      {/* KPI Header Grid */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y divide-slate-150 sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-6 flex flex-col justify-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">นักศึกษาฝึกงานทั้งหมด</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">{stats.totalStudents}</span>
            <span className="text-xs text-slate-400 font-medium tracking-tight">คน</span>
          </div>
          <div className="mt-2 text-[9px] flex gap-2">
            <span className="text-indigo-700 font-bold bg-indigo-50 border border-indigo-100/40 px-1.5 py-0.5 rounded">ปวช.3: {stats.vc3Count}</span>
            <span className="text-pink-700 font-bold bg-pink-50 border border-pink-100/40 px-1.5 py-0.5 rounded">ปวส.2: {stats.hvc2Count}</span>
          </div>
        </div>

        <div className="p-6 flex flex-col justify-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">สถานประกอบการ (MOU)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">{stats.totalCompanies}</span>
            <span className="text-xs text-slate-400 font-medium tracking-tight">แห่ง</span>
          </div>
          <p className="text-[9px] text-slate-500 mt-2 font-medium">ร่วมมือพัฒนาและสวัสดิการอย่างมีประสิทธิภาพ</p>
        </div>

        <div className="p-6 flex flex-col justify-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">รายได้เฉลี่ยรายเดือน</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">{Math.round(stats.averageIncomeOverall).toLocaleString('th-TH')}</span>
            <span className="text-xs text-slate-400 font-medium tracking-tight">บาท</span>
          </div>
          <p className="text-[9px] text-emerald-600 mt-2 font-bold uppercase tracking-wider">▲ +5.2% จากภาคเรียนก่อน</p>
        </div>

        <div className="p-6 flex flex-col justify-center bg-indigo-50/10">
          <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest">รายได้สะสมสถานศึกษา</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-indigo-800 font-mono">{stats.grandTotalIncome.toLocaleString('th-TH')}</span>
            <span className="text-xs text-indigo-550 font-bold">บาท</span>
          </div>
          <p className="text-[9px] text-indigo-500 mt-2 font-bold uppercase">ปีการศึกษา {new Date().getFullYear() + 543}</p>
        </div>
      </div>

      {/* Visual Charts Layout - Segment 1: Dept Stats & Level Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart Card 1: Department Average Incomes */}
        <section className="bg-white p-6 rounded-lg border border-slate-200 flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase mb-4 border-l-4 border-indigo-600 pl-3 tracking-wider">
              รายได้เฉลี่ยจำแนกตามแผนกวิชา (Avg Income by Department)
            </h3>
            
            <div className="space-y-4 py-2">
              {deptAverages.length > 0 ? (
                deptAverages.map((item, idx) => {
                  const widthPercent = Math.max((item.avg / maxDeptAvg) * 100, 8);
                  return (
                    <div key={item.name} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                        <span>{idx + 1}. {item.name}</span>
                        <span className="text-slate-900 font-mono font-bold">{formatBaht(item.avg)}</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded overflow-hidden">
                        <div 
                          className="h-full bg-slate-700 transition-all duration-1000 ease-out"
                          style={{ width: `${widthPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-slate-400 text-xs py-12">ไม่มีข้อมูลแผนกวิชา</div>
              )}
            </div>
          </div>
        </section>

        {/* Chart Card 2: Level Comparison (ปวช.3 VS ปวส.2) */}
        <section className="bg-white p-6 rounded-lg border border-slate-200 flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase mb-4 border-l-4 border-indigo-600 pl-3 tracking-wider">
              เปรียบเทียบกำลังพล ปวช.3 กับ ปวส.2
            </h3>

            <div className="grid grid-cols-2 gap-4 py-2">
              {/* ปวช.3 Column */}
              <div className="bg-slate-50 p-4 rounded border border-slate-150 text-center flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-indigo-700 px-2 py-0.5 bg-indigo-50 border border-indigo-120 rounded uppercase tracking-wider">ปวช.3</span>
                  <p className="text-sm font-semibold text-slate-800 mt-1">{levelComparison.vc3.count} คน</p>
                </div>
                <div className="bg-white p-2 rounded border border-slate-200">
                  <p className="text-[8px] text-slate-400 uppercase font-extrabold tracking-widest">ค่าตอบแทนเฉลี่ย</p>
                  <p className="text-xs font-bold text-indigo-600 font-mono mt-0.5">{formatBaht(levelComparison.vc3.avg)}</p>
                </div>
              </div>

              {/* ปวส.2 Column */}
              <div className="bg-slate-50 p-4 rounded border border-slate-150 text-center flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-pink-700 px-2 py-0.5 bg-pink-50 border border-pink-120 rounded uppercase tracking-wider">ปวส.2</span>
                  <p className="text-sm font-semibold text-slate-800 mt-1">{levelComparison.hvc2.count} คน</p>
                </div>
                <div className="bg-white p-2 rounded border border-slate-200">
                  <p className="text-[8px] text-slate-400 uppercase font-extrabold tracking-widest">ค่าตอบแทนเฉลี่ย</p>
                  <p className="text-xs font-bold text-pink-600 font-mono mt-0.5">{formatBaht(levelComparison.hvc2.avg)}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="pt-3 flex items-center justify-around bg-slate-50 border border-slate-200 rounded p-2 text-[10px] mt-4">
            <span className="text-slate-400 font-bold uppercase tracking-wider">สัดส่วนกำลังพล:</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 font-bold text-indigo-800">
                <span className="h-2 w-2 rounded-full bg-indigo-600 inline-block"></span>
                ปวช.3 ({Math.round((stats.vc3Count / Math.max(stats.totalStudents, 1)) * 100)}%)
              </span>
              <span className="flex items-center gap-1.5 font-bold text-pink-700">
                <span className="h-2 w-2 rounded-full bg-pink-500 inline-block"></span>
                ปวส.2 ({Math.round((stats.hvc2Count / Math.max(stats.totalStudents, 1)) * 100)}%)
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
        <h3 className="text-xs font-bold text-slate-800 uppercase mb-5 border-l-4 border-indigo-600 pl-3 tracking-wider">
          10 อันดับสถานประกอบการค่าตอบแทนเฉลี่ยสูงสุด (Top Internships)
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* List Details */}
          <div className="lg:col-span-5 overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-slate-400 text-left border-b border-slate-100">
                  <th className="font-extrabold text-[10px] pb-3 uppercase tracking-wider w-12 text-center">อันดับ</th>
                  <th className="font-extrabold text-[10px] pb-3 uppercase tracking-wider">สถานประกอบการ</th>
                  <th className="font-extrabold text-[10px] pb-3 uppercase tracking-wider text-right">รายได้เฉลี่ย</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companyAverages.map((item, idx) => (
                  <tr key={item.name} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 text-center font-mono font-bold">
                      <span className={`inline-flex items-center justify-center h-5 w-5 rounded text-[10px] font-bold
                        ${idx === 0 ? 'bg-indigo-900 text-white' : 
                          idx === 1 ? 'bg-slate-200 text-slate-800' : 
                          idx === 2 ? 'bg-slate-150 text-slate-700' : 'bg-slate-100 text-slate-600'}`}>
                        {idx + 1}
                      </span>
                    </td>
                    <td className="py-2.5 font-semibold text-slate-800 max-w-xs truncate">{item.name}</td>
                    <td className="py-2.5 text-right font-mono font-bold text-indigo-700">{formatBaht(item.avg)}</td>
                  </tr>
                ))}
                {companyAverages.length === 0 && (
                  <tr>
                    <td colSpan={3} className="text-center py-8 text-slate-400">ยังไม่มีข้อมูลสถานประกอบการ</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Graphical representation */}
          <div className="lg:col-span-7 bg-slate-50 p-5 rounded border border-slate-200 flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-4">เพดานค่าตอบแทนเฉลี่ยต่อเดือนของแต่ละแห่ง</p>
              <div className="space-y-4">
                {companyAverages.slice(0, 5).map((item, idx) => {
                  const widthPercent = Math.max((item.avg / maxCompanyAvg) * 100, 10);
                  return (
                    <div key={item.name + '-bar'} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-700 truncate max-w-[280px]">{idx + 1}. {item.name}</span>
                        <span className="font-mono text-indigo-700 font-bold text-xs">{formatBaht(item.avg)}</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded overflow-hidden">
                        <div 
                          className="h-full bg-slate-800 transition-all duration-1000 ease-out"
                          style={{ width: `${widthPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                แสดง 5 อันดับแรกจากทวิภาคี
              </span>
              <span className="text-[10px] text-indigo-650 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded font-bold">
                วิทยฐานะพรีเมียม
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
