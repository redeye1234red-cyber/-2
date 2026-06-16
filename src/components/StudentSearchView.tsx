import React, { useState, useMemo } from 'react';
import { Student, MonthlyIncome } from '../types';
import { initialDepartments, initialMajors } from '../seedData';
import { Search, Plus, Edit, Trash2, Eye, Filter, CheckCircle, Info } from 'lucide-react';

interface StudentSearchViewProps {
  students: Student[];
  onAddStudent: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  isAdmin: boolean;
  onSelectStudentForReport?: (student: Student) => void;
}

export function StudentSearchView({
  students,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  isAdmin,
  onSelectStudentForReport
}: StudentSearchViewProps) {
  // Search Fields state
  const [searchTerm, setSearchTerm] = useState('');
  const [searchId, setSearchId] = useState('');
  const [selectedMajor, setSelectedMajor] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');

  // Editing state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Form Fields State
  const [formId, setFormId] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formLevel, setFormLevel] = useState<'ปวช.3' | 'ปวส.2'>('ปวช.3');
  const [formMajor, setFormMajor] = useState('');
  const [formDepartment, setFormDepartment] = useState('');
  const [formAcademicYear, setFormAcademicYear] = useState('2569');
  const [formSemester, setFormSemester] = useState<'1' | '2'>('1');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formCompanyName, setFormCompanyName] = useState('');
  const [formCompanyLocation, setFormCompanyLocation] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formCoordinator, setFormCoordinator] = useState('');
  const [formEmail, setFormEmail] = useState('');

  // Extract unique companies for filter dropdown
  const companiesList = useMemo(() => {
    return Array.from(new Set(students.map(s => s.companyName.trim()).filter(Boolean)));
  }, [students]);

  // Handle Search and Filter logic
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchName = searchTerm === '' || student.fullName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchId = searchId === '' || student.id.includes(searchId);
      const matchMajor = selectedMajor === '' || student.major === selectedMajor;
      const matchDept = selectedDept === '' || student.department === selectedDept;
      const matchCompany = selectedCompany === '' || student.companyName === selectedCompany;
      const matchLevel = selectedLevel === '' || student.level === selectedLevel;

      return matchName && matchId && matchMajor && matchDept && matchCompany && matchLevel;
    });
  }, [students, searchTerm, searchId, selectedMajor, selectedDept, selectedCompany, selectedLevel]);

  // Open Add Student Modal
  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormId('');
    setFormFullName('');
    setFormLevel('ปวช.3');
    setFormMajor(initialMajors[0] || '');
    setFormDepartment(initialDepartments[0] || '');
    setFormAcademicYear('2569');
    setFormSemester('1');
    setFormStartDate('2569-05-15');
    setFormEndDate('2569-10-15');
    setFormCompanyName('');
    setFormCompanyLocation('');
    setFormPhone('');
    setFormCoordinator('');
    setFormEmail('');
    setIsModalOpen(true);
  };

  // Open Edit Student Modal
  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setFormId(student.id);
    setFormFullName(student.fullName);
    setFormLevel(student.level);
    setFormMajor(student.major);
    setFormDepartment(student.department);
    setFormAcademicYear(student.academicYear);
    setFormSemester(student.semester);
    setFormStartDate(student.startDate);
    setFormEndDate(student.endDate);
    setFormCompanyName(student.companyName);
    setFormCompanyLocation(student.companyLocation);
    setFormPhone(student.phone);
    setFormCoordinator(student.coordinator);
    setFormEmail(student.email);
    setIsModalOpen(true);
  };

  // Submit Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formId.trim() || !formFullName.trim()) {
      alert('กรุณากรอกรหัสประจำตัวและชื่อ-สกุล');
      return;
    }

    const payload: Student = {
      id: formId,
      fullName: formFullName,
      level: formLevel,
      major: formMajor,
      department: formDepartment,
      academicYear: formAcademicYear,
      semester: formSemester,
      startDate: formStartDate,
      endDate: formEndDate,
      companyName: formCompanyName,
      companyLocation: formCompanyLocation,
      phone: formPhone,
      coordinator: formCoordinator,
      email: formEmail,
      monthlyIncomes: editingStudent ? editingStudent.monthlyIncomes : []
    };

    if (editingStudent) {
      onEditStudent(payload);
    } else {
      // Check if ID already exists
      if (students.some(s => s.id === formId)) {
        alert('รหัสประจำตัวนี้มีอยู่ในระบบแล้ว');
        return;
      }
      onAddStudent(payload);
    }
    setIsModalOpen(false);
  };

  // Get total income sum for students item
  const getStudentTotalIncome = (student: Student) => {
    return student.monthlyIncomes.reduce((acc, m) => {
      return acc + m.salary + m.ot + m.allowance + m.accommodation + m.travel + m.food + m.other;
    }, 0);
  };

  const formatBaht = (num: number) => {
    return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="space-y-6" id="student-search">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">ระบบสืบค้น & ฐานข้อมูลนักศึกษา</h2>
          <p className="text-xs text-slate-400 mt-0.5">ค้นหา กรอง และตรวจสอบประวัติการเรียนทางวิชาชีพทวิภาคี</p>
        </div>
        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="self-start sm:self-center bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all shadow-indigo-100"
          >
            <Plus className="h-4 w-4" />
            เพิ่มข้อมูลเพื่อฝึกงาน
          </button>
        )}
      </div>

      {/* Advanced Filter Box */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
        <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-3">
          <Filter className="h-4 w-4 text-slate-400" />
          กรองข้อมูลค้นหาขั้นสูง
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {/* 1. Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500">ชื่อ-สกุลนักศึกษา</label>
            <div className="relative">
              <input
                type="text"
                placeholder="พิมพ์ชื่อ..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 pl-8 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
              />
              <Search className="absolute left-2.5 top-3 h-3.5 w-3.5 text-slate-400" />
            </div>
          </div>

          {/* 2. Student ID */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500">รหัสประจำตัว</label>
            <input
              type="text"
              placeholder="รหัสนักศึกษา..."
              value={searchId}
              onChange={e => setSearchId(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
            />
          </div>

          {/* 3. Level */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500">ระดับชั้นเรียน</label>
            <select
              value={selectedLevel}
              onChange={e => setSelectedLevel(e.target.value)}
              className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
            >
              <option value="">ทั้งหมด</option>
              <option value="ปวช.3">ปวช.3</option>
              <option value="ปวส.2">ปวส.2</option>
            </select>
          </div>

          {/* 4. Dept */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500">แผนกวิชา</label>
            <select
              value={selectedDept}
              onChange={e => setSelectedDept(e.target.value)}
              className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
            >
              <option value="">ทั้งหมด</option>
              {initialDepartments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* 5. Major */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500">สาขาวิชา</label>
            <select
              value={selectedMajor}
              onChange={e => setSelectedMajor(e.target.value)}
              className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
            >
              <option value="">ทั้งหมด</option>
              {initialMajors.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* 6. Company */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500">สถานประกอบการ</label>
            <select
              value={selectedCompany}
              onChange={e => setSelectedCompany(e.target.value)}
              className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all truncate"
            >
              <option value="">ทั้งหมด</option>
              {companiesList.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Clear Filters helper */}
        {(searchTerm || searchId || selectedLevel || selectedDept || selectedMajor || selectedCompany) && (
          <div className="flex justify-end pt-1">
            <button
              onClick={() => {
                setSearchTerm('');
                setSearchId('');
                setSelectedLevel('');
                setSelectedDept('');
                setSelectedMajor('');
                setSelectedCompany('');
              }}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              ล้างค่าการกรองทั้งหมด
            </button>
          </div>
        )}
      </div>

      {/* Database Listing Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-55/20 bg-slate-50">
          <p className="text-sm font-bold text-slate-700">ผลการสืบค้นข้อมูล ({filteredStudents.length} รายการ)</p>
          <span className="text-2xs text-slate-400 font-semibold uppercase font-mono">ระบบจัดการทวิภาคี</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-100/50 text-slate-500 text-left">
                <th className="font-semibold text-xs py-3 px-4 w-28">รหัสนักศึกษา</th>
                <th className="font-semibold text-xs py-3 px-4">ชื่อ-สกุล</th>
                <th className="font-semibold text-xs py-3 px-4 w-20">ระดับชั้น</th>
                <th className="font-semibold text-xs py-3 px-4">แผนก/สาขาวิชา</th>
                <th className="font-semibold text-xs py-3 px-4">สถานประกอบการ</th>
                <th className="font-semibold text-xs py-3 px-4 text-right">รายได้ตลอดฝึก</th>
                <th className="font-semibold text-xs py-3 px-4 w-32 text-center">จัดการข้อมูล</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 divide-slate-100">
              {filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-indigo-50/20 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-650 text-xs">{student.id}</td>
                  <td className="py-3 px-4 font-semibold text-slate-700">{student.fullName}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-0.5 text-3xs font-bold rounded-full 
                      ${student.level === 'ปวช.3' ? 'bg-indigo-55 bg-indigo-50 text-indigo-700 border border-indigo-100' : 
                        'bg-pink-55 bg-pink-50 text-pink-700 border border-pink-100'}`}>
                      {student.level}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-xs">
                    <div className="font-medium text-slate-600">{student.department}</div>
                    <div className="text-4xs text-slate-450">{student.major}</div>
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-slate-600 max-w-[150px] truncate">
                    {student.companyName || <span className="text-slate-400 italic">ไม่พบสถานประกอบการ</span>}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-800">
                    {formatBaht(getStudentTotalIncome(student))}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-1.5">
                      {/* View Report Button */}
                      {onSelectStudentForReport && (
                        <button
                          onClick={() => onSelectStudentForReport(student)}
                          title="ดูรายงานผลการฝึกงานรายบุคคล"
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-indigo-600 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}

                      {/* Admin Controls */}
                      {isAdmin ? (
                        <>
                          <button
                            onClick={() => handleOpenEdit(student)}
                            title="แก้ไขประวัตินักศึกษา"
                            className="p-1.5 hover:bg-indigo-50 rounded-lg text-slate-500 hover:text-indigo-600 transition-colors"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`คุณต้องการลบข้อมูลประวัติของ ${student.fullName} หรือไม่?`)) {
                                onDeleteStudent(student.id);
                              }
                            }}
                            title="ลบรายชื่อนักศึกษา"
                            className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-500 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <span className="text-4xs text-slate-300 italic">มุมมองข้อมูล</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 font-medium">
                    ไม่พบข้อมูลประวัตินักศึกษาที่สอดคล้องกับพารามิเตอร์การกรอง
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* HIGH FIDELITY ADM MODAL (ADD & EDIT) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-150 flex items-center justify-between bg-slate-50">
              <div>
                <dt className="text-lg font-bold text-slate-800">
                  {editingStudent ? 'แก้ไขประวัติและจุดฝึกงาน' : 'เพิ่มประวัตินักเรียน/นักศึกษาใหม่'}
                </dt>
                <p className="text-xs text-slate-400 mt-0.5">ส่วนประวัติทวิภาคีและสัญญาค้ำประกันสถานประกอบการ</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-slate-150 hover:bg-slate-200 transition-colors rounded-lg text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Section 1: ประวัตินักเรียน */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-widest border-b border-indigo-50 pb-2">
                  1. ข้อมูลประวัตินักศึกษา
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  
                  {/* Student ID */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">รหัสนักเรียน/นักศึกษา *</label>
                    <input
                      type="text"
                      required
                      disabled={!!editingStudent}
                      placeholder="เช่น 66301230001"
                      value={formId}
                      onChange={e => setFormId(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 lg:disabled:bg-slate-50"
                    />
                  </div>

                  {/* FullName */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">ชื่อ - นามสกุล *</label>
                    <input
                      type="text"
                      required
                      placeholder="ชื่อจริง นามสกุล"
                      value={formFullName}
                      onChange={e => setFormFullName(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
                    />
                  </div>

                  {/* Level */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">ระดับชั้นการรักษาการศึกษา *</label>
                    <select
                      value={formLevel}
                      onChange={e => setFormLevel(e.target.value as 'ปวช.3' | 'ปวส.2')}
                      className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    >
                      <option value="ปวช.3">ปวช.3 (ประกาศนียบัตรวิชาชีพ ปี 3)</option>
                      <option value="ปวส.2">ปวส.2 (ประกาศนียบัตรวิชาชีพชั้นสูง ปี 2)</option>
                    </select>
                  </div>

                  {/* Department */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">แผนกวิชา *</label>
                    <select
                      value={formDepartment}
                      onChange={e => setFormDepartment(e.target.value)}
                      className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    >
                      {initialDepartments.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  {/* Major */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">สาขาวิชา *</label>
                    <select
                      value={formMajor}
                      onChange={e => setFormMajor(e.target.value)}
                      className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    >
                      {initialMajors.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: ข้อมูลสัญญาสถานฝึกงาน */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-widest border-b border-emerald-50 pb-2">
                  2. ข้อมูลการฝึกประสบการณ์และการฝึกงาน
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Academic Year */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">ปีการศึกษา</label>
                    <input
                      type="text"
                      value={formAcademicYear}
                      onChange={e => setFormAcademicYear(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  {/* Semester */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">ภาคเรียน</label>
                    <select
                      value={formSemester}
                      onChange={e => setFormSemester(e.target.value as '1' | '2')}
                      className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    >
                      <option value="1">ภาคเรียนที่ 1</option>
                      <option value="2">ภาคเรียนที่ 2</option>
                    </select>
                  </div>

                  {/* Start Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">วันที่เริ่มต้นการฝึก</label>
                    <input
                      type="date"
                      value={formStartDate}
                      onChange={e => setFormStartDate(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  {/* End Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">วันที่สิ้นสุดฝึกงาน</label>
                    <input
                      type="date"
                      value={formEndDate}
                      onChange={e => setFormEndDate(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Company Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">ชื่อสถานประกอบการ *</label>
                    <input
                      type="text"
                      required
                      placeholder="เช่น บริษัท ยานยนต์พาร์ท จำกัด"
                      value={formCompanyName}
                      onChange={e => setFormCompanyName(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  {/* Company Location */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">ตำแหน่งที่ตั้ง/ที่อยู่สถานประกอบการ</label>
                    <input
                      type="text"
                      placeholder="เช่น เขตหนองจอก กรุงเทพฯ"
                      value={formCompanyLocation}
                      onChange={e => setFormCompanyLocation(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Contact Number */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">เบอร์โทรศัพท์ติดต่อ</label>
                    <input
                      type="text"
                      placeholder="เช่น 02-123-4567"
                      value={formPhone}
                      onChange={e => setFormPhone(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  {/* Coordinator */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">ผู้ประสานงาน / พี่เลี้ยงฝึกงาน</label>
                    <input
                      type="text"
                      placeholder="ชื่อ-นามสกุลผู้ดูแล"
                      value={formCoordinator}
                      onChange={e => setFormCoordinator(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">อีเมลสถานประกอบการ</label>
                    <input
                      type="email"
                      placeholder="ชื่อ@company.com"
                      value={formEmail}
                      onChange={e => setFormEmail(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>
              </div>

              {editingStudent && editingStudent.monthlyIncomes.length > 0 && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                  <dt className="text-xs font-bold text-slate-600 flex items-center gap-1">
                    <Info className="h-3.5 w-3.5 text-indigo-500" />
                    หมายเหตุด้านการเงิน
                  </dt>
                  <dd className="text-3xs text-slate-400 mt-1">
                    ผู้เรียนมีบันทึกบัญชีรายได้ทั้งหมดแล้วเป็นจำนวน {editingStudent.monthlyIncomes.length} เดือน จะถูกเชื่อมโยงสถิติคงเดิมหลังบันทึก
                  </dd>
                </div>
              )}

              {/* Action Buttons */}
              <div className="border-t border-slate-150 pt-4 flex items-center justify-end gap-3 bg-slate-50/50 -mx-6 -mb-6 p-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-white hover:bg-slate-100 border border-slate-250 text-slate-700 font-medium text-xs px-4 py-2.5 rounded-xl transition-all"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-5 py-2.5 rounded-xl shadow-sm transition-all"
                >
                  บันทึกข้อมูลทวิภาคี
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
