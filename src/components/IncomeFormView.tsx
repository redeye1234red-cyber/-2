import React, { useState, useMemo, useEffect } from 'react';
import { Student, MonthlyIncome } from '../types';
import { Plus, Edit, Trash2, Calculator, Calendar, Landmark, HelpCircle, FileText, Search } from 'lucide-react';

interface IncomeFormViewProps {
  students: Student[];
  onUpdateMonthlyIncomes: (studentId: string, incomes: MonthlyIncome[]) => void;
  currentUserStudentId: string | null;  // If logged in as student, this is their ID. Otherwise null (admin).
}

const CONSTANT_MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
];

export function IncomeFormView({
  students,
  onUpdateMonthlyIncomes,
  currentUserStudentId
}: IncomeFormViewProps) {
  // If student is logged in, restrict to their ID. Otherwise, default to first student.
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [studentSearch, setStudentSearch] = useState('');

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const q = studentSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.companyName.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.major.toLowerCase().includes(q)
      );
    });
  }, [students, studentSearch]);

  useEffect(() => {
    if (currentUserStudentId) {
      setSelectedStudentId(currentUserStudentId);
    } else if (students.length > 0 && !selectedStudentId) {
      setSelectedStudentId(students[0].id);
    }
  }, [currentUserStudentId, students]);

  // Find currently selected student
  const currentStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId) || null;
  }, [students, selectedStudentId]);

  // Form State
  const [isEditingEntry, setIsEditingEntry] = useState<string | null>(null); // Entry ID if editing
  const [formMonthName, setFormMonthName] = useState(CONSTANT_MONTHS[5]); // Default มิถุนายน
  const [formYear, setFormYear] = useState('2569');
  
  // Numerical states
  const [salary, setSalary] = useState<number>(0);
  const [ot, setOt] = useState<number>(0);
  const [allowance, setAllowance] = useState<number>(0);
  const [accommodation, setAccommodation] = useState<number>(0);
  const [travel, setTravel] = useState<number>(0);
  const [food, setFood] = useState<number>(0);
  const [other, setOther] = useState<number>(0);

  // Real-time calculated total monthly sum
  const totalMonthlySum = useMemo(() => {
    return salary + ot + allowance + accommodation + travel + food + other;
  }, [salary, ot, allowance, accommodation, travel, food, other]);

  // Reset form inputs
  const resetForm = () => {
    setIsEditingEntry(null);
    setSalary(0);
    setOt(0);
    setAllowance(0);
    setAccommodation(0);
    setTravel(0);
    setFood(0);
    setOther(0);
  };

  // Trigger when current student changes
  useEffect(() => {
    resetForm();
    // Clear search on selection change
    setStudentSearch('');
  }, [selectedStudentId]);

  // Submit record
  const handleSaveIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) {
      alert('กรุณาเลือกนักศึกษาที่ต้องการบันทึกข้อมูล');
      return;
    }

    const compiledMonth = `${formMonthName} ${formYear}`;

    // If adding new, prevent duplicate month name entries
    if (!isEditingEntry && currentStudent.monthlyIncomes.some(m => m.month === compiledMonth)) {
      alert(`มีรายการบันทึกรายได้สำหรับเดือน "${compiledMonth}" อยู่แล้ว หากต้องการแก้ไขกรุณากดปุ่มแก้ไขจากตารางด้านล่าง`);
      return;
    }

    const item: MonthlyIncome = {
      id: isEditingEntry || `inc-rand-${Math.random().toString(36).substring(2, 9)}`,
      month: compiledMonth,
      salary: Number(salary) || 0,
      ot: Number(ot) || 0,
      allowance: Number(allowance) || 0,
      accommodation: Number(accommodation) || 0,
      travel: Number(travel) || 0,
      food: Number(food) || 0,
      other: Number(other) || 0
    };

    let updatedList: MonthlyIncome[] = [];
    if (isEditingEntry) {
      updatedList = currentStudent.monthlyIncomes.map(m => m.id === isEditingEntry ? item : m);
    } else {
      updatedList = [...currentStudent.monthlyIncomes, item];
    }

    onUpdateMonthlyIncomes(currentStudent.id, updatedList);
    resetForm();
    alert('บันทึกข้อมูลรายได้และสวัสดิการประจำเดือนสำเร็จแล้ว');
  };

  // Fill form for editing
  const handleTriggerEdit = (m: MonthlyIncome) => {
    setIsEditingEntry(m.id);
    
    // Parse month & year e.g. "มิถุนายน 2569"
    const parts = m.month.split(' ');
    if (parts[0] && CONSTANT_MONTHS.includes(parts[0])) {
      setFormMonthName(parts[0]);
    }
    if (parts[1]) {
      setFormYear(parts[1]);
    }

    setSalary(m.salary);
    setOt(m.ot);
    setAllowance(m.allowance);
    setAccommodation(m.accommodation);
    setTravel(m.travel);
    setFood(m.food);
    setOther(m.other);
  };

  // Delete entry
  const handleDeleteEntry = (incomeId: string) => {
    if (!currentStudent) return;
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลรายได้ของเดือนนี้?')) {
      const filtered = currentStudent.monthlyIncomes.filter(m => m.id !== incomeId);
      onUpdateMonthlyIncomes(currentStudent.id, filtered);
      alert('ลบข้อมูลสำเร็จ');
    }
  };

  // Current student totals calculation for widget
  const totalsInfo = useMemo(() => {
    if (!currentStudent || currentStudent.monthlyIncomes.length === 0) {
      return { total: 0, avg: 0, count: 0 };
    }
    const total = currentStudent.monthlyIncomes.reduce((acc, m) => {
      return acc + m.salary + m.ot + m.allowance + m.accommodation + m.travel + m.food + m.other;
    }, 0);
    return {
      total,
      avg: Math.round(total / currentStudent.monthlyIncomes.length),
      count: currentStudent.monthlyIncomes.length
    };
  }, [currentStudent]);

  const formatBaht = (num: number) => {
    return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="space-y-6" id="income-form-view">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">บัตรบันทึกรายได้รายเดือน</h2>
          <p className="text-xs text-slate-400 mt-0.5">ส่วนบันทึก บัญชี และคำนวณเบี้ยช่วยเหลือระหว่างฝึกงานรายบุคคล</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 font-semibold px-3 py-1.5 rounded-xl text-xs border border-indigo-100">
          <Landmark className="h-4 w-4 animate-bounce" />
          {currentUserStudentId ? 'สิทธิ์นักศึกษา' : 'สิทธิ์ผู้ดูแลระบบ/Admin'}
        </div>
      </div>

      {/* Selector and overview grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left selector card / Student Card */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4 h-fit">
          <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-3">
            <Landmark className="h-4 w-4" />
            ข้อมูลผู้ฝึกประสบการณ์อาชีพ
          </h3>

          <div className="space-y-4">
            {/* Student selection dropdown */}
            <div className="space-y-1.5" id="student-selection-container">
              <label className="text-xs font-bold text-slate-500" id="student-select-label">เลือกบัญชีนักศึกษา</label>
              {currentUserStudentId ? (
                <div className="bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700" id="current-user-student-badge">
                  {currentStudent?.fullName} ({currentStudent?.id})
                </div>
              ) : (
                <div className="space-y-2" id="searchable-student-picker">
                  {/* Search input field */}
                  <div className="relative" id="student-search-box-wrapper">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" id="search-icon-holder">
                      <Search className="h-3.5 w-3.5 text-slate-400" />
                    </span>
                    <input
                      id="student-search-input-field"
                      type="text"
                      placeholder="พิมพ์ชื่อ, รหัสนักศึกษา หรือบริษัท เพื่อค้นหา..."
                      value={studentSearch}
                      onChange={e => setStudentSearch(e.target.value)}
                      className="w-full text-xs pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-300 focus:bg-white focus:outline-none font-semibold text-slate-700"
                    />
                    {studentSearch && (
                      <button
                        id="clear-student-search-button"
                        type="button"
                        onClick={() => setStudentSearch('')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm font-bold text-slate-400 hover:text-slate-600"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <select
                    id="student-select-dropdown"
                    value={selectedStudentId}
                    onChange={e => setSelectedStudentId(e.target.value)}
                    className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
                  >
                    <option value="">
                      {filteredStudents.length === 0 
                        ? '-- ไม่พบชื่อนักศึกษาที่ค้นหา --' 
                        : '-- กรุณาเลือกบัญชีชื่อของท่าน --'}
                    </option>
                    {filteredStudents.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} ({s.id}) - {s.companyName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Selected Student Information Panel */}
            {currentStudent ? (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 space-y-3 text-xs">
                <div>
                  <span className="text-4xs text-slate-400 font-bold block uppercase">ระดับการศึกษา</span>
                  <p className="font-bold text-slate-800">{currentStudent.level} สาขา {currentStudent.major}</p>
                </div>
                <div>
                  <span className="text-4xs text-slate-400 font-bold block uppercase">แผนกวิชา</span>
                  <p className="font-semibold text-slate-700">{currentStudent.department}</p>
                </div>
                <div>
                  <span className="text-4xs text-slate-400 font-bold block uppercase">ฝึกปฏิบัติงาน ณ</span>
                  <p className="font-bold text-indigo-700 mt-0.5">{currentStudent.companyName}</p>
                  <p className="text-4xs text-slate-450">{currentStudent.companyLocation}</p>
                </div>
                <div className="pt-2 border-t border-slate-250 flex items-center justify-between text-slate-500">
                  <span>ช่วงฝึกหัดงาน:</span>
                  <span className="font-semibold">{currentStudent.startDate} ถึง {currentStudent.endDate}</span>
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-400 text-xs py-10 italic">
                กรุณาเลือกหรือป้อนประวัตินักศึกษาก่อนบันทึกรายได้
              </div>
            )}
          </div>
        </div>

        {/* Right input form (takes 2 cols) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Calculator className="h-4 w-4 text-indigo-500" />
              {isEditingEntry ? 'แก้ไขข้อมูลสวัสดิการรายเดือน' : 'กรอกบัญชีรายได้และเบี้ยเลี้ยงประจำเดือน'}
            </h3>

            <form onSubmit={handleSaveIncome} className="mt-4 space-y-5">
              
              {/* Timeline selector row */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    บัญชีสำหรับเดือน
                  </label>
                  <select
                    value={formMonthName}
                    onChange={e => setFormMonthName(e.target.value)}
                    className="w-full text-xs border border-slate-200 bg-white rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-indigo-200"
                  >
                    {CONSTANT_MONTHS.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">พ.ศ. (ปีการศึกษา)</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น 2569"
                    value={formYear}
                    onChange={e => setFormYear(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-indigo-200"
                  />
                </div>
              </div>

              {/* Numerical Fields Box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                
                {/* 1. Base Compensation */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">เงินเดือน / ค่าตอบแทนหลัก (บาท)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={salary || ''}
                    onChange={e => setSalary(Math.max(0, Number(e.target.value)))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:border-indigo-400"
                  />
                </div>

                {/* 2. Overtime (OT) */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">ค่าทำงานล่วงเวลา (OT)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={ot || ''}
                    onChange={e => setOt(Math.max(0, Number(e.target.value)))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:border-indigo-400"
                  />
                </div>

                {/* 3. Allowance */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">เบี้ยเลี้ยงประจำวัน/เที่ยว</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={allowance || ''}
                    onChange={e => setAllowance(Math.max(0, Number(e.target.value)))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:border-indigo-400"
                  />
                </div>

                {/* 4. Lodging */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">ค่าที่พัก / ช่วยเหลือรายที่พัก</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={accommodation || ''}
                    onChange={e => setAccommodation(Math.max(0, Number(e.target.value)))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:border-indigo-400"
                  />
                </div>

                {/* 5. Travel */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">ค่าฝึกงาน/ช่วยเหลือเดินทาง</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={travel || ''}
                    onChange={e => setTravel(Math.max(0, Number(e.target.value)))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:border-indigo-400"
                  />
                </div>

                {/* 6. Food */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">ค่าอาหาร / บัตรอาหารกลางวัน</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={food || ''}
                    onChange={e => setFood(Math.max(0, Number(e.target.value)))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:border-indigo-400"
                  />
                </div>

                {/* 7. Other */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">รายได้พิเศษอื่นๆ / โบนัสพิเศษ</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={other || ''}
                    onChange={e => setOther(Math.max(0, Number(e.target.value)))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:border-indigo-400"
                  />
                </div>
              </div>

              {/* Reactive Calculators Output Row */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-indigo-10/40 border border-indigo-100">
                <div className="flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-indigo-600" />
                  <div>
                    <span className="text-4xs text-slate-500 font-bold block uppercase">การสรุปบัญชีเบื้องต้น</span>
                    <span className="text-xs font-bold text-slate-700">รายได้เฉลี่ยคำนวณสดสำหรับเดือนนี้</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-3xs text-slate-500 font-bold block">ยอดสุทธิประจำเดือน</span>
                  <span className="text-2xl font-black text-indigo-700 font-mono">{formatBaht(totalMonthlySum)}</span>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                {isEditingEntry && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors"
                  >
                    ยกเลิกการแก้ไข
                  </button>
                )}
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-all shadow-indigo-100"
                >
                  {isEditingEntry ? 'บันทึกการแก้ไขสลิป' : 'บันทึกประวัติการฝากรายได้'}
                </button>
              </div>

            </form>
          </div>
        </div>

      </div>

      {/* Historial Table of Selected Student Incomes */}
      {currentStudent && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mt-6">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-500" />
              <p className="text-sm font-bold text-slate-700">
                ประวัติรายได้ประจำเดือนของ {currentStudent.fullName}
              </p>
            </div>
            
            {totalsInfo.count > 0 && (
              <div className="flex items-center gap-4 text-3xs font-semibold text-slate-500">
                <span>จำนวนบันทึก: <strong className="text-slate-800">{totalsInfo.count} เดือน</strong></span>
                <span>รายได้รวมตลอดฝึก: <strong className="text-emerald-700 font-mono text-xs">{formatBaht(totalsInfo.total)}</strong></span>
                <span>เฉลี่ย/เดือน: <strong className="text-indigo-700 font-mono text-xs">{formatBaht(totalsInfo.avg)}</strong></span>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100/50 text-slate-500 text-left">
                  <th className="font-semibold text-xs py-3 px-4">เดือนประจำปีการศึกษา</th>
                  <th className="font-semibold text-xs py-3 px-4 text-right">เงินเดือน/ฐาน</th>
                  <th className="font-semibold text-xs py-3 px-4 text-right">ล่วงเวลา (OT)</th>
                  <th className="font-semibold text-xs py-3 px-4 text-right">เบี้ยเลี้ยง</th>
                  <th className="font-semibold text-xs py-3 px-4 text-right">ค่าที่พัก/เดินทาง/อาหาร</th>
                  <th className="font-semibold text-xs py-3 px-4 text-right">รายได้อื่นๆ</th>
                  <th className="font-semibold text-xs py-3 px-4 text-right font-bold text-slate-900">สุทธิประจำเดือน</th>
                  <th className="font-semibold text-xs py-3 px-4 w-28 text-center">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentStudent.monthlyIncomes.map(item => {
                  const itemTotal = item.salary + item.ot + item.allowance + item.accommodation + item.travel + item.food + item.other;
                  const housingFoodTravelSum = item.accommodation + item.travel + item.food;
                  return (
                    <tr key={item.id} className="hover:bg-slate-55/35 hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-700 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {item.month}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">{formatBaht(item.salary)}</td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">{formatBaht(item.ot)}</td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">{formatBaht(item.allowance)}</td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600" title={`ค่าที่พัก: ${item.accommodation} / เดินทาง: ${item.travel} / อาหาร: ${item.food}`}>
                        {formatBaht(housingFoodTravelSum)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">{formatBaht(item.other)}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-indigo-700">{formatBaht(itemTotal)}</td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleTriggerEdit(item)}
                            title="แก้ไขบันทึกประจำเดือนนี้"
                            className="p-1 hover:bg-indigo-50 rounded-lg text-slate-500 hover:text-indigo-600"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteEntry(item.id)}
                            title="ลบบันทึก"
                            className="p-1 hover:bg-rose-50 rounded-lg text-slate-500 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {currentStudent.monthlyIncomes.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-10 text-slate-400 font-medium">
                      ยังไม่มีบัญชีบันทึกรายได้ของนักศึกษาคนนี้ ประจำปีการศึกษานี้
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
