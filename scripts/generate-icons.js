/**
 * 图标生成脚本
 * 用于将新的图标源文件转换为各种尺寸的应用图标
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

const SOURCE_IMAGE = path.join(__dirname, '../public/anime-icon-source.jpg');
const OUTPUT_DIR = path.join(__dirname, '../public');

// 定义需要生成的图标尺寸
const ICON_SIZES = [
  { size: 16, name: 'icon-16.png' },
  { size: 24, name: 'icon-24.png' },
  { size: 32, name: 'icon-32.png' },
  { size: 48, name: 'icon-48.png' },
  { size: 64, name: 'icon-64.png' },
  { size: 128, name: 'icon-128.png' },
  { size: 256, name: 'icon-256.png' },
  { size: 512, name: 'icon-512.png' },
  // 额外的尺寸用于 PWA
  { size: 192, name: 'icon-192.png' },
  { size: 384, name: 'icon-384.png' },
  // Apple Touch Icon
  { size: 180, name: 'apple-touch-icon.png' },
  // 主图标
  { size: 512, name: 'shiguangji-icon.png' }
];

async function generateIcons() {
  try {
    console.log('开始生成图标...');

    // 检查源文件是否存在
    try {
      await fs.access(SOURCE_IMAGE);
      console.log('源图片找到:', SOURCE_IMAGE);
    } catch {
      console.error('源图片不存在:', SOURCE_IMAGE);
      console.log('请确保 anime-icon-source.jpg 文件存在于 public 目录中');
      return;
    }

    // 生成各种尺寸的图标
    for (const { size, name } of ICON_SIZES) {
      const outputPath = path.join(OUTPUT_DIR, name);

      await sharp(SOURCE_IMAGE)
        .resize(size, size, {
          fit: 'cover',
          position: 'center'
        })
        .png({
          quality: 100,
          compressionLevel: 9
        })
        .toFile(outputPath);

      console.log(`✓ 生成 ${name} (${size}x${size})`);
    }

    // 生成 favicon.ico (多尺寸组合)
    // 注意：生成真正的 .ico 文件需要特殊处理
    // 这里我们生成一个 32x32 的 PNG 作为替代
    await sharp(SOURCE_IMAGE)
      .resize(32, 32, {
        fit: 'cover',
        position: 'center'
      })
      .png()
      .toFile(path.join(OUTPUT_DIR, 'favicon.png'));

    console.log('✓ 生成 favicon.png');

    console.log('\n图标生成完成！');
    console.log('提示：');
    console.log('1. 如需生成真正的 .ico 文件，请使用在线工具或专门的 ICO 转换器');
    console.log('2. 记得更新 manifest.json 和 HTML 文件中的图标引用');

  } catch (error) {
    console.error('生成图标时出错:', error);
    console.log('\n如果出现 "Cannot find module \'sharp\'" 错误，请运行:');
    console.log('npm install sharp --save-dev');
  }
}

// 运行脚本
generateIcons();