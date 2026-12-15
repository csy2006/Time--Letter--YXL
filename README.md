# 一封定时解锁的信

> 定时开启的信件内容

纯静态手机端页面：打开即播放「信封打开 → 信纸向上展开 → 文字出现」动画。
未到解锁时间时，信纸上叠加模糊遮罩并显示可查看时间与倒计时；到达时间后自动移除遮罩，展示完整文字。

无需构建、无需后端、无任何依赖，可直接部署到 GitHub Pages。

## 文件结构

```
letter-unlock/
├── index.html                 页面结构
├── styles.css                 样式与动画（配色在 :root 变量里）
├── script.js                  唯一需要改的文件：CONFIG 配置 + 解锁逻辑
├── .nojekyll                  让 GitHub Pages 跳过 Jekyll 处理
└── .github/workflows/deploy.yml   GitHub Pages 自动部署工作流
```

## 修改信件内容和解锁时间

只改 `script.js` 顶部的 `CONFIG`：

- **文字**：改 `letter.title`、`letter.paragraphs`（数组，每项一段）、`letter.signature`。
- **解锁时间**：默认 `unlock.year: null`，即每年自动取**当前年份的 12 月 24 日 23:00:00**，按访问者设备的**本地时间**判断。要锁定某一年，把 `year` 改成数字（如 `2026`）；月/日/时/分/秒同样可改（`month` 用 1~12，`hour` 用 0~23）。
- **配色**：改 `styles.css` 顶部 `:root` 里的变量。

改完刷新页面即可看到效果。

## 本地预览

直接双击 `index.html` 即可；或在目录下起一个静态服务器：

```bash
python -m http.server 8000
# 浏览器打开 http://localhost:8000/
```

调试用 URL 参数（不影响正常访问）：

- `?preview=unlocked` 强制显示解锁后的样子
- `?preview=locked` 强制显示模糊遮罩

## 部署到 GitHub Pages

1. 在 GitHub 新建一个仓库（例如 `letter`），把本目录所有文件（含隐藏的 `.github` 和 `.nojekyll`）推到 `main` 分支：

   ```bash
   git init
   git add -A
   git commit -m "Add timed letter"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```

2. 仓库 **Settings → Pages → Build and deployment**，Source 选 **GitHub Actions**。
3. 推送后 `deploy.yml` 自动运行，约 1~2 分钟上线，地址为 `https://<用户名>.github.io/<仓库名>/`。
4. 验证：打开 Pages 给出的链接，确认动画播放、倒计时正确；改 `CONFIG` 后再次 push 会自动重新部署。

**无需配置任何 Secrets**：该工作流使用 GitHub 内置的 `GITHUB_TOKEN`，不包含明文凭据。若 Pages 地址不是仓库根目录（例如自定义域名或子路径），无需改代码，资源均使用相对路径。

## 部署工作流说明

- 触发：`push` 到 `main`，或在 Actions 页面手动 `workflow_dispatch`；`pull_request` 不部署。
- 阶段：Checkout → Setup Pages → Upload artifact（上传仓库根目录）→ Deploy to GitHub Pages。
- 权限：默认 `contents: read`，仅部署 job 临时授予 `pages: write` 与 `id-token: write`。
- `concurrency` 保证同分组只跑最新一次，避免多次推送互相覆盖。
