# 一封定时解锁的信

[走进书房](https://csy2006.github.io/Time--Letter--YXL/)

2026 年 12 月 24 日 23:00 前，页面只显示入口倒计时。到点后书桌与信封一起解锁，无需刷新。入口与信件共用设备本地时间和同一份解锁配置。

## 在书桌前

- 轻触台灯、窗户、照片、书架和抽屉。拉开椅子可以切换到近距离视角。长按小熊、杯子、苹果或相框可以重新摆放，抽屉里可以恢复原位。
- 拿起小熊后左右拖动可以看它的背面。拿起画笔可以自由创作，把作品放进相框或挂上墙。
- 电脑里有画稿、演出资讯、拼图和一间私人画展。房间设置可以换壁纸、切换环境音和开启倾斜视差。方向感应取决于设备和浏览器授权。桌上的手机会打开外部活动，完整体验可能需要微博客户端。

## 保存与隐私

这是一个静态网站。时间锁和文件夹密码只控制页面展示。仓库中的文字、图片和脚本是公开的，请勿放入需要保密的内容。

画稿、未来信、愿望、收藏证书、探索记录和物品位置保存在当前浏览器的本地存储中。换设备或换浏览器不会同步。清除网站数据或退出隐私浏览可能丢失记录。建议下载重要作品。未完成的展厅画稿只在当前页面中暂存。

## 本地预览与发布

在仓库根目录运行以下命令，打开 [本地预览](http://localhost:8000/)。

```sh
python3 -m http.server 8000
```

站点包含已打包的 viewer.js，预览和部署无需安装 Node.js。推送到 main 后，[部署工作流](.github/workflows/deploy.yml) 会将仓库根目录发布到 GitHub Pages。

| 修改内容 | 文件 |
| --- | --- |
| 信件标题、段落、署名和解锁时间 | [script.js](script.js) 顶部的 CONFIG |
| 首屏加载、房间结构和资源引用 | [index.html](index.html) |
| 书桌、拆信、阅读与触摸区域 | [styles.css](styles.css) |
| 房间物品、电脑、日期、拼图和本地记录 | [life.js](life.js)、[life.css](life.css)、[details.css](details.css) |
| 画展和演出资讯 | [exhibition.css](exhibition.css)、[concert.js](concert.js) |
| 三维小熊、苹果和画板 | [model.js](model.js) 及打包后的 [viewer.js](viewer.js) |

解锁时间按访问者设备的本地时间计算。月份从 1 开始。unlock.year 固定为 2026，入口和信件在解锁后持续开放，跨年不会重新上锁。房间的年度纪念日期在 life.js 的 daylight 函数中设置。

### 更新三维交互

修改 model.js 后需要重新打包。以下命令从随仓库提供的 bear.svg 中读取原有 PNG 贴图，不会重绘小熊。使用 Node.js 和 npm，在干净的仓库目录执行。

```sh
npm install --no-save --no-package-lock three@0.187.0 esbuild
node -e "const fs=require('fs');fs.writeFileSync('bear.png',Buffer.from(fs.readFileSync('bear.svg','utf8').split('base64,')[1].split(String.fromCharCode(34))[0],'base64'),{flag:'wx'})"
npx esbuild model.js --bundle --minify --loader:.png=dataurl --outfile=viewer.js
```

仅提交源码与更新后的 viewer.js。部署目录是仓库根目录，请勿提交 node_modules、临时贴图或私人草稿。Three.js 的许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。

### 发布前检查

用手机竖屏、横屏和电脑分别检查加载转场、拆信与合信、灯光切换、物品拖放、画稿保存和刷新恢复。在独立测试环境模拟解锁前后和跨年日期。使用真实手机检查方向授权、软键盘和下载。
