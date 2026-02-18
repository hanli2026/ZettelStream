#!/bin/bash

# 数字化卡片盒 - 扩展打包脚本

echo "📦 开始打包扩展..."

# 设置变量
BUILD_DIR="build"
EXTENSION_NAME="digital-zettelkasten-pipeline"
VERSION="1.0.0"

# 创建构建目录
echo "📁 创建构建目录..."
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

# 复制核心文件
echo "📋 复制核心文件..."
cp manifest.json "$BUILD_DIR/"
cp -r public "$BUILD_DIR/"
cp -r src "$BUILD_DIR/"
cp README.md "$BUILD_DIR/"
cp LICENSE "$BUILD_DIR/" 2>/dev/null || echo "⚠️  没有 LICENSE 文件，跳过"

# 创建占位图标（16x16, 48x48, 128x128）
echo "🎨 创建占位图标..."
python3 << 'EOF'
from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, output_path):
    """创建图标"""
    # 创建图片
    img = Image.new('RGB', (size, size), color='#667eea')
    draw = ImageDraw.Draw(img)

    # 绘制圆角矩形背景
    radius = size // 8
    draw.rounded_rectangle([(0, 0, (size-1, size-1))], radius=radius, fill='#764ba2')

    # 绘制书本
    book_size = size // 2
    book_x = (size - book_size) // 2
    book_y = (size - book_size) // 2

    # 书本封面
    cover_width = book_size // 3
    draw.rectangle([book_x, book_y, book_x + cover_width, book_y + int(book_size * 0.8)],
                 fill='white')

    # 卡片符号
    card_size = book_size // 4
    card_x = book_x + (book_size - card_size) // 2 - 2
    card_y = book_y + int(book_size * 0.5)
    draw.rectangle([card_x, card_y, card_x + card_size, card_y + int(card_size * 1.3)],
                 fill='white')

    # 保存
    img.save(output_path)
    print(f"✓ 创建图标: {output_path}")

# 创建目录
os.makedirs('icons', exist_ok=True)

# 创建三个尺寸的图标
create_icon(16, 'icons/icon16.png')
create_icon(48, 'icons/icon48.png')
create_icon(128, 'icons/icon128.png')

print("\n✅ 图标创建完成！")
EOF

# 复制图标到构建目录
if [ -d "icons" ]; then
    cp -r icons "$BUILD_DIR/"
fi

# 创建 ZIP 包
echo "📦 创建 ZIP 包..."
ZIP_NAME="${EXTENSION_NAME}-v${VERSION}.zip"
cd "$BUILD_DIR"
zip -r "../$ZIP_NAME" * >/dev/null
cd ..

# 清理临时文件
echo "🧹 清理临时文件..."
rm -rf "$BUILD_DIR"

# 完成
echo ""
echo "✅ 打包完成！"
echo ""
echo "📦 生成的文件："
echo "   - $ZIP_NAME"
echo ""
echo "📋 下一步："
echo "   1. 在 Chrome 中加载 $ZIP_NAME 测试"
echo "   2. 提交到 Chrome Web Store"
echo "   3. 分享给同事使用"
echo ""
