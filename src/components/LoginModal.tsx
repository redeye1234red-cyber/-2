import React, { useState } from 'react';
import { Student } from '../types';
import { UserCheck, Key, ShieldAlert, LogIn, Users, Search } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  onLoginSuccess: (role: 'admin' | 'user', studentId: string | null) => void;
  isForceLogin?: boolean;
}

export function LoginModal({
  isOpen,
  onClose,
  students,
  onLoginSuccess,
  isForceLogin = false
}: LoginModalProps) {
  const [activeTab, setActiveTab] = useState<'admin' | 'student'>('admin');

  // Admin Credentials
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Student Validation
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [studentPasswordId, setStudentPasswordId] = useState(''); // Students verify identity using their own Student ID 

  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    // Exact requirement: "รหัสเข้าระบบadminคือชื่อ admin รหัส admin1234"
    if (adminUsername.trim() === 'admin' && adminPassword === 'admin1234') {
      onLoginSuccess('admin', null);
      onClose();
      // Reset
      setAdminUsername('');
      setAdminPassword('');
    } else {
      setErrorMessage('ชื่อผู้ใช้งานหรือรหัสผ่านผู้ดูแลระบบไม่ถูกต้อง (บัญชี: admin / รหัส: admin1234)');
    }
  };

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!selectedStudentId) {
      setErrorMessage('กรุณาเลือกรายชื่อนักศึกษาจากรายการ');
      return;
    }

    // Students confirm by entering their exact Student ID
    if (studentPasswordId.trim() === selectedStudentId) {
      onLoginSuccess('user', selectedStudentId);
      onClose();
      // Reset
      setStudentPasswordId('');
      setSelectedStudentId('');
    } else {
      setErrorMessage('รหัสนักศึกษาไม่สอดคล้องกับพารามิเตอร์ยืนยันตัวตน กรุณาลองอีกครั้ง');
    }
  };

  const filteredStudents = students.filter(s => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.fullName.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      s.companyName.toLowerCase().includes(q)
    );
  });

  return (
    <div className={isForceLogin ? "fixed inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 flex items-center justify-center p-4 z-50 overflow-y-auto" : "fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-55 z-50"}>
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header Illustration */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-6 text-white text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
            <UserCheck className="h-6 w-6 text-emerald-400" />
          </div>
          <dt className="text-lg font-bold tracking-tight">เข้าสู่ระบบทวิภาคี (Bilingual Login)</dt>
          <p className="text-3xs text-slate-200">ป้อนบทบาทของท่านสิทธิเพื่อกรอกเบี้ยดูแลหรือสลับสถิติวัด</p>
        </div>

        {/* Roles Toggles */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            onClick={() => {
              setActiveTab('admin');
              setErrorMessage('');
            }}
            className={`flex-1 text-center py-3 text-xs font-bold transition-colors border-b-2
              ${activeTab === 'admin' 
                ? 'border-indigo-600 text-indigo-750 font-bold bg-white' 
                : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            ผู้ควบคุมหลัก (Admin)
          </button>
          <button
            onClick={() => {
              setActiveTab('student');
              setErrorMessage('');
            }}
            className={`flex-1 text-center py-3 text-xs font-bold transition-colors border-b-2
              ${activeTab === 'student' 
                ? 'border-indigo-600 text-indigo-750 font-bold bg-white' 
                : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            นักเรียนนักศึกษา (User)
          </button>
        </div>

        {/* Forms area */}
        <div className="p-6">
          
          {errorMessage && (
            <div className="mb-4 bg-rose-50 text-rose-800 border border-rose-250 p-3 rounded-lg text-3xs font-semibold flex items-start gap-1.5 leading-normal">
              <ShieldAlert className="h-4 w-4 text-rose-650 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {activeTab === 'admin' ? (
            /* Admin Login Form */
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">ชื่อบัญชีผู้ดูแลระบบ (Username)</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="ป้อนบัญชี admin"
                    value={adminUsername}
                    onChange={e => setAdminUsername(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-indigo-300"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">รหัสผ่านสำหรับเจ้าหน้าที่ (Password)</label>
                <input
                  type="password"
                  required
                  placeholder="รหัสผ่าน admin1234"
                  value={adminPassword}
                  onChange={e => setAdminPassword(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-indigo-300"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 mt-2 transition-colors"
              >
                <LogIn className="h-4 w-4" />
                ตรวจสอบสิทธิ์ผู้ดูแลระบบ
              </button>
            </form>
          ) : (
            /* Student Login Form */
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">ค้นหาและเลือกรหัสของท่าน</label>
                
                {/* Search input field */}
                <div className="relative mb-2">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-3.5 w-3.5 text-slate-400" />
                  </span>
                  <input
                    type="text"
                    placeholder="พิมพ์ชื่อ, รหัสนักศึกษา หรือบริษัท เพื่อค้นหา..."
                    value={studentSearch}
                    onChange={e => setStudentSearch(e.target.value)}
                    className="w-full text-xs pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-300 focus:bg-white focus:outline-none"
                  />
                  {studentSearch && (
                    <button
                      type="button"
                      onClick={() => setStudentSearch('')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm font-bold text-slate-400 hover:text-slate-600"
                    >
                      ×
                    </button>
                  )}
                </div>

                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full text-xs border border-slate-200 bg-white rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-indigo-300"
                >
                  <option value="">
                    {filteredStudents.length === 0 
                      ? '-- ไม่พบชื่อนักศึกษาที่ค้นหา --' 
                      : '-- กรุณาเลือกบัญชีชื่อของท่าน --'}
                  </option>
                  {filteredStudents.map(s => (
                    <option key={s.id + '-log'} value={s.id}>
                      {s.fullName} ({s.id}) - {s.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">ยืนยันตัวตนด้วย "รหัสประจำตัวนักศึกษา"</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ป้อนรหัส 66301230001"
                  value={studentPasswordId}
                  onChange={e => setStudentPasswordId(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-indigo-300 font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 mt-2 transition-colors"
              >
                <Users className="h-4 w-4" />
                เข้าใช้งานสิทธิ์นักเรียนศึกษา
              </button>
            </form>
          )}

          {/* Cancel button */}
          {!isForceLogin && (
            <button
              type="button"
              onClick={onClose}
              className="w-full border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold py-2 rounded-xl text-xs mt-3 transition-colors"
            >
              ยกเลิก / กลับหน้าหลัก
            </button>
          )}

          {/* Quick tips */}
          <div className="mt-4 pt-3 border-t border-slate-100 text-center text-4xs text-slate-400">
            สิทธิ์ Admin ทดสอบ: <strong className="font-mono">admin</strong> / รหัสผ่าน: <strong className="font-mono">admin1234</strong>
          </div>
        </div>

      </div>
    </div>
  );
}
