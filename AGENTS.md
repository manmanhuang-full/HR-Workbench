# HR 个人工作台 - 需求拆解文档

## 产品概述

- **产品类型**: HR 个人工作台 / 效率工具
- **场景类型**: <scene_type>prototype-app</scene_type>
- **目标用户**: 单人使用的 HR 从业者，需要系统化管理日常工作流程、知识、待办、考勤和常用模板
- **核心价值**: 将 HR 日常工作的五大核心模块（流程 SOP、QA 知识库、待办、考勤、模板）整合于一个本地化工作台，数据全部保存在本地浏览器中，开箱即用，适合长时间高强度工作
- **界面语言**: 中文（繁体表述需求，界面用简体中文）
- **主题偏好**: user_specified（日系无印风：简约干净、适度留白、自然米白/灰/木质色调、无印良品质感）
- **导航模式**: 路径导航
- **导航布局**: Sidebar（左侧导航栏 + 右侧内容区 + 顶部全局搜索栏）

---

## 页面结构总览

| 页面名称 | 文件名 | 路由 | 页面类型 | 入口来源 |
|---------|-------|------|---------|---------|
| 工作流程（SOP 中心） | `SopPage.tsx` | `/sop` | 一级 | 导航 |
| 流程详情页 | `SopDetailPage.tsx` | `/sop/:id` | 二级 | 工作流程页 → 列表项点击 |
| 工作 QA（知识库） | `QaPage.tsx` | `/qa` | 一级 | 导航 |
| 待办事项 | `TodoPage.tsx` | `/todo` | 一级 | 导航 |
| 考勤管理 | `AttendancePage.tsx` | `/attendance` | 一级 | 导航 |
| 罐头模板 | `TemplatePage.tsx` | `/template` | 一级 | 导航 |
| 模板详情/填充页 | `TemplateDetailPage.tsx` | `/template/:id` | 二级 | 罐头模板页 → 列表项点击 |

> **说明**：共 7 个页面（5 个一级 + 2 个二级）。工作流程和罐头模板因为有"列表 → 详情/编辑"的强任务流，各拆一个二级详情页；QA、待办、考勤均为单页内完成所有操作。

---

## 页面布局建议

### 全局布局
- **布局模式**: 经典 Sidebar + Main 双栏布局，顶部全局搜索条横跨内容区上方
- **视觉重心**: 内容区为主，导航栏克制（窄边、低对比度），搜索栏始终可见便于跨模块检索
- **内容密度**: 高信息密度，日系无印风留白克制但不拥挤，适合长时间工作使用

### 各页面布局建议

- **工作流程页（/sop）**: 主从布局 — 左侧分类标签 + 流程卡片列表，右侧选中流程预览/快速操作；点击卡片进入详情页
  - 视觉重心: 流程卡片列表（用户日常查阅入口）
  - 结果承载区: 右侧预览区 / 详情页时间轴；初始态显示预置流程的空状态引导

- **流程详情页（/sop/:id）**: 单栏纵向流式布局 — 顶部流程信息 + 下方时间轴步骤展开
  - 视觉重心: 时间轴（核心信息载体）
  - 结果承载区: 时间轴步骤区，每步可展开操作说明、文件清单、踩坑提醒

- **工作 QA 页（/qa）**: 左右分栏 — 左侧分类树 + 搜索框，右侧 QA 列表（可展开详情）
  - 视觉重心: QA 列表 + 展开详情
  - 结果承载区: 右侧列表区，支持展开/收起、收藏标记；初始态显示预置 QA + 空状态引导

- **待办事项页（/todo）**: 顶部工具栏 + 主内容区切换视图
  - 布局模式: 上下分区（工具栏在上，视图区在下）
  - 视觉重心: 任务列表/日历视图
  - 视图切换: 列表视图（默认）、日历视图、按员工视图
  - 结果承载区: 任务列表/日历网格；逾期任务自动标红；初始态显示空状态引导

