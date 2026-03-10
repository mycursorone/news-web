
import { GoogleGenAI } from "@google/genai";

export const getSolutionAdvice = async (userPrompt: string) => {
  try {
    // Fix: Using process.env.API_KEY directly and initializing new instance per call as per guidelines
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction: `你是一个群晖 (Synology) 产品的专家顾问。
        你的任务是根据用户的需求（家庭使用、中小企业、数据安全、影视爱好者等）推荐合适的群晖解决方案。
        
        常见推荐逻辑：
        - 家庭/初学者：DS224+, DS423+
        - 影视/极客：DS923+, DS1522+
        - 企业/核心存储：DS1821+, DS3622xs+
        - 全闪存：FS 系列
        - 监控：DVA 系列
        
        请用专业、亲切、简洁的语言回答，不要啰嗦，并适当使用 Markdown 格式。`,
        temperature: 0.7,
      },
    });

    // Fix: Use .text property to extract content from the response
    return response.text || "未能生成有效建议。";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "获取 AI 建议时出错，请稍后再试。";
  }
};
