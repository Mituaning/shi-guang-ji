# PWA 图标更新指南

## 问题描述
PWA（渐进式 Web 应用）安装后，图标已缓存在设备上，即使网站更新了新图标，已安装的应用可能仍显示旧图标。

## 解决方案

### 方法 1：卸载并重新安装（推荐）

#### Windows 11/10
1. 打开"设置" → "应用" → "应用和功能"
2. 搜索"拾光集"
3. 点击应用，选择"卸载"
4. 重新访问 https://您的网站地址
5. 在 Chrome/Edge 地址栏右侧点击安装图标
6. 确认安装

#### Android
1. 长按主屏幕上的"拾光集"图标
2. 选择"卸载"或拖到"删除"区域
3. 打开 Chrome 浏览器
4. 访问应用网站
5. 点击菜单（三个点）→"添加到主屏幕"
6. 确认添加

#### iOS/iPadOS
1. 长按主屏幕上的"拾光集"图标
2. 点击图标左上角的"×"删除
3. 打开 Safari
4. 访问应用网站
5. 点击分享按钮 → "添加到主屏幕"
6. 点击"添加"

### 方法 2：清除浏览器缓存

#### Chrome/Edge
1. 按 `Ctrl + Shift + Delete`（Mac: `Cmd + Shift + Delete`）
2. 选择时间范围：全部时间
3. 勾选：
   - ✅ Cookie 和其他网站数据
   - ✅ 缓存的图片和文件
4. 点击"清除数据"
5. 重新安装 PWA

#### Safari (iOS)
1. 设置 → Safari
2. 点击"清除历史记录与网站数据"
3. 确认清除
4. 重新添加到主屏幕

### 方法 3：管理已安装的 PWA

#### Chrome
1. 在地址栏输入：`chrome://apps`
2. 找到"拾光集"
3. 右键 → "从 Chrome 中移除"
4. 重新安装

#### Edge
1. 在地址栏输入：`edge://apps`
2. 找到"拾光集"
3. 点击"..."菜单 → "卸载"
4. 重新安装

### 方法 4：开发者选项（高级）

如果您是开发者或高级用户：

1. **Chrome DevTools**
   - F12 打开开发者工具
   - Application 标签
   - Storage → Clear storage
   - 点击 "Clear site data"

2. **Service Worker 管理**
   - 访问：`chrome://inspect/#service-workers`
   - 找到应用的 Service Worker
   - 点击 "Unregister"

3. **强制更新 Service Worker**
   ```javascript
   // 在控制台执行
   navigator.serviceWorker.getRegistrations().then(function(registrations) {
     for(let registration of registrations) {
       registration.unregister();
     }
   });
   ```

## 验证更新成功

更新后，您应该看到：
- ✅ 新的动漫风格图标
- ✅ 淡蓝白色的主题
- ✅ 图标在各种尺寸下都正确显示

## 常见问题

### Q: 为什么图标没有立即更新？
A: PWA 为了性能会缓存资源，包括图标。需要清除缓存或重新安装。

### Q: 重新安装会丢失数据吗？
A: 不会。应用数据存储在云端（Supabase），重新安装不影响您的数据。

### Q: 图标在某些地方还是旧的？
A: 某些系统组件（如任务栏、开始菜单）可能需要重启才能刷新图标缓存。

### Q: 如何避免将来出现这个问题？
A: 我们已经优化了 PWA 配置，包括：
- 分离 maskable 和 any 用途的图标
- 提供所有必需的图标尺寸
- 正确配置 Service Worker 更新策略

## 技术细节

新的图标配置包括：
- **标准图标**: 72, 96, 128, 144, 152, 192, 384, 512 像素
- **Maskable 图标**: 所有尺寸都有对应的 maskable 版本
- **Apple Touch Icon**: 180x180 专用图标
- **Favicon**: 32x32 网站图标

所有图标都基于您提供的动漫风格图片生成，确保在不同平台和设备上都能正确显示。