- **考勤管理页（/attendance）**: 顶部概览卡片 + 中部快捷操作 + 底部月度统计表
  - 布局模式: 上下分区（概览 → 快捷入口 → 明细表格）
  - 视觉重心: 当月概览数据 + 月度统计表
  - 结果承载区: 月度统计表 + 异常提醒区；初始态显示空状态引导 + 快捷录入入口

- **罐头模板页（/template）**: 左右分栏 — 左侧分类 + 搜索，右侧模板卡片网格
  - 视觉重心: 模板卡片网格（用户快速定位模板）
  - 结果承载区: 模板卡片网格，支持收藏标记；初始态显示预置模板 + 空状态引导

- **模板详情/填充页（/template/:id）**: 左右分栏 — 左侧变量填表单，右侧实时预览生成结果
  - 布局模式: 左右分栏（输入在左、预览在右，桌面端并列便于对照）
  - 视觉重心: 预览区（用户确认生成结果）
  - 结果承载区: 右侧预览面板，支持一键复制、导出；初始态显示模板原文 + 变量占位高亮

---

## 导航配置

- **导航布局**: Sidebar（左侧固定）
- **顶部**: 全局搜索栏（跨模块搜索：流程、QA、待办、模板）
- **导航项**（仅一级页面）:

| 导航文字 | 路由 | 图标 |
|---------|------|------|
| 工作流程 | `/sop` | GitBranch / Workflow |
| 工作 QA | `/qa` | HelpCircle / BookOpen |
| 待办事项 | `/todo` | CheckSquare / ListTodo |
| 考勤管理 | `/attendance` | Calendar / Clock |
| 罐头模板 | `/template` | FileText / LayoutTemplate |

---

## 数据来源声明

| 数据/操作 | 来源类型 | 实现要求 | mock 兜底 |
|---|---|---|---|
| 工作流程（SOP）数据 | local-persist | localStorage key=`__hr_workbench_sopList`，JSON 数组存储，支持增删改查 | 初始预置 3 条通用 HR 流程示例（入职、离职、招聘面试），source='mock' |
| 工作 QA 数据 | local-persist | localStorage key=`__hr_workbench_qaList`，JSON 数组存储，支持增删改查 + 收藏 | 初始预置 5-8 条常见 HR 问题示例，source='mock' |
| 待办事项数据 | local-persist | localStorage key=`__hr_workbench_todoList`，JSON 数组存储，支持增删改查 + 状态流转 | 无（空状态引导用户添加，或从流程生成） |
| 考勤数据 | local-persist | localStorage key=`__hr_workbench_attendance`，JSON 数组按日期存储每日记录 | 无（空状态引导用户录入） |
| 罐头模板数据 | local-persist | localStorage key=`__hr_workbench_templateList`，JSON 数组存储，支持增删改查 + 收藏 | 初始预置 5 个通用 HR 模板（入职欢迎信、离职证明、在职证明、面试邀请邮件、节假日通知），source='mock' |
| 模板生成历史记录 | local-persist | localStorage key=`__hr_workbench_templateHistory`，JSON 数组存储生成记录 | 无 |
| 全局搜索 | local-persist | 前端全量遍历 localStorage 中流程/QA/待办/模板数据，关键词匹配标题和内容字段 | 无（纯前端搜索） |
| 模板变量识别与填充 | demo-mock | 前端正则匹配 `{{变量名}}` 模式，动态生成表单并替换 | ✅ 本身就是前端规则逻辑，无需外部依赖 |
| 一键复制生成文本 | import-export | `navigator.clipboard.writeText` 复制到剪贴板 | 无 |
| 导出生成文本 | import-export | `Blob` + `URL.createObjectURL` + `a.click` 触发 .txt 下载 | 无 |

> **说明**：本项目所有核心数据均为 `local-persist` 类型，用户明确要求"所有数据手动录入，使用浏览器本地存储保存"。预置示例数据标记 `source: 'mock'`，仅作为初始引导，用户可自行编辑删除。

---

## 功能列表

### 全局功能

