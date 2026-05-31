# 密码安全说明

## 🔐 bcrypt 加密原理

### 什么是 bcrypt？

bcrypt 是目前最安全的密码哈希算法之一，它具有以下特点：

1. **单向哈希**：无法从哈希值反推出原始密码
2. **盐值保护**：自动为每个密码添加随机盐，防止彩虹表攻击
3. **自适应**：可通过增加迭代次数来应对更强大的计算能力
4. **防暴力破解**：计算成本高，即使使用 GPU 也难以快速破解

### 为什么 bcrypt 无法解密？

```
原始密码 → bcrypt(单向哈希) → 存储的哈希值
                    ↑
                    |
            ❌ 无法反向

哈希值 → bcrypt(单向哈希) → 新的哈希值
    ↓
  比对
```

bcrypt 使用了**自适应盐值**（adaptive salt），每次加密相同密码都会产生不同的哈希值，这是设计上的安全特性。

## 📝 如何验证密码

虽然无法解密，但可以通过**比对**来验证密码是否正确：

```javascript
const bcrypt = require('bcryptjs');

// 用户输入的密码
const inputPassword = 'admin123';

// 数据库中存储的哈希值
const storedHash = '$2a$10$kXNii/F0ITkT.7zoed8ljOQ53e2JgQPNWO/11fNZKBMNjVpYb0hxe';

// 比对验证
bcrypt.compare(inputPassword, storedHash)
  .then(isMatch => {
    if (isMatch) {
      console.log('✅ 密码正确');
    } else {
      console.log('❌ 密码错误');
    }
  });
```

## 🚀 密码哈希生成

### 生成新密码哈希

如果您需要为用户生成新的密码哈希，可以使用以下脚本：

```bash
node generate-hash.js
```

或创建自定义脚本：

```javascript
const bcrypt = require('bcryptjs');

async function generatePassword() {
  const password = 'your-password';
  const hash = await bcrypt.hash(password, 10);
  console.log('密码:', password);
  console.log('哈希值:', hash);
}

generatePassword();
```

## 🔑 当前系统的密码信息

### 账户密码

| 用户名 | 密码 | 角色 | 状态 |
|--------|------|------|------|
| admin | admin123 | 管理员 | ✅ 已验证 |
| user1 | user123 | 普通用户 | ✅ 已验证 |
| user2 | user123 | 普通用户 | ✅ 已验证 |
| user3 | user123 | 普通用户 | ✅ 已验证 |

### 密码哈希值

```
admin: $2a$10$kXNii/F0ITkT.7zoed8ljOQ53e2JgQPNWO/11fNZKBMNjVpYb0hxe
user1: $2a$10$97dGuZW3.dPDAa49Tjio7.S7XCmzrQjQ72ndlHo.WqBUY5wPz6pQ.
user2: $2a$10$WH6kAX5.nwquCdX3gqNc.eO9OYKm1MNe9kZzeg02YPTI5vzuzZD8C
user3: $2a$10$t3HTeDUxTbaydXBZoMy6GeZ0VS148iAiLfNALvNMaTpvJlp6iWrxS
```

### 哈希结构说明

```
$2a$10$N9qo8uLOickgx2ZMRZoMye
│ │ │ └─────────────────────┤
│ │ │                        └─ 盐值（22字符）
│ │ └──────────────────────────┘
│ └───────────────────────────── 成本因子（10 = 2^10 迭代）
└─────────────────────────────── 算法版本
```

- **$2a$**：算法标识（bcrypt）
- **10**：成本因子（迭代次数）
- **N9qo8uLOickgx2ZMRZoMye**：盐值
- **IjzqAKL9xL5jvMFVdNJHvGCgTq/VEq**：哈希值

## 🛡️ 安全建议

### 对于管理员

1. **不要记录明文密码**：只在必要时生成哈希值
2. **定期更换密码**：建议90天更换一次
3. **使用强密码**：至少8位，包含大小写字母、数字和特殊字符
4. **启用双因素认证**：如有条件

### 对于开发者

1. **永远不要**：在前端存储或传输明文密码哈希
2. **永远不要**：将密码写入日志文件
3. **永远不要**：使用 MD5 或 SHA1 等不安全的哈希算法
4. **始终使用**：bcrypt、scrypt 或 Argon2 等现代算法

### 密码强度指南

- ✅ **强密码**：admin123@ABC（12位，包含所有字符类型）
- ⚠️ **中等密码**：admin123（8位，字母+数字）
- ❌ **弱密码**：admin、123456、password（常见密码，易被破解）

## 🔧 密码重置流程

如果您忘记了管理员密码，可以按以下步骤重置：

### 方法1：使用 SQL 直接更新

```sql
-- 连接到数据库
psql -h localhost -p 5432 -U postgres -d im_chat

-- 生成新密码哈希（在应用中使用 bcrypt.hash() 生成）
-- 然后更新数据库
UPDATE "User"
SET "password" = '$2a$10$YOUR_NEW_HASH_HERE'
WHERE "username" = 'admin';
```

### 方法2：创建重置脚本

```javascript
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

async function resetPassword() {
  const prisma = new PrismaClient();
  const newPassword = 'new_secure_password';
  const hash = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { username: 'admin' },
    data: { password: hash },
  });

  console.log('密码已重置为:', newPassword);
  await prisma.$disconnect();
}

resetPassword();
```

## 📚 相关资源

- [bcrypt 官方文档](https://www.npmjs.com/package/bcryptjs)
- [密码最佳实践](https://pages.nist.gov/800-63-3/sp800-63b.html)
- [OWASP 密码存储指南](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

## ⚠️ 重要提示

1. **哈希不是加密**：bcrypt 是哈希算法，不是加密算法
2. **无法解密**：这是设计特性，不是缺陷
3. **安全性依赖于哈希**：如果哈希值泄露，仍可能被暴力破解
4. **成本因子**：10 是当前推荐的最小值，未来可能需要增加

---

**记住**：在安全领域，"无法解密" 是一个特性，而不是限制！
