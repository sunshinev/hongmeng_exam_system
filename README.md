# 尊界S800 · 鸿蒙智行 考试系统

基于 Vue 3 + Element Plus 的在线考试系统，支持单选、多选、判断三种题型，含错题本持久化功能。

## 技术栈

- **框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **UI组件库**: Element Plus
- **数据**: 独立 JSON 文件（3套试卷，共80题）
- **存储**: localStorage（错题本）

## 快速启动

```bash
cd exam-system
npm install
npm run dev
```

访问 `http://localhost:5173/`

## 项目结构

```
exam-system/
├── src/
│   ├── main.js          # 入口文件，配置 Element Plus
│   ├── App.vue          # 根组件，视图切换
│   ├── style.css        # 全局样式
│   ├── data/
│   │   ├── index.js     # 试卷数据加载入口
│   │   ├── exam1.json   # 尊界S800产品知识（25题/100分）
│   │   ├── exam2.json   # 家充桩交付服务（40题/100分）
│   │   ── exam3.json   # 尊界S800进阶知识（15题/48分）
│   ├── store/
│   │   ├── examStore.js     # 考试状态管理
│   │   └── wrongBookStore.js # 错题本状态管理
│   ├── views/
│   │   ├── ExamHome.vue     # 首页（试卷选择 + 错题本入口）
│   │   ├── ExamPaper.vue    # 答题页（单题卡片式）
│   │   ├── ExamResult.vue   # 结果页（分数 + 错题对比）
│   │   └── WrongBook.vue    # 错题本（回顾 + 重新作答）
│   └── components/
│       └── QuestionCard.vue # 题目卡片（统一处理三种题型）
├── index.html
├── package.json
└── vite.config.js
```

## 功能特性

- **3套独立试卷**：尊界S800产品知识、家充桩交付服务、尊界S800进阶知识
- **三种题型**：单选题、多选题、判断题
- **单题卡片式答题**：左右切换，题号导航点，进度条
- **交卷确认**：显示未答题数量提示
- **结果页**：总分/正确率/错题列表，正确答案对比，解析展示
- **错题本**：localStorage 持久化，按试卷筛选，详情查看，重新作答
- **响应式**：支持桌面和移动端

## 评分规则

- **单选/判断**：选对得满分，选错 0 分
- **多选**：全对才得分（不做部分给分）