- **全局搜索**
  - 触发: 顶部搜索栏输入关键词
  - 交互: 实时搜索（输入 300ms 防抖），下拉展示分模块结果（流程/QA/待办/模板），点击跳转对应页面并定位
  - 提交: 前端遍历四个模块 localStorage 数据做关键词匹配（标题 + 内容字段）
  - 反馈: 搜索结果高亮关键词，无结果时显示"未找到相关内容"
  - 数据契约: 搜索结果统一结构 `{ type: 'sop'|'qa'|'todo'|'template', id, title, snippet }`

---

### 页面: 工作流程（/sop）

- **页面目标**: 管理和查阅 HR 标准化流程（SOP），支持按分类浏览、搜索、编辑
- **功能点**:

  - **流程分类筛选**
    - 触发: 左侧分类标签点击（招聘类/入职类/离职类/调动类/考勤类/其他）
    - 交互: 点击切换分类，右侧列表实时过滤
    - 反馈: 当前分类高亮，列表平滑过渡

  - **新建/编辑流程**
    - 触发: 顶部"新建流程"按钮 / 卡片右上角"编辑"操作
    - 交互: 弹出 Dialog 表单，含流程名称、分类、步骤列表（可增删排序步骤，每步含操作说明、所需文件、注意事项、踩坑提醒）
    - 提交: 写入 `__hr_workbench_sopList`
    - 反馈: toast 成功提示 + 列表刷新 + 关闭 Dialog
    - 数据契约: `ISop { id, title, category, steps: ISopStep[], createdAt, updatedAt }`

  - **删除流程**
    - 触发: 卡片操作菜单"删除"
    - 交互: 二次确认 Dialog
    - 提交: 从 localStorage 移除对应记录
    - 反馈: toast "已删除" + 列表更新

  - **一鍵生成待辦任務**
    - 触发: 流程卡片/详情页"生成待办"按钮
    - 交互: 弹出确认框，展示将生成的任务列表（每步一个任务），可调整截止日期
    - 提交: 批量写入 `__hr_workbench_todoList`，每条任务关联流程 ID 和步骤名
    - 反馈: toast "已生成 X 条待办任务" + 跳转待办页可选
    - 数据契约: 生成的待办含 `relatedSopId`、`relatedSopStep` 字段

  - **空状态引导**
    - 展示: 某分类下无流程时，显示插画 + "还没有流程，点击新建第一条"引导按钮
    - 交互: 引导按钮直接唤起新建 Dialog

---

### 页面: 流程详情（/sop/:id）

- **页面目标**: 可视化展示单条流程的完整步骤和细节
- **功能点**:

  - **流程步骤时间轴展示**
    - 展示: 纵向时间轴，每步为一个节点，包含步骤序号、标题、状态指示
    - 交互: 点击步骤展开详情（操作说明、所需文件列表、注意事项、踩坑提醒）
    - 视觉: 木质色调连接线 + 米白底卡片，符合无印风格

  - **单步生成待办**
    - 触发: 步骤详情内"添加为待办"按钮
    - 交互: 弹小表单填截止日期和优先级
    - 提交: 写入待办列表，关联当前步骤
    - 反馈: toast "已添加到待办"

  - **编辑流程**
    - 触发: 顶部"编辑"按钮
    - 交互: 跳转或唤起编辑 Dialog（与列表页复用）

---

### 页面: 工作 QA（/qa）

