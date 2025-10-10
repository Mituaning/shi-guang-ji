const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const publicDir = path.join(__dirname, '..', 'public');
const newIconPath = path.join(publicDir, 'tsuki-icon-new.jpg');
const targetPath = path.join(publicDir, 'tsuki-icon.png');

async function updateIcon() {
  console.log('开始更新图标...');

  // 检查新图标文件是否存在
  if (!fs.existsSync(newIconPath)) {
    console.error('新图标文件不存在:', newIconPath);
    process.exit(1);
  }

  try {
    // 读取新图标并转换为PNG
    console.log('正在转换图片格式...');
    await sharp(newIconPath)
      .resize(512, 512, {
        fit: 'cover',
        position: 'center'
      })
      .png({
        quality: 100,
        compressionLevel: 9
      })
      .toFile(targetPath);

    console.log('图标已更新为:', targetPath);
    console.log('请运行 npm run icon:build 来生成所有尺寸的图标');

  } catch (error) {
    console.error('处理图标时出错:', error);
    process.exit(1);
  }
}

updateIcon().catch(err => {
  console.error(err);
  process.exit(1);
});