/**
 * 生成 PWA Maskable 图标
 * Maskable 图标需要在安全区域内放置内容，周围有适当的边距
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

const SOURCE_IMAGE = path.join(__dirname, '../public/anime-icon-source.jpg');
const OUTPUT_DIR = path.join(__dirname, '../public');

// PWA maskable 图标需要的尺寸
const MASKABLE_SIZES = [
  { size: 72, name: 'icon-72-maskable.png' },
  { size: 96, name: 'icon-96-maskable.png' },
  { size: 128, name: 'icon-128-maskable.png' },
  { size: 144, name: 'icon-144-maskable.png' },
  { size: 152, name: 'icon-152-maskable.png' },
  { size: 192, name: 'icon-192-maskable.png' },
  { size: 384, name: 'icon-384-maskable.png' },
  { size: 512, name: 'icon-512-maskable.png' },
];

async function generateMaskableIcons() {
  try {
    console.log('开始生成 Maskable 图标...');

    // 检查源文件是否存在
    try {
      await fs.access(SOURCE_IMAGE);
      console.log('源图片找到:', SOURCE_IMAGE);
    } catch {
      console.error('源图片不存在:', SOURCE_IMAGE);
      return;
    }

    // 生成 maskable 图标（添加背景和内边距）
    for (const { size, name } of MASKABLE_SIZES) {
      const outputPath = path.join(OUTPUT_DIR, name);

      // 计算内容大小（maskable 图标建议保留 10% 的安全边距）
      const contentSize = Math.round(size * 0.8);
      const padding = Math.round((size - contentSize) / 2);

      // 首先调整源图片大小
      const resizedImage = await sharp(SOURCE_IMAGE)
        .resize(contentSize, contentSize, {
          fit: 'cover',
          position: 'center'
        })
        .toBuffer();

      // 创建带背景的图标
      await sharp({
        create: {
          width: size,
          height: size,
          channels: 4,
          background: { r: 240, g: 248, b: 255, alpha: 1 } // 淡蓝白色背景 #F0F8FF
        }
      })
      .composite([
        {
          input: resizedImage,
          top: padding,
          left: padding
        }
      ])
      .png({
        quality: 100,
        compressionLevel: 9
      })
      .toFile(outputPath);

      console.log(`✓ 生成 ${name} (${size}x${size})`);
    }

    // 也生成一些标准 PWA 图标（无背景）
    const standardSizes = [
      { size: 72, name: 'icon-72.png' },
      { size: 96, name: 'icon-96.png' },
      { size: 144, name: 'icon-144.png' },
      { size: 152, name: 'icon-152.png' }
    ];

    for (const { size, name } of standardSizes) {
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

    console.log('\nMaskable 图标生成完成！');
    console.log('提示：请更新 manifest.json 中的图标配置');

  } catch (error) {
    console.error('生成图标时出错:', error);
  }
}

// 运行脚本
generateMaskableIcons();