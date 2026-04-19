import { ExamSet, Question } from "../types";

interface Props {
  examSet: ExamSet;
  showAnswers?: boolean;
}

export default function ExamPaper({ examSet, showAnswers = false }: Props) {
  const mcQuestions = examSet.questions.filter(q => q.type === 'multiple-choice');
  const essayQuestions = examSet.questions.filter(q => q.type === 'essay');

  return (
    <div className="exam-page relative bg-white text-black" id={`exam-content-${examSet.id}`}>
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex justify-between items-start mb-4 text-[10pt] uppercase font-bold">
           <div className="text-left">
              <p>PHÒNG GD&ĐT HUYỆN/QUẬN..................</p>
              <p>Trường Tiểu Học..................</p>
           </div>
           <div className="text-right">
              <p>Khối lớp: {examSet.grade}</p>
              <p>Mã đề: {examSet.id.slice(-4).toUpperCase()}</p>
           </div>
        </div>
        
        <div className="space-y-1 mb-4">
          <h1 className="text-lg font-bold uppercase leading-tight">
            {examSet.term} - NĂM HỌC {examSet.year}
          </h1>
          <h2 className="text-base font-bold uppercase">
             MÔN: {examSet.subject} - LỚP {examSet.grade}
          </h2>
          <p className="italic text-[10pt] font-normal">Thời gian làm bài: {examSet.timeLimit} phút</p>
        </div>

        <div className="flex gap-4 justify-center items-center text-[11pt] font-bold border-y border-black py-2 mb-6">
           <div className="flex-1 text-left">Họ và tên: ...........................................................</div>
           <div className="w-24 text-left">Lớp: {examSet.grade} ....</div>
        </div>
      </div>

      {/* Score Box */}
      <div className="grid grid-cols-4 border border-black mb-8 text-[11pt]">
        <div className="col-span-1 border-r border-black p-3 text-center">
          <p className="font-bold border-b border-black pb-1 mb-2 uppercase">Điểm</p>
          <div className="h-10"></div>
        </div>
        <div className="col-span-3 p-3">
          <p className="font-bold italic">Nhận xét của thầy (cô) giáo:</p>
          <div className="space-y-2 mt-2">
            <div className="border-b border-dotted border-black h-4 w-full opacity-30"></div>
            <div className="border-b border-dotted border-black h-4 w-full opacity-30"></div>
          </div>
        </div>
      </div>

      {/* Part I: Multiple Choice */}
      {mcQuestions.length > 0 && (
        <div className="mb-6">
          <h2 className="font-bold uppercase mb-4 text-base">I. PHẦN TRẮC NGHIỆM: Khoanh vào chữ cái trước kết quả đúng:</h2>
          <div className="space-y-6">
            {mcQuestions.map((q, idx) => (
              <div key={q.id} className="question">
                <p className="mb-2 font-medium">
                  <span className="font-bold">Câu {idx + 1}:</span> {q.content}
                </p>
                
                {/* Visual rendering for shapes if any description exists */}
                {(q as any).imageDescription && (
                   <div className="my-4 flex flex-col items-center justify-center p-6 border border-slate-100 rounded-xl bg-slate-50/50">
                      {/* Simple SVG Generator for Elementary Shapes */}
                      <div className="mb-2">
                         {((desc: string) => {
                            const lowDesc = desc.toLowerCase();
                            if (lowDesc.includes('tam giác')) {
                               return (
                                  <svg width="120" height="100" viewBox="0 0 120 100" className="stroke-black fill-transparent stroke-2">
                                     <path d="M 60 10 L 110 90 L 10 90 Z" />
                                     <text x="55" y="8" className="text-[10px] italic">A</text>
                                     <text x="5" y="95" className="text-[10px] italic">B</text>
                                     <text x="112" y="95" className="text-[10px] italic">C</text>
                                  </svg>
                               );
                            }
                            if (lowDesc.includes('hình vuông') || lowDesc.includes('hình chữ nhật')) {
                               return (
                                  <svg width="120" height="100" viewBox="0 0 120 100" className="stroke-black fill-transparent stroke-2">
                                     <rect x="20" y="20" width="80" height="60" />
                                     <text x="15" y="18" className="text-[10px] italic">A</text>
                                     <text x="102" y="18" className="text-[10px] italic">B</text>
                                     <text x="102" y="88" className="text-[10px] italic">C</text>
                                     <text x="15" y="88" className="text-[10px] italic">D</text>
                                  </svg>
                               );
                            }
                            if (lowDesc.includes('hình tròn')) {
                               return (
                                  <svg width="120" height="100" viewBox="0 0 120 100" className="stroke-black fill-transparent stroke-2">
                                     <circle cx="60" cy="50" r="40" />
                                     <line x1="60" y1="50" x2="60" y2="10" strokeDasharray="4" />
                                     <text x="62" y="55" className="text-[10px] italic">O</text>
                                     <text x="62" y="25" className="text-[10px] italic font-bold">r</text>
                                  </svg>
                               );
                            }
                            if (lowDesc.includes('đồng hồ')) {
                               return (
                                  <svg width="100" height="100" viewBox="0 0 100 100" className="stroke-black fill-transparent stroke-2">
                                     <circle cx="50" cy="50" r="45" />
                                     <line x1="50" y1="50" x2="50" y2="20" stroke="black" strokeWidth="3" /> {/* Hour hand at 12 */}
                                     <line x1="50" y1="50" x2="80" y2="50" stroke="black" strokeWidth="2" /> {/* Minute hand at 3 */}
                                     {[...Array(12)].map((_, i) => {
                                        const ang = (i * 30 * Math.PI) / 180;
                                        return <line key={i} x1={50 + 40 * Math.sin(ang)} y1={50 - 40 * Math.cos(ang)} x2={50 + 45 * Math.sin(ang)} y2={50 - 45 * Math.cos(ang)} stroke="black" strokeWidth="1" />
                                     })}
                                  </svg>
                               );
                            }
                            return <div className="text-4xl">📚</div>;
                         })((q as any).imageDescription)}
                      </div>
                      <div className="text-center italic text-xs text-slate-500 max-w-xs">
                        {(q as any).imageDescription}
                      </div>
                   </div>
                )}

                <div className="grid grid-cols-2 gap-y-2 pl-4">
                  {q.options?.map((opt, oIdx) => (
                    <div key={oIdx}>
                      <span className="font-bold">{String.fromCharCode(65 + oIdx)}.</span> {opt}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Part II: Essay */}
      {essayQuestions.length > 0 && (
        <div className="mb-6">
          <h2 className="font-bold uppercase mb-4 text-base">II. PHẦN TỰ LUẬN:</h2>
          <div className="space-y-8">
            {essayQuestions.map((q, idx) => (
              <div key={q.id} className="question">
                <p className="mb-4 font-medium">
                  <span className="font-bold">Câu {idx + 1 + mcQuestions.length}:</span> {q.content}
                </p>
                <div className="space-y-4 pl-4">
                   <div className="border-b border-dotted border-black h-4 w-full"></div>
                   <div className="border-b border-dotted border-black h-4 w-full"></div>
                   <div className="border-b border-dotted border-black h-4 w-full"></div>
                   <div className="border-b border-dotted border-black h-4 w-full"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Answer Key (Optional/New Page if printed separately) */}
      {showAnswers && (
        <div className="mt-16 pt-8 border-t-2 border-dashed border-slate-300 break-before-page">
          <h2 className="font-bold uppercase mb-4 text-lg text-center underline">ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM</h2>
          <div className="whitespace-pre-wrap text-sm leading-relaxed p-4 bg-slate-50 rounded">
            {examSet.answerKey}
          </div>
        </div>
      )}
      
      {/* Footer Decoration */}
      <div className="mt-12 text-center italic text-xs opacity-50">
        --- Chúc em làm bài tốt! ---
      </div>
    </div>
  );
}
