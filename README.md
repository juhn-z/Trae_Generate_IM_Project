# 智能即时通讯平台

一款功能完善的即时通讯平台，为用户提供安全、高效的在线沟通解决方案。

## 🚀 功能特性

### 👤 用户认证
- 用户注册和登录
- JWT Token 认证
- 角色权限控制（管理员/普通用户）

### 📇 通讯录管理
- 好友列表展示
- 搜索和添加好友
- 好友申请处理（接受/拒绝）
- 删除好友功能

### 💬 即时通讯
- **一对一私聊**：实时消息传递
- **群组聊天**：多人在线讨论
- **@提及功能**：在群聊中@指定成员
- 消息实时更新（轮询机制）
- 聊天记录保存

### 👑 管理员功能
- 用户管理（查看、删除）
- 消息监控（查看所有用户消息）
- 通讯记录管理

## 🛠️ 技术栈

### 前端
- **框架**：Next.js 14 (App Router)
- **UI**：React 18
- **样式**：TailwindCSS
- **状态管理**：Zustand
- **图标**：Lucide React

### 后端
- **框架**：Next.js API Routes
- **认证**：JWT (JSON Web Tokens)
- **密码加密**：bcryptjs

### 数据库
- **数据库**：PostgreSQL
- **ORM**：Prisma

## 📦 安装步骤

### 1. 克隆项目
```bash
cd demo
```

### 2. 安装依赖
```bash
npm install
```

### 3. 配置环境变量
创建 `.env` 文件，配置以下变量：

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/im_chat?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
```

### 4. 初始化数据库
```bash
npx prisma generate
npx prisma db push
```

### 5. 创建管理员账号
在数据库中手动插入管理员用户：

```sql
INSERT INTO users (username, password, role)
VALUES ('admin', '$2a$10$yourhashedpassword', 'admin');
```

生成密码哈希：
```bash
node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('yourpassword', 10));"
```

### 6. 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:3000

## 🎨 设计规范

### 主题色彩
- **主色调**：深蓝色 (#1a1a2e)
- **强调色**：活力青 (#16c79a)
- **背景色**：白色/深灰（支持深色模式）

### 字体
- **标题**：Inter Bold
- **正文**：Inter Regular
- **代码/数据**：JetBrains Mono

### 动画效果
- 页面切换：淡入淡出
- 按钮交互：hover 缩放
- 消息气泡：滑入动画
- 列表加载：交错式淡入

## 📁 项目结构

```
demo/
├── app/                    # Next.js App Router
│   ├── (main)/            # 主应用路由组
│   │   ├── contacts/      # 通讯录页面
│   │   ├── chat/          # 聊天页面
│   │   ├── groups/        # 群组页面
│   │   └── admin/         # 管理员面板
│   ├── api/               # API 路由
│   │   ├── auth/          # 认证接口
│   │   ├── contacts/      # 通讯录接口
│   │   ├── messages/      # 消息接口
│   │   ├── groups/        # 群组接口
│   │   └── admin/         # 管理员接口
│   ├── login/             # 登录页面
│   └── register/         # 注册页面
├── components/            # React 组件
│   ├── ui/               # 基础UI组件
│   ├── layout/           # 布局组件
│   ├── chat/             # 聊天相关组件
│   ├── contacts/         # 通讯录组件
│   └── admin/            # 管理组件
├── lib/                  # 工具库
│   ├── prisma.ts         # Prisma 客户端
│   └── auth.ts           # 认证工具
├── prisma/               # 数据库配置
│   └── schema.prisma     # 数据模型
└── public/               # 静态资源
```

## 🔐 角色权限

### 普通用户
- ✅ 注册和登录
- ✅ 管理通讯录（添加/删除好友）
- ✅ 一对一私聊
- ✅ 群组聊天
- ✅ @功能
- ❌ 无法访问管理员面板

### 管理员
- ✅ 普通用户所有权限
- ✅ 查看所有用户信息
- ✅ 查看所有用户消息记录
- ✅ 删除用户
- ✅ 系统管理功能

## 📝 使用指南

### 注册新账号
1. 访问登录页面
2. 点击"还没有账号？立即注册"
3. 填写用户名和密码
4. 点击注册按钮
5. 自动跳转到主界面

### 添加好友
1. 进入"通讯录"页面
2. 在搜索框中输入用户名
3. 点击"添加好友"按钮
4. 等待对方接受申请
5. 好友添加成功

### 开始聊天
1. 进入"聊天"页面
2. 选择好友
3. 在消息框中输入内容
4. 点击发送按钮
5. 消息实时显示

### 创建群聊
1. 进入"群组"页面
2. 点击"创建群组"按钮
3. 输入群组名称
4. 选择群组成员
5. 点击创建

### @功能使用
1. 在群聊中输入 @
2. 选择要@的成员
3. 继续输入消息内容
4. 发送消息
5. 被@成员会看到特殊标记

## 🔧 开发命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 代码检查
npm run lint
```

## 📚 API 文档

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户
- `POST /api/auth/logout` - 用户注销

### 通讯录接口
- `GET /api/contacts` - 获取好友列表
- `POST /api/contacts/request` - 发送好友申请
- `GET /api/contacts/requests` - 获取待处理申请
- `PUT /api/contacts/request/[id]` - 处理好友申请
- `DELETE /api/contacts/[friendId]` - 删除好友
- `GET /api/contacts/search?q=xxx` - 搜索用户

### 消息接口
- `GET /api/messages/[userId]` - 获取聊天记录
- `POST /api/messages` - 发送消息

### 群组接口
- `GET /api/groups` - 获取群组列表
- `POST /api/groups` - 创建群组
- `GET /api/groups/[groupId]/messages` - 获取群消息
- `POST /api/groups/[groupId]/messages` - 发送群消息
- `GET /api/groups/[groupId]/members` - 获取群成员

### 管理员接口
- `GET /api/admin/users` - 获取所有用户
- `DELETE /api/admin/users/[userId]` - 删除用户
- `GET /api/admin/messages/[userId]` - 获取用户消息

## 🎯 后续优化建议

1. **实时通讯**：使用 WebSocket 替代轮询
2. **消息加密**：端到端加密
3. **文件传输**：支持图片、文件发送
4. **消息提醒**：声音和桌面通知
5. **已读状态**：显示消息已读/未读
6. **表情包**：集成表情包系统
7. **消息撤回**：支持撤回消息
8. **搜索功能**：全局搜索消息和用户

## 📄 许可证

MIT License

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📞 联系方式

如有问题，请提交 Issue。