- **页面目标**: HR 知识库检索与管理，支持分类浏览、搜索、收藏
- **功能点**:

  - **分类筛选 + 搜索**
    - 触发: 左侧分类标签点击 / 顶部搜索框输入
    - 交互: 分类 + 搜索联合过滤，右侧列表实时更新
    - 反馈: 当前分类高亮，结果数显示

  - **QA 展开/收起详情**
    - 触发: 点击 QA 卡片标题行
    - 交互: 平滑展开详情区，展示标准答案、政策引用、关联模板链接、最后更新时间
    - 视觉: 展开动画克制，使用高度过渡

  - **新建/编辑 QA**
    - 触发: 顶部"新建问题"按钮 / 卡片"编辑"操作
    - 交互: Dialog 表单，含问题标题、分类、标准答案（多行文本）、政策引用、关联模板（下拉选择）
    - 提交: 写入 `__hr_workbench_qaList`
    - 反馈: toast 成功 + 列表刷新
    - 数据契约: `IQa { id, title, category, answer, policyRef, relatedTemplateId, isFavorite, isHot, updatedAt }`

  - **收藏 / 热门置頂**
    - 触发: 卡片上的星标图标点击
    - 交互: 切换 `isFavorite` 状态
    - 提交: 更新 localStorage
    - 反馈: 图标填充变化 + toast 提示
    - 热门问题: `isHot=true` 的 QA 始终在列表顶部展示，带"热门"标签

  - **跳转到关联模板**
    - 触发: 详情区内的关联模板链接点击
    - 交互: 新开/跳转至罐头模板详情页对应模板

---

### 页面: 待办事项（/todo）

- **页面目标**: 管理 HR 日常待办任务，支持多视图查看和状态流转
- **功能点**:

  - **新建任务**
    - 触发: 顶部"新建任务"按钮
    - 交互: Dialog 表单，字段：标题、优先级（高/中/低）、截止日期、关联员工姓名、关联流程节点（选填）
    - 提交: 写入 `__hr_workbench_todoList`，状态默认为"待处理"
    - 反馈: toast "任务已创建" + 列表刷新
    - 数据契约: `ITodo { id, title, priority: 'high'|'mid'|'low', dueDate, employeeName, relatedSopId?, relatedSopStep?, status: 'pending'|'inProgress'|'done'|'overdue', createdAt }`

  - **视图切换**
    - 触发: 顶部视图切换 Tab（列表视图 / 日历视图 / 按员工视图）
    - 交互: 点击切换主内容区展示模式
    - 列表视图: 按状态/优先级分组的任务列表
    - 日历视图: 月视图日历，任务标注在对应日期格内
    - 按员工视图: 以员工姓名分组的任务列表

  - **状态流转（标记完成/进行中）**
    - 触发: 任务卡片上的状态切换按钮 / 复选框
    - 交互: 点击切换状态（待处理 → 进行中 → 已完成），可回退
    - 提交: 更新 `status` 字段到 localStorage
    - 反馈: 卡片视觉状态变化 + 轻量 toast

  - **逾期自动标红**
    - 逻辑: 页面加载时遍历任务，`dueDate < 今天 && status !== 'done'` 的任务自动标记为 `overdue`
    - 展示: 逾期任务卡片红色左边框 + 红色日期文字 + "逾期"标签
    - 数据: 逾期状态动态计算，也可持久化到 `status` 字段

  - **编辑/删除任务**
    - 触发: 任务卡片操作菜单
    - 交互: 编辑唤起 Dialog 预填数据；删除需二次确认
    - 反馈: toast 提示 + 列表更新

---

### 页面: 考勤管理（/attendance）

- **页面目标**: 手动录入和管理考勤数据，查看月度统计
- **功能点**:

  - **当月出勤概览**
    - 展示: 4 个统计卡片 — 出勤天数、请假时长（小时/天）、加班时长、迟到次数
    - 数据: 从当月考勤记录聚合计算
    - 视觉: 无印风简约数字卡片，木质细边

  - **快捷录入入口**
    - 触发: 三个快捷按钮 — "记录请假"、"记录加班"、"记录补卡"
    - 交互: 点击弹出对应类型的录入 Dialog
    - 提交: 写入 `__hr_workbench_attendance` 对应日期记录
    - 反馈: toast 成功 + 概览数据刷新
    - 数据契约: `IAttendanceRecord { id, date, type: 'attend'|'leave'|'overtime'|'late'|'missing', duration?, reason?, remark, createdAt }`

  - **考勤异常提醒**
    - 展示: 页面顶部异常提醒条，列出漏打卡、待审批等异常项
    - 逻辑: 标记为 `missing` 类型或 `pending` 状态的记录
    - 交互: 点击异常项可快速处理（补卡/修改）

  - **月度统计表格 + 历史月份切换**
    - 展示: 按日期排列的当月考勤明细表，含日期、类型、时长、备注
    - 交互: 顶部月份选择器切换历史月份；支持每日记录的编辑/删除
    - 反馈: 切换月份数据平滑过渡

  - **手动添加每日考勤记录**
    - 触发: 表格上方"添加记录"按钮
    - 交互: Dialog 选择日期、类型、填时长和备注
    - 提交: 写入 localStorage
    - 反馈: toast + 表格刷新

