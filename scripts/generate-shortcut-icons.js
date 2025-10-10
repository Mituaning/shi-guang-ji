// PWA 应用快捷方式图标生成脚本
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

const SOURCE_IMAGE = path.join(__dirname, '../public/anime-icon-source.jpg');
const OUTPUT_DIR = path.join(__dirname, '../public/icons');

// 快捷方式图标配置
const SHORTCUT_ICONS = [
  {
    name: 'shortcut-checkin.png',
    size: 96,
    overlay: '✓', // 打卡标记
    bgColor: { r: 74, g: 144, b: 226, alpha: 1 } // 蓝色
  },
  {
    name: 'shortcut-diary.png',
    size: 96,
    overlay: '✎', // 写作标记
    bgColor: { r: 91, g: 160, b: 242, alpha: 1 } // 天空蓝
  },
  {
    name: 'shortcut-media.png',
    size: 96,
    overlay: '📷', // 相机
    bgColor: { r: 107, g: 158, b: 255, alpha: 1 } // 浅蓝
  }
];

async function generateShortcutIcons() {
  try {
    console.log('开始生成快捷方式图标...');

    // 确保输出目录存在
    try {
      await fs.mkdir(OUTPUT_DIR, { recursive: true });
    } catch (err) {
      // 目录可能已存在
    }

    // 检查源文件
    try {
      await fs.access(SOURCE_IMAGE);
    } catch {
      console.error('源图片不存在:', SOURCE_IMAGE);
      return;
    }

    for (const config of SHORTCUT_ICONS) {
      const outputPath = path.join(OUTPUT_DIR, config.name);

      // 创建带背景的图标
      const contentSize = Math.round(config.size * 0.7);
      const padding = Math.round((config.size - contentSize) / 2);

      // 调整源图片大小
      const resizedImage = await sharp(SOURCE_IMAGE)
        .resize(contentSize, contentSize, {
          fit: 'cover',
          position: 'center'
        })
        .toBuffer();

      // 创建带背景和覆盖层的图标
      const svgOverlay = `
        <svg width="${config.size}" height="${config.size}">
          <rect x="${config.size - 30}" y="${config.size - 30}"
                width="30" height="30" rx="15"
                fill="white" opacity="0.9"/>
          <text x="${config.size - 15}" y="${config.size - 10}"
                text-anchor="middle"
                font-size="16" fill="#4A90E2">
            ${config.overlay}
          </text>
        </svg>
      `;

      await sharp({
        create: {
          width: config.size,
          height: config.size,
          channels: 4,
          background: config.bgColor
        }
      })
      .composite([
        {
          input: resizedImage,
          top: padding,
          left: padding
        },
        {
          input: Buffer.from(svgOverlay),
          top: 0,
          left: 0
        }
      ])
      .png({
        quality: 100,
        compressionLevel: 9
      })
      .toFile(outputPath);

      console.log(`✓ 生成 ${config.name}`);
    }

    // 生成截图（如果需要）
    const screenshots = [
      { name: 'desktop-1.png', width: 1280, height: 720 },
      { name: 'mobile-1.png', width: 360, height: 640 }
    ];

    const screenshotsDir = path.join(__dirname, '../public/screenshots');

    try {
      await fs.mkdir(screenshotsDir, { recursive: true });
    } catch (err) {
      // 目录可能已存在
    }

    for (const screenshot of screenshots) {
      const outputPath = path.join(screenshotsDir, screenshot.name);

      // 检查文件是否已存在
      try {
        await fs.access(outputPath);
        console.log(`⚠ ${screenshot.name} 已存在，跳过`);
        continue;
      } catch {
        // 文件不存在，继续创建
      }

      // 创建示例截图（实际应该使用真实截图）
      await sharp({
        create: {
          width: screenshot.width,
          height: screenshot.height,
          channels: 4,
          background: { r: 240, g: 248, b: 255, alpha: 1 }
        }
      })
      .composite([
        {
          input: await sharp(SOURCE_IMAGE)
            .resize(Math.round(screenshot.width * 0.3), Math.round(screenshot.height * 0.3), {
              fit: 'contain'
            })
            .toBuffer(),
          gravity: 'center'
        }
      ])
      .png({
        quality: 90,
        compressionLevel: 9
      })
      .toFile(outputPath);

      console.log(`✓ 生成 ${screenshot.name}`);
    }

    console.log('\n快捷方式图标生成完成！');
    console.log('请确保在 manifest.json 中正确引用这些图标');

  } catch (error) {
    console.error('生成图标时出错:', error);
  }
}

// 运行脚本
generateShortcutIcons();