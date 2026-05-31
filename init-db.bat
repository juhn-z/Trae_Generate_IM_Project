@echo off
chcp 65001 >nul
echo ======================================
echo   智能即时通讯平台 - 数据库初始化
echo ======================================
echo.

REM 检查 psql 是否可用
where psql >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误：未找到 psql 命令，请先安装 PostgreSQL 并添加到 PATH
    pause
    exit /b 1
)

REM 检查 .env 文件是否存在
if not exist ".env" (
    echo 错误：未找到 .env 文件
    pause
    exit /b 1
)

REM 读取数据库连接信息
for /f "tokens=2 delims==" %%a in ('findstr "DATABASE_URL" .env') do (
    set "DB_URL=%%a"
)

REM 移除引号
set "DB_URL=%DB_URL:"=%"

echo 数据库连接信息：
echo   URL: %DB_URL%
echo.

REM 解析数据库连接信息
REM 格式：postgresql://username:password@host:port/database?schema=public
for /f "tokens=3 delims=/" %%a in ("%DB_URL%") do set "USER_PASS=%%a"
for /f "tokens=1 delims=:" %%a in ("%USER_PASS%") do set "DB_USER=%%a"
for /f "tokens=2 delims=:@ " %%a in ("%USER_PASS%") do set "DB_PASS=%%a"
for /f "tokens=4 delims=@:" %%a in ("%DB_URL%") do set "DB_HOST=%%a"
for /f "tokens=5 delims=:/?" %%a in ("%DB_URL%") do set "DB_PORT=%%a"
for /f "tokens=4 delims=/?" %%a in ("%DB_URL%") do set "DB_NAME=%%a"

echo   主机: %DB_HOST%
echo   端口: %DB_PORT%
echo   数据库: %DB_NAME%
echo   用户: %DB_USER%
echo.

REM 创建数据库
echo 正在创建数据库...
set "PGPASSWORD=%DB_PASS%"
psql -h %DB_HOST% -p %DB_PORT% -U %DB_USER% -c "CREATE DATABASE %DB_NAME%;"

if %errorlevel% equ 0 (
    echo 数据库创建成功
) else (
    echo 警告：数据库可能已存在，继续执行...
)

echo.
echo 正在执行数据库迁移...
psql -h %DB_HOST% -p %DB_PORT% -U %DB_USER% -d %DB_NAME% -f prisma\migrations\20260531000001_init\migration.sql

if %errorlevel% equ 0 (
    echo 迁移执行成功
) else (
    echo 错误：迁移执行失败
    pause
    exit /b 1
)

echo.
echo 正在初始化示例数据...
psql -h %DB_HOST% -p %DB_PORT% -U %DB_USER% -d %DB_NAME% -f prisma\migrations\20260531000002_seed\migration.sql

if %errorlevel% equ 0 (
    echo 初始化数据导入成功
) else (
    echo 错误：初始化数据导入失败
    pause
    exit /b 1
)

echo.
echo ======================================
echo   数据库初始化完成！
echo ======================================
echo.
echo 登录账户信息：
echo   管理员: admin / admin123
echo   用户1:  user1 / user123
echo   用户2:  user2 / user123
echo   用户3:  user3 / user123
echo.
echo 运行项目：npm run dev
echo 访问地址：http://localhost:3000
echo.
pause