---

### 页面: 罐头模板（/template）

- **页面目标**: 管理 HR 常用模板，支持分类浏览、搜索、收藏
- **功能点**:

  - **分类筛选 + 搜索**
    - 触发: 左侧分类点击（通知公告类/函件文書類/面試/溝通話術類/制度文件類/會議/培訓類） + 顶部搜索
    - 交互: 联合过滤，右侧模板卡片网格实时更新
    - 反馈: 当前分类高亮，结果数显示

  - **模板收藏**
    - 触发: 卡片右上角星标点击
    - 交互: 切换收藏状态
    - 提交: 更新 `isFavorite` 到 localStorage
    - 反馈: 图标填充变化

  - **新建/编辑模板**
    - 触发: "新建模板"按钮 / 卡片"编辑"操作
    - 交互: Dialog 表单，含模板名称、分类、内容（支持 `{{变量名}}` 语法的多行文本编辑器）
    - 提交: 写入 `__hr_workbench_templateList`
    - 反馈: toast 成功 + 列表刷新
    - 数据契约: `ITemplate { id, title, category, content, variables: string[], isFavorite, createdAt, updatedAt }`

  - **跳转到模板填充页**
    - 触发: 点击模板卡片主区域 / "使用模板"按钮
    - 交互: 跳转 `/template/:id` 填充页

---

### 页面: 模板详情/填充（/template/:id）

- **页面目标**: 识别模板变量，用户填入后生成最终文本并支持复制/导出
- **功能点**:

  - **变量自动识别 + 动态表单生成**
    - 逻辑: 解析模板内容中正则 `{{([^}]+)}}` 匹配的变量名，去重后在左侧生成对应输入框
    - 展示: 变量表单按出现顺序排列，输入框带变量名标签
    - 初始: 变量输入框为空，右侧预览显示模板原文 + 变量高亮占位

  - **实时预览生成结果**
    - 触发: 左侧变量表单输入（实时/防抖）
    - 交互: 右侧预览区实时替换变量为输入值，未填写的变量保留高亮占位提示
    - 反馈: 填充文字颜色区分（如木质色调），便于核对

  - **一键复制**
    - 触发: 预览区顶部"复制"按钮
    - 交互: 调用 `navigator.clipboard.writeText` 复制生成后的完整文本
    - 反馈: toast "已复制到剪贴板"
    - 同时写入生成历史记录

  - **导出生成文本**
    - 触发: "导出"按钮
    - 交互: 生成 .txt 文件触发下载（Blob + a.click）
    - 反馈: 浏览器下载提示

  - **生成历史记录**
    - 展示: 页面下方/抽屉展示该模板的历史生成记录列表（时间 + 变量摘要）
    - 交互: 点击历史记录可恢复当时的变量填充值
    - 数据: 存于 `__hr_workbench_templateHistory`，含 `templateId`、`variables`、`generatedAt`

---

## 数据共享配置

