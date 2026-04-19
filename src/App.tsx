/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, 
  Settings2, 
  Plus, 
  Minus, 
  Download, 
  Image as ImageIcon, 
  Search, 
  Sparkles, 
  FileText, 
  Trash2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Subject, Grade, Term, ExamConfig, ExamSet } from './types';
import { generateExams } from './services/geminiService';
import ExamPaper from './components/ExamPaper';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const SUBJECTS: Subject[] = ['Toán', 'Tiếng Việt', 'Tiếng Anh', 'Tự nhiên & Xã hội', 'Đạo đức', 'Khoa học', 'Lịch sử & Địa lý'];
const GRADES: Grade[] = [1, 2, 3, 4, 5];
const TERMS: Term[] = ['Giữa HK1', 'Cuối HK1', 'Giữa HK2', 'Cuối HK2'];
const YEARS = ['2025-2026', '2026-2027', '2027-2028', '2028-2029', '2029-2030'];

export default function App() {
  const [config, setConfig] = useState<ExamConfig>({
    grade: 1,
    subject: 'Toán',
    term: 'Cuối HK2',
    year: '2025-2026',
    mcCount: 8,
    essayCount: 4,
    setCount: 3,
    difficulty: 'Trung bình',
    referImages: []
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [examSets, setExamSets] = useState<ExamSet[]>([]);
  const [currentSetIdx, setCurrentSetIdx] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result;
        if (typeof result === 'string') {
          setConfig(prev => ({
            ...prev,
            referImages: [...prev.referImages, result]
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx: number) => {
    setConfig(prev => ({
      ...prev,
      referImages: prev.referImages.filter((_, i) => i !== idx)
    }));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setExamSets([]);
    try {
      const results = await generateExams(config);
      setExamSets(results);
      setCurrentSetIdx(0);
    } catch (error) {
      console.error(error);
      alert("Đã có lỗi xảy ra khi tạo đề. Vui lòng thử lại.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadPDF = async () => {
    const element = document.getElementById(`exam-content-${examSets[currentSetIdx].id}`);
    if (!element) return;

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    
    // Download answers too if visible or as second page
    if (showAnswers) {
      pdf.addPage();
      const answerElement = element.querySelector('.break-before-page');
      if (answerElement) {
        // Simple text for answer key if complex rendering fails
         pdf.setFontSize(16);
         pdf.text("ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM", pdfWidth / 2, 20, { align: 'center' });
         pdf.setFontSize(12);
         const splitText = pdf.splitTextToSize(examSets[currentSetIdx].answerKey, pdfWidth - 40);
         pdf.text(splitText, 20, 35);
      }
    }

    pdf.save(`${examSets[currentSetIdx].title}_Lớp${config.grade}_${config.term}.pdf`);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-bg-app text-text-main font-sans">
      {/* Header component from theme */}
      <header className="h-[60px] bg-white border-b border-border-subtle flex items-center justify-between px-6 flex-shrink-0 z-50">
        <div className="flex items-center gap-2 text-primary font-extrabold text-xl">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
          <span>EduGen VN</span>
        </div>
        <div className="flex items-center gap-5">
          <span className="text-xs font-semibold text-text-muted">Cấp học: Tiểu học - Kết nối tri thức</span>
          <div className="w-8 h-8 rounded-full bg-slate-200 border border-border-subtle overflow-hidden">
            <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary">
              <GraduationCap size={16} />
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Config */}
        <aside className="w-[320px] bg-white border-r border-border-subtle overflow-y-auto p-5 pb-10 flex flex-col gap-5 scrollbar-thin flex-shrink-0">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-text-muted">Khối lớp & Môn học</label>
            <div className="grid grid-cols-2 gap-2">
              <select 
                className="bg-white border border-border-subtle rounded-md py-2 px-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                value={config.grade}
                onChange={e => setConfig({...config, grade: parseInt(e.target.value) as Grade})}
              >
                {GRADES.map(g => <option key={g} value={g}>Lớp {g}</option>)}
              </select>
              <select 
                className="bg-white border border-border-subtle rounded-md py-2 px-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                value={config.subject}
                onChange={e => setConfig({...config, subject: e.target.value as Subject})}
              >
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-text-muted">Năm học & Kỳ thi</label>
            <div className="space-y-2">
              <select 
                className="w-full bg-white border border-border-subtle rounded-md py-2 px-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                value={config.year}
                onChange={e => setConfig({...config, year: e.target.value})}
              >
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                {TERMS.map(t => (
                  <button
                    key={t}
                    onClick={() => setConfig({...config, term: t})}
                    className={`py-1.5 px-2 rounded-md border text-[10px] uppercase font-bold transition-all ${config.term === t ? 'bg-primary border-primary text-white' : 'bg-white border-border-subtle text-text-muted hover:border-slate-300'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-text-muted">Cấu trúc đề câu hỏi</label>
            <div className="grid grid-cols-2 gap-2">
               <div className="relative">
                 <input 
                   type="number" 
                   value={config.mcCount}
                   onChange={e => setConfig({...config, mcCount: parseInt(e.target.value) || 0})}
                   className="w-full bg-white border border-border-subtle rounded-md py-2 px-3 text-sm outline-none pr-8"
                   placeholder="Trắc nghiệm"
                 />
                 <span className="absolute right-2 top-2 text-[10px] text-text-muted font-bold">TN</span>
               </div>
               <div className="relative">
                 <input 
                   type="number" 
                   value={config.essayCount}
                   onChange={e => setConfig({...config, essayCount: parseInt(e.target.value) || 0})}
                   className="w-full bg-white border border-border-subtle rounded-md py-2 px-3 text-sm outline-none pr-8"
                   placeholder="Tự luận"
                 />
                 <span className="absolute right-2 top-2 text-[10px] text-text-muted font-bold">TL</span>
               </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-text-muted">Tham khảo đề mẫu (OCR AI)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border-subtle rounded-md p-4 text-center text-xs text-text-muted hover:bg-slate-50 cursor-pointer transition-all"
            >
               {config.referImages.length > 0 ? `${config.referImages.length} ảnh đã chọn` : "Kéo ảnh đề mẫu vào đây"}
               <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
            </div>
            {config.referImages.length > 0 && (
              <div className="flex gap-1 overflow-x-auto py-1">
                {config.referImages.map((img, idx) => (
                  <div key={idx} className="relative w-8 h-8 flex-shrink-0 border border-border-subtle rounded">
                    <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <button onClick={() => removeImage(idx)} className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm text-red-500"><Trash2 size={8} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold uppercase text-text-muted">Số lượng mã đề (Max 20)</label>
              <span className="text-primary font-bold text-xs">{config.setCount}</span>
            </div>
            <input 
              type="range" min="1" max="20" value={config.setCount} 
              onChange={e => setConfig({...config, setCount: parseInt(e.target.value)})}
              className="w-full accent-primary h-1 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>

          <button 
            disabled={isGenerating}
            onClick={handleGenerate}
            className={`w-full py-3 rounded-md flex items-center justify-center gap-2 font-bold text-white transition-all text-sm ${isGenerating ? 'bg-slate-400' : 'bg-primary hover:opacity-90'}`}
          >
            {isGenerating ? <Loader2 className="animate-spin size={16}" /> : <Sparkles size={16} />}
            BẮT ĐẦU TẠO ĐỀ THI (AI)
          </button>
        </aside>

        {/* Main Content - Preview Area */}
        <main className="flex-1 bg-preview-bg overflow-y-auto p-6 relative">
          <AnimatePresence mode="wait">
            {examSets.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex items-center justify-center">
                <div className="bg-white p-8 rounded-lg shadow-xl text-center max-w-md">
                   <div className="bg-primary-light w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                      <FileText size={32} />
                   </div>
                   <h2 className="text-xl font-bold mb-2">Hệ Thống Đã Sẵn Sàng</h2>
                   <p className="text-sm text-text-muted mb-6">Vui lòng thiết lập thông số bên trái để AI tự động biên soạn đề thi chuẩn giáo dục Việt Nam.</p>
                   <div className="grid grid-cols-2 gap-3 text-left">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted"><CheckCircle2 size={12} className="text-green-500" /> CHUẨN A4</div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted"><CheckCircle2 size={12} className="text-green-500" /> TẢI .PDF</div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted"><CheckCircle2 size={12} className="text-green-500" /> CÓ ĐÁP ÁN</div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted"><CheckCircle2 size={12} className="text-green-500" /> KẾT NỐI TRI THỨC</div>
                   </div>
                </div>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
                {/* Minimal Control Bar */}
                <div className="w-[210mm] flex items-center justify-between mb-4 px-2">
                   <div className="flex items-center gap-1">
                      <button onClick={() => setCurrentSetIdx(prev => Math.max(0, prev - 1))} disabled={currentSetIdx === 0} className="p-1.5 bg-white rounded border border-border-subtle disabled:opacity-30"><ChevronLeft size={16} /></button>
                      <span className="px-3 py-1 bg-white rounded border border-border-subtle text-xs font-bold whitespace-nowrap">Đề {currentSetIdx + 1} / {examSets.length}</span>
                      <button onClick={() => setCurrentSetIdx(prev => Math.min(examSets.length - 1, prev + 1))} disabled={currentSetIdx === examSets.length - 1} className="p-1.5 bg-white rounded border border-border-subtle disabled:opacity-30"><ChevronRight size={16} /></button>
                   </div>
                   
                   <div className="flex items-center gap-2">
                      <button onClick={() => setShowAnswers(!showAnswers)} className={`px-4 py-1.5 rounded-md text-xs font-bold border transition-all ${showAnswers ? 'bg-indigo-100 border-indigo-200 text-indigo-700' : 'bg-white border-border-subtle text-text-muted'}`}>
                        {showAnswers ? 'ẨN ĐÁP ÁN' : 'XEM ĐÁP ÁN'}
                      </button>
                      <button onClick={downloadPDF} className="px-4 py-1.5 bg-emerald-500 text-white rounded-md text-xs font-bold hover:bg-emerald-600 transition-all">
                        TẢI ĐỀ THI (.PDF)
                      </button>
                   </div>
                </div>

                <div className="pb-10">
                  <ExamPaper examSet={examSets[currentSetIdx]} showAnswers={showAnswers} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {isGenerating && (
            <div className="absolute inset-0 z-50 bg-white/60 backdrop-blur-sm flex items-center justify-center">
               <div className="bg-white p-6 rounded-lg shadow-2xl flex items-center gap-4">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <span className="font-bold text-sm">AI Đang Thiết Kế Đề Thi...</span>
               </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
