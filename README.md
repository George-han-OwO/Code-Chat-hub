# ChatBox 应用

一个集成了AI伴学、代码助手和创意交易平台的现代化聊天应用。

## 功能特性

### 🎯 核心功能
- **AI伴学助手** - 砂狼白子AI伴学，提供编程学习支持
- **代码助手** - 实时代码编辑和运行环境
- **创意交易平台** - 用户可以发布和购买创意想法
- **个人资料管理** - 完整的用户信息管理系统

### 💰 虚拟货币系统
- **CODE代币** - 内置虚拟货币系统
- **充值/提现功能** - 支持虚拟货币操作
- **交易记录** - 完整的交易历史追踪

### 🎨 界面设计
- **多主题支持** - 普通模式、夜间模式、极昼模式
- **响应式布局** - 适配各种屏幕尺寸
- **现代化UI** - 美观的用户界面设计

## 技术栈

### 前端
- HTML5, CSS3, JavaScript (ES6+)
- 响应式设计，支持多主题
- 本地存储和会话管理

### 后端
- Node.js + Express.js
- SQLite数据库
- RESTful API设计

### 数据库
- SQLite轻量级数据库
- 完整的数据表结构设计
- 示例数据初始化

## 安装和运行

### 环境要求
- Node.js >= 14.0.0
- npm 或 yarn

### 安装步骤

1. 克隆项目
```bash
git clone <repository-url>
cd chat-box
```

2. 安装依赖
```bash
npm install
```

3. 初始化数据库
```bash
npm run init-db
```

4. 启动应用
```bash
npm start
```

5. 访问应用
打开浏览器访问 `http://localhost:8000`

## 数据库结构

### 主要数据表

#### users (用户表)
- id, username, email, password_hash
- avatar_url, balance, created_at, updated_at

#### ideas (想法表)
- id, user_id, title, content, price
- category, tags, likes_count, comments_count
- is_published, created_at, updated_at

#### comments (评论表)
- id, idea_id, user_id, content
- parent_id, likes_count, created_at

#### likes (点赞表)
- id, idea_id, user_id, created_at

#### transactions (交易记录表)
- id, user_id, type, amount
- description, status, created_at

#### purchases (购买记录表)
- id, buyer_id, idea_id, amount, created_at

## 项目结构

```
chat-box/
├── app.js              # 主应用文件
├── db.js               # 数据库配置和操作
├── init-db.js          # 数据库初始化脚本
├── index.html          # 主页面
├── styles.css          # 样式文件
├── package.json        # 项目配置
├── README.md           # 项目说明
└── images/             # 图片资源
    └── shiroko-ai.png  # AI伴学头像
```

## 开发说明

### 代码规范
- 使用ES6+语法
- 遵循JavaScript最佳实践
- 保持代码可读性和可维护性

### 数据库操作
所有数据库操作通过 `db.js` 中的 `dbOperations` 对象进行，确保数据一致性和安全性。

### 主题系统
支持三种主题模式，通过CSS变量实现主题切换。

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过GitHub Issues联系我们。