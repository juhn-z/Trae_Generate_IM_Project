-- 初始化数据脚本
-- 注意：此脚本包含管理员账户，请在生产环境中修改密码

-- 创建管理员账户（密码：admin123）
INSERT INTO "User" ("id", "username", "password", "role", "createdAt")
VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'admin',
    '$2a$10$kXNii/F0ITkT.7zoed8ljOQ53e2JgQPNWO/11fNZKBMNjVpYb0hxe',
    'admin',
    CURRENT_TIMESTAMP
);

-- 创建示例普通用户（密码：user123）
INSERT INTO "User" ("id", "username", "password", "role", "createdAt")
VALUES (
    '550e8400-e29b-41d4-a716-446655440001',
    'user1',
    '$2a$10$97dGuZW3.dPDAa49Tjio7.S7XCmzrQjQ72ndlHo.WqBUY5wPz6pQ.',
    'user',
    CURRENT_TIMESTAMP
), (
    '550e8400-e29b-41d4-a716-446655440002',
    'user2',
    '$2a$10$WH6kAX5.nwquCdX3gqNc.eO9OYKm1MNe9kZzeg02YPTI5vzuzZD8C',
    'user',
    CURRENT_TIMESTAMP
), (
    '550e8400-e29b-41d4-a716-446655440003',
    'user3',
    '$2a$10$t3HTeDUxTbaydXBZoMy6GeZ0VS148iAiLfNALvNMaTpvJlp6iWrxS',
    'user',
    CURRENT_TIMESTAMP
);

-- 创建好友关系
INSERT INTO "Friendship" ("id", "userId", "friendId", "createdAt")
VALUES (
    '550e8400-e29b-41d4-a716-446655440010',
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440002',
    CURRENT_TIMESTAMP
), (
    '550e8400-e29b-41d4-a716-446655440011',
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440003',
    CURRENT_TIMESTAMP
), (
    '550e8400-e29b-41d4-a716-446655440012',
    '550e8400-e29b-41d4-a716-446655440002',
    '550e8400-e29b-41d4-a716-446655440003',
    CURRENT_TIMESTAMP
);

-- 创建示例群组
INSERT INTO "Group" ("id", "name", "createdAt")
VALUES (
    '550e8400-e29b-41d4-a716-446655440020',
    '技术交流群',
    CURRENT_TIMESTAMP
), (
    '550e8400-e29b-41d4-a716-446655440021',
    '项目讨论组',
    CURRENT_TIMESTAMP
);

-- 添加群组成员
INSERT INTO "GroupMember" ("id", "groupId", "userId", "joinedAt")
VALUES (
    '550e8400-e29b-41d4-a716-446655440030',
    '550e8400-e29b-41d4-a716-446655440020',
    '550e8400-e29b-41d4-a716-446655440001',
    CURRENT_TIMESTAMP
), (
    '550e8400-e29b-41d4-a716-446655440031',
    '550e8400-e29b-41d4-a716-446655440020',
    '550e8400-e29b-41d4-a716-446655440002',
    CURRENT_TIMESTAMP
), (
    '550e8400-e29b-41d4-a716-446655440032',
    '550e8400-e29b-41d4-a716-446655440020',
    '550e8400-e29b-41d4-a716-446655440003',
    CURRENT_TIMESTAMP
), (
    '550e8400-e29b-41d4-a716-446655440033',
    '550e8400-e29b-41d4-a716-446655440021',
    '550e8400-e29b-41d4-a716-446655440001',
    CURRENT_TIMESTAMP
), (
    '550e8400-e29b-41d4-a716-446655440034',
    '550e8400-e29b-41d4-a716-446655440021',
    '550e8400-e29b-41d4-a716-446655440002',
    CURRENT_TIMESTAMP
);

-- 创建示例私聊消息
INSERT INTO "Message" ("id", "senderId", "receiverId", "content", "createdAt")
VALUES (
    '550e8400-e29b-41d4-a716-446655440040',
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440002',
    '你好！最近怎么样？',
    CURRENT_TIMESTAMP - INTERVAL '1 hour'
), (
    '550e8400-e29b-41d4-a716-446655440041',
    '550e8400-e29b-41d4-a716-446655440002',
    '550e8400-e29b-41d4-a716-446655440001',
    '我很好，谢谢！你呢？',
    CURRENT_TIMESTAMP - INTERVAL '50 minutes'
), (
    '550e8400-e29b-41d4-a716-446655440042',
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440002',
    '我也不错，周末有空一起吃饭吗？',
    CURRENT_TIMESTAMP - INTERVAL '40 minutes'
);

-- 创建示例群消息
INSERT INTO "GroupMessage" ("id", "groupId", "senderId", "content", "mentions", "createdAt")
VALUES (
    '550e8400-e29b-41d4-a716-446655440050',
    '550e8400-e29b-41d4-a716-446655440020',
    '550e8400-e29b-41d4-a716-446655440001',
    '大家好！欢迎加入技术交流群！',
    '{}',
    CURRENT_TIMESTAMP - INTERVAL '2 hours'
), (
    '550e8400-e29b-41d4-a716-446655440051',
    '550e8400-e29b-41d4-a716-446655440020',
    '550e8400-e29b-41d4-a716-446655440002',
    '@user1 谢谢邀请！',
    '{"550e8400-e29b-41d4-a716-446655440001"}',
    CURRENT_TIMESTAMP - INTERVAL '1 hour'
), (
    '550e8400-e29b-41d4-a716-446655440052',
    '550e8400-e29b-41d4-a716-446655440020',
    '550e8400-e29b-41d4-a716-446655440003',
    '最近有什么新技术分享吗？',
    '{}',
    CURRENT_TIMESTAMP - INTERVAL '30 minutes'
);

-- 创建待处理的好友申请
INSERT INTO "FriendRequest" ("id", "senderId", "receiverId", "status", "createdAt")
VALUES (
    '550e8400-e29b-41d4-a716-446655440060',
    '550e8400-e29b-41d4-a716-446655440003',
    '550e8400-e29b-41d4-a716-446655440001',
    'pending',
    CURRENT_TIMESTAMP - INTERVAL '3 hours'
);

-- 提示信息
-- 管理员账户：admin / admin123
-- 普通用户：user1 / user123, user2 / user123, user3 / user123
-- 所有用户密码均为：123
