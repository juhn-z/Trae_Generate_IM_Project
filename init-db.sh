#!/bin/bash
# 数据库初始化脚本
# 使用方法：bash init-db.sh

echo "======================================"
echo "  智能即时通讯平台 - 数据库初始化"
echo "======================================"

# 检查是否安装了 psql
if ! command -v psql &> /dev/null; then
    echo "错误：未找到 psql 命令，请先安装 PostgreSQL"
    exit 1
fi

# 检查 .env 文件是否存在
if [ ! -f .env ]; then
    echo "错误：未找到 .env 文件"
    exit 1
fi

# 从 .env 文件读取数据库连接信息
DB_URL=$(grep DATABASE_URL .env | cut -d '=' -f 2 | tr -d '"')

# 解析数据库连接信息
# 格式：postgresql://username:password@host:port/database?schema=public
DB_USER=$(echo $DB_URL | cut -d '/' -f 3 | cut -d ':' -f 1)
DB_PASS=$(echo $DB_URL | cut -d ':' -f 3 | cut -d '@' -f 1)
DB_HOST=$(echo $DB_URL | cut -d '@' -f 2 | cut -d ':' -f 1)
DB_PORT=$(echo $DB_URL | cut -d ':' -f 4 | cut -d '/' -f 1)
DB_NAME=$(echo $DB_URL | cut -d '/' -f 4 | cut -d '?' -f 1)

echo ""
echo "数据库连接信息："
echo "  主机: $DB_HOST"
echo "  端口: $DB_PORT"
echo "  数据库: $DB_NAME"
echo "  用户: $DB_USER"
echo ""

# 创建数据库
echo "正在创建数据库..."
PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -c "CREATE DATABASE $DB_NAME;"

if [ $? -eq 0 ]; then
    echo "数据库创建成功"
else
    echo "警告：数据库可能已存在，继续执行..."
fi

# 执行迁移脚本
echo ""
echo "正在执行数据库迁移..."
PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f prisma/migrations/20260531000001_init/migration.sql

if [ $? -eq 0 ]; then
    echo "迁移执行成功"
else
    echo "错误：迁移执行失败"
    exit 1
fi

# 执行初始化数据脚本
echo ""
echo "正在初始化示例数据..."
PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f prisma/migrations/20260531000002_seed/migration.sql

if [ $? -eq 0 ]; then
    echo "初始化数据导入成功"
else
    echo "错误：初始化数据导入失败"
    exit 1
fi

echo ""
echo "======================================"
echo "  数据库初始化完成！"
echo "======================================"
echo ""
echo "登录账户信息："
echo "  管理员: admin / admin123"
echo "  用户1:  user1 / user123"
echo "  用户2:  user2 / user123"
echo "  用户3:  user3 / user123"
echo ""
echo "运行项目：npm run dev"
echo "访问地址：http://localhost:3000"