# GitHub 发布指南

## 📋 步骤 1: 在 GitHub 上创建新仓库

1. 访问 [GitHub](https://github.com)
2. 点击右上角的 "+" 按钮，选择 "New repository"
3. 填写仓库信息：
   - **Repository name**: `tank-battle-royale` (或你喜欢的名字)
   - **Description**: `AI-powered tank battle game with 4 AI models`
   - **Visibility**: 选择 Public 或 Private
   - **不要**勾选 "Initialize this repository with a README"（我们已经有了）
4. 点击 "Create repository"

## 📋 步骤 2: 连接本地仓库到 GitHub

复制 GitHub 提供的仓库 URL（例如：`https://github.com/yourusername/tank-battle-royale.git`）

然后在终端运行：

```bash
cd "/Users/liujiekun/Desktop/工作/tank fight"

# 添加远程仓库（替换为你的 GitHub 仓库 URL）
git remote add origin https://github.com/yourusername/tank-battle-royale.git

# 重命名主分支为 main（如果还没有）
git branch -M main

# 推送到 GitHub
git push -u origin main
```

## 📋 步骤 3: 验证

访问你的 GitHub 仓库页面，应该能看到所有文件都已上传。

## 🚀 后续更新

以后每次修改后，使用以下命令更新 GitHub：

```bash
# 查看更改
git status

# 添加所有更改
git add .

# 提交更改
git commit -m "描述你的更改"

# 推送到 GitHub
git push
```

## 📝 可选：添加 GitHub Pages 部署

如果你想在 GitHub Pages 上部署游戏：

1. 在 GitHub 仓库页面，点击 **Settings**
2. 在左侧菜单找到 **Pages**
3. 在 **Source** 下选择：
   - Branch: `main`
   - Folder: `/ (root)`
4. 点击 **Save**

然后修改 `vite.config.js` 添加 base 路径：

```javascript
export default {
  base: '/tank-battle-royale/', // 替换为你的仓库名
  // ... 其他配置
}
```

构建并推送：

```bash
npm run build
git add dist
git commit -m "Add build for GitHub Pages"
git push
```

## 🔐 如果遇到认证问题

如果推送时要求输入用户名和密码，你可能需要使用 Personal Access Token：

1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. 生成新 token，勾选 `repo` 权限
3. 推送时使用 token 作为密码

或者配置 SSH key（推荐）：

```bash
# 生成 SSH key（如果还没有）
ssh-keygen -t ed25519 -C "your_email@example.com"

# 复制公钥
cat ~/.ssh/id_ed25519.pub

# 在 GitHub → Settings → SSH and GPG keys 中添加公钥
```

然后使用 SSH URL：
```bash
git remote set-url origin git@github.com:yourusername/tank-battle-royale.git
```

