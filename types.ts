
export interface User {
  id: number;
  name: string;
  color: string;
  avatarType: string;
  password?: string;
  customAvatar?: string;
  isInitialized: boolean;
}

export interface Comment {
  id: number;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface DiaryEntry {
  id: number;
  text: string;
  image: string | null;
  createdAt: string;
  published: boolean;
  comments: Comment[];
}

export interface ProjectInfo {
  title: string;
  description: string;
  valuation: string;     // 公司/项目估值、商业前景
  cycle: string;         // 项目落地周期
  targetAudience: string; // 客户定位/用户群体
  pricing: string;       // 产品定价/收费标准
  deliveryTime: string;   // 发货周期
  roi: string;           // 投资产出比
  status: string;
}

export interface AppState {
  users: User[];
  entries: Record<number, DiaryEntry[]>;
  projects: Record<number, ProjectInfo>;
}
