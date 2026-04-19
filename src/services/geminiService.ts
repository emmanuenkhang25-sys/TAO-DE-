import { GoogleGenAI, Type } from "@google/genai";
import { ExamConfig, ExamSet } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateExams(config: ExamConfig): Promise<ExamSet[]> {
  const prompt = `
    Hãy đóng vai một chuyên gia giáo dục tiểu học tại Việt Nam, am hiểu sâu sắc chương trình "Kết nối tri thức với cuộc sống".
    Tạo ra ${config.setCount} bộ đề thi khác nhau (tối đa 20 bộ nếu yêu cầu) cho:
    - Môn: ${config.subject}
    - Khối: ${config.grade}
    - Kỳ thi: ${config.term}
    - Năm học: ${config.year}
    - Độ khó: ${config.difficulty}
    - Số câu trắc nghiệm: ${config.mcCount}
    - Số câu tự luận: ${config.essayCount}

    Yêu cầu:
    1. Nội dung phải bám sát chương trình "Kết nối tri thức".
    2. Cấu trúc đề thi chuẩn Việt Nam (Phần I: Trắc nghiệm, Phần II: Tự luận).
    3. Ngôn ngữ chính xác, trong sáng, phù hợp trình độ học sinh lớp ${config.grade}.
    4. Đối với môn Toán, hãy mô tả chi tiết các hình vẽ (tam giác, hình vuông, đồng hồ...) nếu cần thiết trong câu hỏi.
    5. Tạo ra đáp án chi tiết cho từng bộ đề.
    ${config.referImages.length > 0 ? 'Dựa trên các hình ảnh đề mẫu đã tải lên để tạo ra các đề tương tự về phong cách và kiến thức.' : ''}

    Hãy sử dụng công cụ tìm kiếm (googleSearch) để cập nhật kiến thức mới nhất và các dạng bài tập phổ biến của năm học ${config.year}.
  `;

  const imageParts = config.referImages.map(img => ({
    inlineData: {
      mimeType: "image/jpeg",
      data: img.split(',')[1] // Remove prefix
    }
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        ...imageParts,
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            timeLimit: { type: Type.NUMBER },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ['multiple-choice', 'essay'] },
                  content: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  answer: { type: Type.STRING },
                  imageDescription: { type: Type.STRING, description: "Mô tả hình ảnh nếu có (VD: Hình tam giác có cạnh 5cm)" }
                },
                required: ['id', 'type', 'content', 'answer']
              }
            },
            answerKey: { type: Type.STRING, description: "Toàn bộ đáp án của bộ đề này dưới dạng văn bản rành mạch" }
          },
          required: ['title', 'timeLimit', 'questions', 'answerKey']
        }
      },
      tools: [
        { googleSearch: {} }
      ],
      toolConfig: { includeServerSideToolInvocations: true }
    }
  });

  const rawData = JSON.parse(response.text || '[]');
  
  return rawData.map((set: any, index: number) => ({
    ...set,
    id: `set-${index}-${Date.now()}`,
    grade: config.grade,
    subject: config.subject,
    term: config.term,
    year: config.year
  }));
}
