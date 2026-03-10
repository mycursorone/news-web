
export interface CaseChapter {
  title: string;
  content: string;
}

export interface CaseSubPage {
  title: string;
  content: string; // 保持兼容性，作为文章摘要
  sections?: CaseChapter[]; // 文章内部的 7 个章节
  icon: string;
  tags?: string[];
}

export interface RelatedProduct {
  name: string;
  model: string;
  image: string;
  description: string;
}

export interface RelatedCase {
  client: string;
  title: string;
  image: string;
  content?: string;
  sections?: CaseChapter[]; // 增加章节支持，克隆解决方案设计
}

export interface SolutionSection {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  bgColor: string;
  accentColor: string;
  features: string[];
  details?: {
    pages: CaseSubPage[];
    specs: { label: string; value: string }[];
    relatedProducts: RelatedProduct[];
    relatedCases: RelatedCase[];
  };
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
