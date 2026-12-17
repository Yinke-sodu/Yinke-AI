export const QUESTIONS = [
  {
    key: 'focus',
    title: '如果有一个 AI 助理每天、每周主动帮你做事情，你最希望它替你承担什么？',
    options: [
      '帮我筛选值得关注的信息',
      '帮我制定学习计划并检查进度',
      '帮我发现机会和潜在问题',
      '帮我规划生活、安排日程',
      '帮我分析目标，给出下一步行动建议',
    ],
  },
  {
    key: 'trouble',
    title: '你目前生活中，最容易忽略、拖延或感到困扰的事情是什么？',
    options: [
      '经常不知道行业发生了什么',
      '想学习很多东西，却没有持续行动',
      '缺少规律的复盘和自我管理',
      '容易忘记处理重要事情',
      '有目标，但不知道下一步怎么做',
    ],
  },
  {
    key: 'goal',
    multiple: true,
    title: '6～12 个月，你最希望自己发生什么变化？',
    options: [
      '职业能力提升，获得更好的工作机会',
      '掌握 AI 编程，独立开发产品',
      '建立个人品牌，实现副业收入',
      '提升艺术审美、摄影和音乐能力',
      '拥有更健康、更有秩序的生活',
    ],
  },
];

export const RECOMMENDATIONS = [
  {
    id: 'ai-weekly',
    title: 'AI 行业周报',
    desc: '整理AI产品、Vibe Coding 和设计工程领域的重要动态。',
    content: '帮我整理本周 AI 产品、Vibe Coding 和设计工程领域的重要动态。',
    repeat: '每周',
    frequency: '星期五',
    time: '12:00',
  },
  {
    id: 'ai-weekly-2',
    title: 'AI 行业周报',
    desc: '整理AI产品、Vibe Coding 和设计工程领域的重要动态。',
    content: '帮我整理本周 AI 产品、Vibe Coding 和设计工程领域的重要动态。',
    repeat: '每周',
    frequency: '星期五',
    time: '12:00',
  },
  {
    id: 'tech-growth',
    title: '技术成长计划',
    desc: '根据你的技术目标安排学习内容和实践任务。',
    content: '根据我的技术目标，帮我安排本周的学习内容和实践任务。',
    repeat: '每周',
    frequency: '星期一',
    time: '09:00',
  },
  {
    id: 'growth-review',
    title: '个人成长复盘',
    desc: '回顾目标完成情况，分析进步和待改善的问题。',
    content: '回顾我本周的目标完成情况，分析进步和待改善的问题。',
    repeat: '每周',
    frequency: '星期日',
    time: '20:00',
  },
  {
    id: 'daily-briefing',
    title: '每日信息速览',
    desc: '每天早上汇总值得关注的信息，帮你快速进入状态。',
    content: '帮我汇总今天值得关注的信息，用简洁的要点呈现。',
    repeat: '每天',
    frequency: '每天',
    time: '08:30',
  },
  {
    id: 'reading-notes',
    title: '每周读书笔记',
    desc: '整理本周阅读内容，沉淀成可复用的笔记。',
    content: '帮我整理本周的阅读内容，提炼关键观点并生成笔记。',
    repeat: '每周',
    frequency: '星期六',
    time: '10:00',
  },
  {
    id: 'learning-check',
    title: '学习进度检查',
    desc: '检查学习计划完成情况，给出下一步行动建议。',
    content: '检查我本周的学习计划完成情况，并给出下一步行动建议。',
    repeat: '每周',
    frequency: '星期三',
    time: '21:00',
  },
  {
    id: 'monthly-review',
    title: '月度目标复盘',
    desc: '回顾本月目标进展，梳理下个月的重点。',
    content: '帮我复盘本月目标进展，并梳理下个月的重点。',
    repeat: '每月',
    frequency: '最后一天',
    time: '20:00',
  },
];

export const DEFAULT_TASKS = [];

export const REPEAT_OPTIONS = ['每天', '每周', '每月'];

export const FREQUENCY_OPTIONS = {
  每天: ['每天'],
  每周: ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'],
  每月: ['1 号', '15 号', '最后一天'],
};

export function formatSchedule(task) {
  const when =
    task.repeat === '每天'
      ? '每天'
      : task.repeat === '每周'
        ? `每${task.frequency}`
        : `每月${task.frequency}`;
  return `${when}·${task.time}`;
}