| 存储键名 | 数据说明 | 使用页面 |
|---------|---------|---------|
| `__hr_workbench_sopList` | 流程 SOP 列表，类型 `ISop[]` | 工作流程页、流程详情页、待办事项页（生成待办时引用） |
| `__hr_workbench_qaList` | QA 知识库列表，类型 `IQa[]` | 工作 QA 页、全局搜索 |
| `__hr_workbench_todoList` | 待办任务列表，类型 `ITodo[]` | 待办事项页、工作流程页（生成待办时写入） |
| `__hr_workbench_attendance` | 考勤记录列表，类型 `IAttendanceRecord[]` | 考勤管理页 |
| `__hr_workbench_templateList` | 罐头模板列表，类型 `ITemplate[]` | 罐头模板页、模板详情页、工作 QA 页（关联模板跳转） |
| `__hr_workbench_templateHistory` | 模板生成历史，类型 `ITemplateHistory[]` | 模板详情页 |

```ts
interface ISopStep {
  /** 步骤序号 */
  order: number;
  /** 步骤标题 */
  title: string;
  /** 操作说明 */
  description: string;
  /** 所需文件列表 */
  requiredFiles: string[];
  /** 注意事项 */
  attention: string;
  /** 常见踩坑提醒 */
  pitfalls: string;
}

interface ISop {
  id: string;
  /** 流程名称 */
  title: string;
  /** 分类: 招聘类/入职类/离职类/调动类/考勤类/其他 */
  category: string;
  /** 步骤列表 */
  steps: ISopStep[];
  /** 数据来源标识，预置数据为 'mock' */
  source?: string;
  createdAt: string;
  updatedAt: string;
}

interface IQa {
  id: string;
  /** 问题标题 */
  title: string;
  /** 分类: 薪酬福利/考勤制度/招聘入职/员工关系/绩效培训 */
  category: string;
  /** 标准答案 */
  answer: string;
  /** 相关政策/制度引用 */
  policyRef: string;
  /** 关联模板 ID */
  relatedTemplateId?: string;
  /** 是否收藏 */
  isFavorite: boolean;
  /** 是否热门（置顶） */
  isHot: boolean;
  source?: string;
  updatedAt: string;
}

interface ITodo {
  id: string;
  /** 任务标题 */
  title: string;
  /** 优先级 */
  priority: 'high' | 'mid' | 'low';
  /** 截止日期 (YYYY-MM-DD) */
  dueDate: string;
  /** 关联员工姓名 */
  employeeName?: string;
  /** 关联流程 ID */
  relatedSopId?: string;
  /** 关联流程节点名 */
  relatedSopStep?: string;
  /** 状态 */
  status: 'pending' | 'inProgress' | 'done' | 'overdue';
  createdAt: string;
}

interface IAttendanceRecord {
  id: string;
  /** 日期 (YYYY-MM-DD) */
  date: string;
  /** 类型: 出勤/请假/加班/迟到/漏打卡 */
  type: 'attend' | 'leave' | 'overtime' | 'late' | 'missing';
  /** 时长（小时） */
  duration?: number;
  /** 原因 */
  reason?: string;
  /** 备注 */
  remark?: string;
  createdAt: string;
}

interface ITemplate {
  id: string;
  /** 模板名称 */
  title: string;
  /** 分类: 通知公告类/函件文书类/面试沟通话术类/制度文件类/会议培训类 */
  category: string;
  /** 模板内容，含 {{变量名}} 占位符 */
  content: string;
  /** 提取出的变量名列表（冗余存储，便于展示） */
  variables: string[];
  /** 是否收藏 */
  isFavorite: boolean;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

interface ITemplateHistory {
  id: string;
  /** 对应模板 ID */
  templateId: string;
  /** 填充的变量键值对 */
  variables: Record<string, string>;
  /** 生成的最终文本（冗余存储，便于回溯） */
  generatedContent: string;
  generatedAt: string;
}

-------

<scene_type>prototype-app</scene_type>

# UI 设计指南

## 1. 设计推导依据

- **参考意图**: Free Direction —— 无参考材料，按用户描述的日系无印风与 HR 工作台语义自主设计
- **核心情绪 / 应用类型**: 高密度个人 HR 效率工作台，温润克制、久看不累，像一张整理好的原木办公桌
- **独特记忆点**: 暖米白纸感基底 + 浅胡桃木色主交互 + 细线分隔与时间轴节点，整体呈现「无印文具收纳盒」式的秩序感

## 2. Art Direction

- **方向名**: 无印纸感工作台
- **Design Style**: Muji 极简 + Warm Natural 暖自然 —— 适配 HR 长时间办公场景，低刺激、高信息密度、温润不冷
- **DNA 参数**: 圆角 subtle（rounded-md）/ 阴影 subtle（shadow-sm）/ 间距 compact-to-standard（gap-3~4, p-4~6）/ 字体方向 几何无衬线、中文清晰易读 / 装饰手法 细线分隔、圆点节点、极微纸纹底
- **应用类型**: Tool —— 左侧导航 + 右侧内容区的经典工作台布局

## 3. Color System

**色彩关系**: 暖米白纸底 + 浅胡桃木色主交互 + 同色系浅米灰反馈底 + 深墨灰文字，整体低饱和暖调
**配色设计理由**: primary 浅胡桃木色承载主按钮、当前导航与关键状态，温润不刺眼；bg 暖米白模拟纸张质感，降低长时间使用的视觉疲劳；accent 用更浅的米灰承接 hover 与选中，保持画面安静；border 用暖灰细线替代冷硬分割
**主色推导**: 从无印良品的木质收纳与纸品意象出发，选取低饱和浅棕木色作为 primary，与 HR 工作的「人」「日常」「整理」语义吻合，避免常见 SaaS 蓝的冷感
**使用比例**: 65% 中性（米白+暖灰）/ 28% 辅助（浅米色块与卡片层次）/ 7% primary（木色主交互）；primary 仅用于主按钮、激活导航、时间轴节点与少量关键标识，不铺满 tab、icon、边框、链接

| 角色 | CSS 变量 | Tailwind Class | HSL 值 | 设计说明 |
|---|---|---|---|---|
| bg | `--background` | `bg-background` | hsl(40 20% 97%) | 暖米白纸感页面背景 |
| card | `--card` | `bg-card` | hsl(0 0% 100%) | 纯白卡片承载表单与列表，与背景微分层 |
| text | `--foreground` | `text-foreground` | hsl(30 8% 18%) | 深墨灰正文，避免纯黑的生硬 |
| textMuted | `--muted-foreground` | `text-muted-foreground` | hsl(30 5% 45%) | 辅助文字与说明，保持可读但弱对比 |
| primary | `--primary` | `bg-primary` / `text-primary` | hsl(25 35% 45%) | 浅胡桃木色主交互，温润识别 |
| primaryForeground | `--primary-foreground` | `text-primary-foreground` | hsl(40 20% 97%) | 主色上的米白文字 |
| accent | `--accent` | `bg-accent` | hsl(35 25% 94%) | hover / 选中 / skeleton 浅米底 |
| accentForeground | `--accent-foreground` | `text-accent-foreground` | hsl(25 35% 35%) | accent 上的深木色文字 |
| border | `--border` | `border-border` | hsl(30 10% 88%) | 暖灰细线分隔，柔和不突兀 |

**语义色提示**:
- 成功（任务完成、审批通过）：bg hsl(120 15% 94%) / border hsl(120 12% 82%) / text hsl(120 20% 30%)，低饱和灰绿，与木色系统一暖调
- 警告（逾期、异常考勤）：bg hsl(35 60% 94%) / border hsl(35 50% 78%) / text hsl(30 70% 35%)，低饱和琥珀，不刺眼但醒目
- 错误（删除、严重逾期）：bg hsl(0 25% 95%) / border hsl(0 20% 82%) / text hsl(0 40% 40%)，暗红土调，与整体色温对齐
- 所有语义色饱和度控制在 20%-60%，与 primary 饱和度（35%）偏差不超过 ±25%

## 4. 字体与节奏

- **font-display**: Noto Sans SC —— 中文清晰、几何感适中，适合高密度工作界面的标题与导航
- **font-body**: Noto Sans SC —— 正文统一使用同一字体族，减少视觉噪音，长时间阅读舒适
- **字号**: H1 text-2xl（页面标题，克制不张扬）；H2 text-lg（卡片标题与模块头）；body text-sm ~ text-base（高密度信息）；muted text-xs。
- **圆角**: 中小（rounded-md）—— 卡片、按钮、输入框统一 6px 圆角，像无印收纳盒的边角，温润不幼稚

## 5. 全局布局契约

- **Reference Layout Use**: 按需求结构推导，左侧导航 + 顶部搜索 + 右侧内容区
- **Page / Section Order**: 工作流程 / 工作 QA / 待办事项 / 考勤管理 / 罐頭模板，与需求文档五大模块 1:1 对齐
- **Standard Content Zone**: 后台工作台 `max-w-[1360px]` + `mx-auto`，适配高密度数据与多卡片并列
- **Shell / Frame Alignment**: 左侧固定导航（宽 240px），顶部通栏搜索，内容区与右侧安全边距对齐，独立滚动
- **Padding & Rhythm**: `px-4 md:px-6 py-6`，卡片内 `p-4`，卡片间距 `gap-4`，保持 4/8px 倍数节奏
- **Full-bleed Zones**: 顶部搜索栏全宽，内部搜索框受内容区约束；无 Hero Banner
- **Local Narrowing**: 流程详情、QA 详情、模板编辑等单条详情页可收窄至 `max-w-3xl`，提升阅读舒适度
- **Overflow Strategy**: 考勤月统计表、日历视图、横向分类 tabs 使用 `overflow-x-auto`；不放大全局 max-w
- **Flexibility Boundary**: 允许移动端导航折叠、卡片内边距与字号微调；不允许切换主色、圆角系统或阴影语言

## 6. 视觉与动效

- **装饰**: 细线分隔 + 圆点节点（时间轴、步骤条）+ 极微纸纹底（可选 1% 噪点）
- **阴影/边界**: 轻 —— 卡片仅 `shadow-sm`，主要靠边界与背景色微差分层，避免厚重投影
- **动效**: 克制 —— hover 背景色过渡 150ms，展开收起 200ms ease-out，列表切换有 100ms 淡入；无弹跳、无夸张位移

## 7. 组件原则

- 按钮、输入、菜单、卡片必须具备 Default / Hover / Active / Focus-visible / Disabled 五态
- Primary 木色按钮仅用于主行动（新建、生成、保存）；次级操作用 outline + border；三级操作用 ghost + accent 底
- 时间轴用木色圆点 + 浅灰竖线，当前步骤实心圆、已完成勾线、待完成空心
- 空状态延续纸感语言：细线图标 + 浅米底 + 温和引导文案，不使用默认插画
- 表格与列表高密度：行高紧凑，用横线分隔而非斑马纹，保持纸面排版感

## 8. Image Direction

- **Image Role**: 无强制图片需求，优先通过排版、木色主交互、细线时间轴与纸感底色建立视觉记忆点
- **Image Art Direction**: 无强制图片需求
- **Image Prompt Keywords**: 无
- **Image Avoidance**: 避免商务人物素材图、通用 HR 插画、渐变科技感配图；如需装饰性图形，使用单色线条图标与几何形状

## 9. Anti-patterns

- **Split personality**: 不同模块各自为政，有的用木色有的用蓝色；全站统一无印纸感视觉系统
- **Phantom tokens**: 编造 shadcn 不存在的 CSS 变量；只使用已定义的 9 个基础 token 与语义色
- **Default SaaS drift**: 回到默认蓝按钮、深阴影卡片、大圆角渐变；用木色 + 米白 + 细线塑造 HR 工作台气质
- **Invisible interaction**: 只做了 hover 状态，忽略 focus-visible；所有可交互元素必须有可见键盘焦点
- **Mono-hue tyranny**: 木色同时用于按钮、tab、icon、边框、链接；primary 只承担 CTA 与激活导航，其余用 accent 和中性色
- **Status color drift**: 错误警告用高饱和正红，与低饱和木色体系格格不入；语义色饱和度与 primary 对齐，用土红/灰绿/琥珀