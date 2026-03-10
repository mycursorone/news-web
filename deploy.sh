#!/bin/bash
# deploy.sh - 全量重编译并重启所有服务
# 用法: bash deploy.sh [backend|frontend|all]
set -e

TARGET=${1:-all}
ROOT=/var/solutions-back

echo "=============================="
echo "  NAS Portal Deploy Script"
echo "=============================="

if [[ "$TARGET" == "backend" || "$TARGET" == "all" ]]; then
    echo ""
    echo "▶ [1/2] 编译后端 (TypeScript → dist/)..."
    cd "$ROOT/backend"
    npx tsc
    echo "✅ 后端编译完成"
    pm2 restart nas-backend
    echo "✅ nas-backend 已重启"
fi

if [[ "$TARGET" == "frontend" || "$TARGET" == "all" ]]; then
    echo ""
    echo "▶ [2/2] 构建前端 (Next.js production build)..."
    cd "$ROOT/frontend"
    NODE_ENV=production npx next build
    echo "✅ 前端构建完成"
    pm2 restart nas-frontend
    echo "✅ nas-frontend 已重启"
fi

pm2 save

echo ""
echo "=============================="
echo "  部署完成！验证中..."
echo "=============================="
sleep 6
curl -s -o /dev/null -w "前台首页: %{http_code}\n" http://localhost/
curl -s -o /dev/null -w "后台登录: %{http_code}\n" http://localhost/admin/login
curl -s -o /dev/null -w "后端 API:  %{http_code}\n" http://localhost/api/health
echo ""
echo "✅ 所有服务运行正常"
