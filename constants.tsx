
import { User, ProjectInfo } from './types';

export const INITIAL_USERS: User[] = [
  { id: 1, name: 'Dante', color: '#ff6b6b', avatarType: 'bear', isInitialized: false },
  { id: 2, name: 'R-Star', color: '#4ecdc4', avatarType: 'cat', isInitialized: false },
  { id: 3, name: 'Z-Project', color: '#ffe66d', avatarType: 'frog', isInitialized: false },
  { id: 4, name: 'Moon', color: '#a29bfe', avatarType: 'bear', isInitialized: false },
  { id: 5, name: 'Sunny', color: '#fab1a0', avatarType: 'cat', isInitialized: false },
  { id: 6, name: 'Ghost', color: '#81ecec', avatarType: 'frog', isInitialized: false },
  { id: 7, name: 'Pixel', color: '#fd79a8', avatarType: 'bear', isInitialized: false },
  { id: 8, name: 'Vibe', color: '#55efc4', avatarType: 'cat', isInitialized: false },
  { id: 9, name: 'Cyber', color: '#74b9ff', avatarType: 'frog', isInitialized: false },
  { id: 10, name: 'Art', color: '#ffeaa7', avatarType: 'bear', isInitialized: false },
];

export const DEFAULT_PROJECT: ProjectInfo = {
  title: 'VISUAL MATRIX SCALING',
  description: 'Standardized vision system for manufacturing.',
  valuation: '10M / High Potential',
  cycle: '3 Months',
  targetAudience: 'Small Factories',
  pricing: '$5,000 / Site',
  deliveryTime: '2 Weeks',
  roi: '300% / Year',
  status: 'ACTIVE PROJECT'
};

export const I18N = {
  CN: {
    title: '个人公司日记',
    tagline: '单人公司 · 成长追踪',
    search: '搜索记忆...',
    status: '身份: 独立开发者',
    activeProject: '当前项目',
    logProgress: '记录今日进展',
    loadMore: '加载更多数据',
    remaining: '剩余',
    roadmap: '路线图足迹',
    login: '登录',
    password: '密码',
    initAccount: '初始化账户',
    uploadAvatar: '上传头像',
    save: '保存',
    cancel: '取消',
    publish: '发布',
    discard: '舍弃',
    edit: '编辑',
    delete: '删除',
    comments: '评论',
    addComment: '添加评论...',
    reply: '回复',
    visitor: '访客',
    noRecords: '未找到记录',
    projectManager: '项目管理',
    editProject: '编辑项目信息',
    projectFields: {
      title: '公司/项目名称',
      valuation: '公司/项目估值、商业前景',
      cycle: '项目落地周期',
      targetAudience: '客户定位/用户群体',
      pricing: '产品定价/收费标准',
      deliveryTime: '发货周期',
      roi: '投资产出比'
    }
  },
  EN: {
    title: 'OPC DIARY',
    tagline: 'ONE PERSON COMPANY · GROWTH TRACKER',
    search: 'SEARCH MEMORIES...',
    status: 'Status: Solo Operator',
    activeProject: 'ACTIVE PROJECT',
    logProgress: "Log Today's Progress",
    loadMore: 'LOAD MORE DATA',
    remaining: 'REMAINING',
    roadmap: 'Roadmap Footprints',
    login: 'Login',
    password: 'Password',
    initAccount: 'Initialize Account',
    uploadAvatar: 'Upload Avatar',
    save: 'Save',
    cancel: 'Cancel',
    publish: 'Publish',
    discard: 'Discard',
    edit: 'Edit',
    delete: 'Delete',
    comments: 'Comments',
    addComment: 'Add a comment...',
    reply: 'Reply',
    visitor: 'Visitor',
    noRecords: 'No records found',
    projectManager: 'Project Manager',
    editProject: 'Edit Project Info',
    projectFields: {
      title: 'Company/Project Name',
      valuation: 'Valuation / Prospect',
      cycle: 'Deployment Cycle',
      targetAudience: 'Target Audience',
      pricing: 'Pricing / Fees',
      deliveryTime: 'Delivery Time',
      roi: 'ROI'
    }
  }
};
