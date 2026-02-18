# 📦 打包和图标设计指南

## 🎨 图标设计

### 方案 A：使用在线工具生成图标

推荐在线工具：

1. **Canva** (https://www.canva.com/)
   - 搜索"App icon"
   - 选择 128x128 模板
   - 使用以下配色方案：
     - 主色：`#667eea` (紫色)
     - 辅色：`#764ba2` (深紫)
     - 背景：渐变紫色
     - 图标：书本 + 卡片符号

2. **Favicon.io** (https://favicon.io/)
   - 上传 SVG 图标
   - 自动生成所有尺寸

3. **GIMP / Photoshop**
   - 使用提供的 SVG 文件
   - 导出为 16x16, 48x48, 128x128 PNG

### 方案 B：使用 ImageMagick 命令行

如果安装了 ImageMagick：

```bash
# 安装 ImageMagick
brew install imagemagick  # macOS
apt install imagemagick     # Ubuntu

# 生成图标
convert -size 128x128 -background '#667eea' -gravity center \
        -pointsize 72 -fill white label:'📚' \
        icons/icon128.png
```

---

## 📦 打包步骤

### 方法 A：使用打包脚本（推荐）

```bash
# 1. 安装 Python 和 Pillow
pip install Pillow

# 2. 运行打包脚本
./build.sh
```

### 方法 B：手动打包

```bash
# 1. 创建构建目录
mkdir -p build
cp -r public src manifest.json README.md build/

# 2. 添加图标到 build/icons/
# （将设计好的图标复制到这个目录）

# 3. 打包
cd build
zip -r ../digital-zettelkasten-pipeline-v1.0.0.zip *
cd ..
```

---

## 📋 分享清单

### 给同事的安装说明

```markdown
# 数字化卡片盒 - 安装指南

## 安装步骤

### 方式 1：加载未打包的扩展（开发者推荐）

1. 下载或克隆项目代码
2. 打开 Chrome 浏览器，访问 `chrome://extensions/`
3. 启用"开发者模式"（右上角开关）
4. 点击"加载已解压的扩展程序"
5. 选择项目根目录
6. 完成！

### 方式 2：安装打包的扩展

1. 下载 `digital-zettelkasten-pipeline-v1.0.0.zip`
2. 解压缩文件
3. 打开 Chrome 浏览器，访问 `chrome://extensions/`
4. 将 `digital-zettelkasten-pipeline-v1.0.0.zip` 拖拽到扩展页面
5. 完成！

## 使用方法

1. 点击扩展图标，授权访问您的 Obsidian 库
2. 在任意网页上选中文字
3. 右键点击 → "发送至 Obsidian 卡片盒"
4. 内容自动保存到 `Knowledge_Inbox/YYYY-Www.md`

## 系统要求

- Chrome 86+ 或 Edge 86+
- Windows / macOS / Linux
```

---

## 🚀 快速打包命令

### 检查打包内容

```bash
# 查看项目结构
ls -la

# 应该包含：
# - manifest.json
# - public/popup.html
# - src/*.js
# - src/*.css
# - icons/*.png (16, 48, 128)
# - README.md
```

### 验证 manifest.json

确保 manifest.json 包含：
```json
{
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

---

## 📝 分享渠道

### 内部分享
- 📧 邮件：附上 ZIP 包和安装说明
- 💬 即时通讯：发送到群组
- 📂 网盘：上传到公司网盘
- 🔗 Git：推送到内部 Git 仓库

### 公开发布（未来）
- Chrome Web Store
- GitHub Releases
- 个人网站
- 技术博客

---

## 🎨 图标设计建议

如果需要找设计师，提供以下需求：

**设计要求**：
- 尺寸：16x16, 48x48, 128x128
- 格式：PNG（透明背景）
- 风格：简洁、现代、扁平化
- 主题：知识管理、卡片、笔记

**配色方案**：
- 主色：`#667eea` (紫色)
- 辅色：`#764ba2` (深紫)
- 白色：`#ffffff`
- 背景：渐变紫色

**设计元素**：
- 书本/卡片盒
- 文档/笔记
- 箭头（导入/保存）
- Zettelkasten 卡片系统

---

## ✅ 打包前检查清单

- [ ] 所有核心文件已创建
- [ ] manifest.json 包含图标声明
- [ ] icons/ 目录包含 3 个尺寸的 PNG 图标
- [ ] README.md 清晰说明如何使用
- [ ] 在 Chrome 中测试加载扩展
- [ ] 测试所有核心功能
- [ ] 移除开发文件（.DS_Store, 测试文件等）

---

## 🚀 立即开始

### 快速打包（如果已有图标）

```bash
# 1. 将图标放到 icons/ 目录
# 2. 运行打包脚本
./build.sh

# 3. 测试 ZIP 包
# 在 Chrome 中加载 digital-zettelkasten-pipeline-v1.0.0.zip
```

### 在线图标工具（快速方案）

访问 https://favicon.io/ 或 https://www.canva.com/：
1. 上传 SVG 图标（icons/icon.svg）
2. 下载生成的 PNG 包
3. 解压并复制到 icons/ 目录
4. 运行打包脚本

---

**需要我帮您执行哪个步骤？** 🎯
