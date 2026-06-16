import React, { useState, useEffect } from 'react';
import { Student, MonthlyIncome, AuthSession } from './types';
import { initialStudents } from './seedData';
import { DashboardView } from './components/DashboardView';
import { StudentSearchView } from './components/StudentSearchView';
import { IncomeFormView } from './components/IncomeFormView';
import { ReportsView } from './components/ReportsView';
import { LoginModal } from './components/LoginModal';
import { LayoutDashboard, Users, Landmark, FileBarChart, LogIn, LogOut, GraduationCap, Menu, X } from 'lucide-react';

export default function App() {
  // 1. Students list state with local storage persistence
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('WIL_INCOME_STUDENTS');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing saved students, falling back to initial data', e);
      }
    }
    return initialStudents;
  });

  // Save to persistence on change
  useEffect(() => {
    localStorage.setItem('WIL_INCOME_STUDENTS', JSON.stringify(students));
  }, [students]);

  // 2. Active Session state (role-based login)
  const [session, setSession] = useState<AuthSession>(() => {
    const saved = localStorage.getItem('WIL_INCOME_SESSION');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing session, falling back to logged-out state');
      }
    }
    return { role: null, studentId: null };
  });

  useEffect(() => {
    localStorage.setItem('WIL_INCOME_SESSION', JSON.stringify(session));
  }, [session]);

  // UI state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'search' | 'income' | 'reports'>('dashboard');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<Student | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Derive current student name if logged in as student
  const currentUserDetail = React.useMemo(() => {
    if (session.role === 'user' && session.studentId) {
      return students.find(s => s.id === session.studentId) || null;
    }
    return null;
  }, [session, students]);

  // 3. Database operations
  // ADD student
  const handleAddStudent = (newStudent: Student) => {
    setStudents(prev => [newStudent, ...prev]);
    alert(`เพิ่มรหัสผู้เรียน ${newStudent.fullName} เข้าสู่ระบบฝึกงานสำเร็จแล้ว`);
  };

  // EDIT student biography
  const handleEditStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
    // If reports view was displaying this student, sync it
    if (selectedStudentForReport?.id === updatedStudent.id) {
      setSelectedStudentForReport(updatedStudent);
    }
    alert(`อัปเดตข้อมูลผู้เรียน ${updatedStudent.fullName} สำเร็จ`);
  };

  // DELETE student
  const handleDeleteStudent = (studentId: string) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
    // Reset report selection if deleted
    if (selectedStudentForReport?.id === studentId) {
      setSelectedStudentForReport(null);
    }
    // Logout if student deleted themselves
    if (session.role === 'user' && session.studentId === studentId) {
      setSession({ role: null, studentId: null });
    }
  };

  // UPDATE monthly incomes sheet
  const handleUpdateMonthlyIncomes = (studentId: string, incomesList: MonthlyIncome[]) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const updated = { ...s, monthlyIncomes: incomesList };
        // Sync detail modal too
        if (selectedStudentForReport?.id === studentId) {
          setSelectedStudentForReport(updated);
        }
        return updated;
      }
      return s;
    }));
  };

  // Login handler
  const handleLoginSuccess = (role: 'admin' | 'user', studentId: string | null) => {
    setSession({ role, studentId });
    if (role === 'user' && studentId) {
      // Automatically navigate student to income records page
      setActiveTab('income');
    } else {
      setActiveTab('dashboard');
    }
  };

  // Logout handler
  const handleLogout = () => {
    setSession({ role: null, studentId: null });
    setActiveTab('dashboard');
    setSelectedStudentForReport(null);
  };

  // Triggered when clicking "View Report" from search directory
  const handleSelectStudentForReport = (student: Student) => {
    setSelectedStudentForReport(student);
    setActiveTab('reports');
  };

  // Check if current session can manage all records
  const isAdmin = session.role === 'admin';

  if (!session.role) {
    return (
      <LoginModal
        isOpen={true}
        onClose={() => {}}
        students={students}
        onLoginSuccess={handleLoginSuccess}
        isForceLogin={true}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans" id="applet-root">
      
      {/* Top Header Navbar */}
      <header className="sticky top-0 bg-indigo-900 text-white border-b border-indigo-950 z-40 print:hidden shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Left side: School logo brand */}
            <div className="flex items-center gap-3">
              <div className="bg-white/10 p-2 rounded text-white border border-white/15">
                <GraduationCap className="h-5 w-5 text-indigo-300" />
              </div>
              <div>
                <h1 className="text-xs sm:text-sm font-extrabold text-white tracking-tight leading-4 uppercase">
                  VOCATIONAL INTERNSHIP
                </h1>
                <p className="text-[9px] text-indigo-300 font-bold uppercase tracking-widest block mt-0.5">
                  Income Tracker System
                </p>
              </div>
            </div>

            {/* Middle Nav Links (Desktop) */}
            <nav className="hidden md:flex space-x-1.5 p-1 bg-indigo-950/50 border border-indigo-850/40 rounded">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded transition-all
                  ${activeTab === 'dashboard' 
                    ? 'bg-white text-indigo-950 shadow-sm' 
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'}`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                แดชบอร์ดสรุปผล
              </button>
              <button
                onClick={() => setActiveTab('search')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded transition-all
                  ${activeTab === 'search' 
                    ? 'bg-white text-indigo-950 shadow-sm' 
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'}`}
              >
                <Users className="h-3.5 w-3.5" />
                รายชื่อนักศึกษา
              </button>
              <button
                onClick={() => setActiveTab('income')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded transition-all
                  ${activeTab === 'income' 
                    ? 'bg-white text-indigo-950 shadow-sm' 
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'}`}
              >
                <Landmark className="h-3.5 w-3.5" />
                กรอกรายได้
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded transition-all
                  ${activeTab === 'reports' 
                    ? 'bg-white text-indigo-950 shadow-sm' 
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'}`}
              >
                <FileBarChart className="h-3.5 w-3.5" />
                รายงานและส่งออก
              </button>
            </nav>

            {/* Right side authentication panel (Desktop) */}
            <div className="hidden md:flex items-center gap-3">
              {session.role ? (
                /* Authenticated */
                <div className="flex items-center gap-2.5">
                  <div className="text-right">
                    <span className="text-[8px] text-indigo-300 font-bold block uppercase tracking-widest">บทบาทปัจจุบัน</span>
                    <span className="text-xs font-bold text-white">
                      {session.role === 'admin' ? 'Admin (ผู้ดูแลระบบ)' : currentUserDetail?.fullName}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="ออกจากระบบ"
                    className="p-2 rounded bg-white/10 hover:bg-rose-600/20 border border-white/20 text-indigo-200 hover:text-white transition-all"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                /* Anonymous observer mode */
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded flex items-center gap-2 shadow-sm transition-all"
                >
                  <LogIn className="h-4 w-4" />
                  เข้าสู่ระบบ
                </button>
              )}
            </div>

            {/* Mobile Action Controls */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="text-2xs font-bold bg-white/10 text-white border border-white/20 px-2.5 py-1.5 rounded flex items-center gap-1"
                title="เข้าสู่ระบบ"
              >
                <LogIn className="h-3 w-3" />
                {session.role ? 'สลับสิทธิ์' : 'ล็อกอิน'}
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 border border-white/20 rounded text-white"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-indigo-950 bg-indigo-950 px-4 py-3 space-y-1.5">
            <button
              onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-bold rounded text-left
                ${activeTab === 'dashboard' ? 'bg-white text-indigo-950' : 'text-indigo-200'}`}
            >
              <LayoutDashboard className="h-4 w-4" />
              แดชบอร์ดสรุปผล
            </button>
            <button
              onClick={() => { setActiveTab('search'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-bold rounded text-left
                ${activeTab === 'search' ? 'bg-white text-indigo-950' : 'text-indigo-200'}`}
            >
              <Users className="h-4 w-4" />
              รายชื่อนักศึกษา
            </button>
            <button
              onClick={() => { setActiveTab('income');  setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-bold rounded text-left
                ${activeTab === 'income' ? 'bg-white text-indigo-950' : 'text-indigo-200'}`}
            >
              <Landmark className="h-4 w-4" />
              กรอกรายได้
            </button>
            <button
              onClick={() => { setActiveTab('reports'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-bold rounded-lg text-left
                ${activeTab === 'reports' ? 'bg-white text-indigo-950' : 'text-indigo-200'}`}
            >
              <FileBarChart className="h-4 w-4" />
              รายงานและส่งออก
            </button>
            {session.role && (
              <button
                onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold rounded text-left text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                ออกจากระบบ ({session.role === 'admin' ? 'Admin' : 'นักศึกษา'})
              </button>
            )}
          </div>
        )}
      </header>

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 print:py-0 print:px-0">
        
        {/* Tab Router Switch */}
        {activeTab === 'dashboard' && (
          <DashboardView students={students} />
        )}

        {activeTab === 'search' && (
          <StudentSearchView
            students={students}
            onAddStudent={handleAddStudent}
            onEditStudent={handleEditStudent}
            onDeleteStudent={handleDeleteStudent}
            isAdmin={isAdmin}
            onSelectStudentForReport={handleSelectStudentForReport}
          />
        )}

        {activeTab === 'income' && (
          <IncomeFormView
            students={students}
            onUpdateMonthlyIncomes={handleUpdateMonthlyIncomes}
            currentUserStudentId={session.studentId}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            students={students}
            selectedStudent={selectedStudentForReport}
            onSelectStudent={setSelectedStudentForReport}
          />
        )}

      </main>

      {/* Web Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs mt-12 print:hidden border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 space-y-1.5">
          <p className="font-semibold text-slate-300">
            ระบบงานศูนย์ส่งเสริมอาชีวศึกษาทวิภาคีจำกัดกลุ่มวิเคราะห์รายได้และสวัสดิการผู้เรียน
          </p>
          <p className="text-4xs text-slate-500 font-mono">
            © 2026 Dual Vocational Internship Tracker. Developed for the vocational department. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Login Credentials Dialog Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        students={students}
        onLoginSuccess={handleLoginSuccess}
      />

    </div>
  );
}
