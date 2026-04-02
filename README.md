<h1 align="center">RuoYi-Cloud-ArcoPro</h1>

<p align="center">
  <a href="https://gitee.com/y_project/RuoYi-Cloud" target="_blank">
    <img src="https://img.shields.io/badge/RuoYi--Cloud-3.6.4-brightgreen" alt="RuoYi-Cloud">
  </a>
  <a href="https://arco.design/vue/docs/start" target="_blank">
    <img src="https://img.shields.io/badge/ArcoDesign-2.55.0-blue" alt="Arco Design">
  </a>
  <a href="https://cn.vuejs.org/" target="_blank">
    <img src="https://img.shields.io/badge/Vue-3.3.4-green" alt="Vue3">
  </a>
  <a href="https://www.typescriptlang.org/" target="_blank">
    <img src="https://img.shields.io/badge/TypeScript-5.0.2-blue" alt="TypeScript">
  </a>
  <a href="https://cn.vitejs.dev/" target="_blank">
    <img src="https://img.shields.io/badge/Vite-4.3.9-yellow" alt="Vite">
  </a>
</p>

## 简介

本项目是 **RuoYi-Cloud** 前端部分的 **Arco Design Pro** 重构版本。基于 Vue3 + TypeScript + Vite 技术栈，使用字节跳动出品的 Arco Design 企业级组件库，重写了 RuoYi-Cloud 微服务版本的前端管理界面。

核心目标是在不改变 RuoYi-Cloud 原有功能和后端接口逻辑的前提下，提供更现代、更流畅、风格统一的用户体验。

-   **后端项目**：[RuoYi-Cloud](https://gitee.com/y_project/RuoYi-Cloud)（Spring Cloud Alibaba + Spring Security + OAuth2 + JWT）
-   **前端重构技术栈**：Vue3 + Arco Design Pro + Vite + TypeScript

> 💡 若你需要一套开箱即用的微服务权限管理系统，RuoYi-Cloud 本身已十分强大。本项目为其前端提供了 Arco Design 风格的现代化实现方案。

## ✨ 特性

-   **完美兼容**：完全适配 RuoYi-Cloud 后端 API（网关地址、OAuth2 认证流程等），无需修改后端代码。
-   **现代技术栈**：基于 Vue3 组合式 API、TypeScript、Vite 构建，开发体验更佳。
-   **企业级 UI**：采用 Arco Design Pro 设计体系，组件丰富，风格现代统一。
-   **完整功能**：支持 RuoYi-Cloud 所有核心功能模块，包括：
   -   用户管理、角色管理、部门管理、岗位管理、菜单权限管理
   -   字典管理、参数配置、通知公告管理
   -   操作日志、登录日志、在线用户监控
   -   定时任务、代码生成、系统接口、服务监控、注册中心、配置中心等

## 📚 相关文档

-   [RuoYi-Cloud 官方文档](https://doc.ruoyi.vip/ruoyi-cloud/)
-   [Arco Design Vue 官方文档](https://arco.design/vue)
-   [Vue3 官方文档](https://cn.vuejs.org/)

## 🚀 快速开始

### 环境准备

1.  **启动后端服务**：下载并正常运行 [RuoYi-Cloud 后端项目](https://gitee.com/y_project/RuoYi-Cloud)，确保后端网关服务（默认为 `http://localhost:8080`）可访问。
    > 详细步骤请参考 RuoYi-Cloud 官方文档。
2.  **安装 Node.js**：推荐使用 Node.js 18.x 或更高版本。
3.  **安装包管理器**：本项目使用 `pnpm` 进行包管理，请确保已安装。

    ```bash
    npm install -g pnpm

## 演示截图

<table>
    <tr>
        <td><img src="/docs/login.png"/></td>
        <td><img src="/docs/index.png"/></td>
    </tr>
    <tr>
        <td><img src="/docs/menu.png"/></td>
        <td><img src="/docs/user.png"/></td>
    </tr>
</table>