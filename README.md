<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 功德人生 - 前后端一体化应用

本项目包含 Vite 前端与 Go 后端（REST API + 静态文件托管），数据持久化到 Supabase。

## 前置条件

- Node.js
- Go 1.22+
- 已创建 Supabase 项目

## Supabase 初始化

1. 在 Supabase 控制台的 SQL Editor 执行 `supabase/schema.sql`。
2. 在 Authentication 中确保允许 Email/Password 登录（如需邮箱验证可开启）。

## 本地开发

1. 安装前端依赖  
   `npm install`
2. 配置后端环境变量  
   复制 `server/.env.example` 为 `server/.env` 并填写：
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. 启动后端  
   `go run ./server`
4. 启动前端（开发模式）  
   `npm run dev`

默认前端请求本地 `http://localhost:8080`，如果需要可设置 `VITE_API_BASE`（例如 `http://localhost:8080`）。

## 生产模式（前后端一体）

1. 构建前端  
   `npm run build`
2. 启动后端（会托管 `dist`）  
   `go run ./server`
