const canUseWindow = () => typeof window !== 'undefined'
const canUseNavigator = () => canUseWindow() && typeof navigator !== 'undefined'
const canUseCaches = () => canUseWindow() && 'caches' in window

type NavigatorWithStandalone = Navigator & { standalone?: boolean }

export const updatePWA = () => {
  if (!canUseNavigator()) {
    return
  }

  if (!('serviceWorker' in navigator)) {
    console.log('Service Worker 不被支持')
    return
  }

  if (canUseCaches()) {
    caches.keys().then((names) => {
      names.forEach((name) => {
        caches.delete(name)
      })
    })
  }

  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => {
      registration.unregister()
    })
  })

  if (canUseWindow()) {
    setTimeout(() => {
      window.location.reload()
    }, 1000)
  }
}

export const reinstallPWAGuide = () => {
  const userAgent = canUseNavigator() ? navigator.userAgent.toLowerCase() : ''

  if (/android/.test(userAgent)) {
    return `
### Android 设备更新 PWA 图标指南
1. **Chrome 浏览器：**
   - 长按主屏幕上的 Tsuki 的个人空间图标
   - 选择"卸载"或"删除"
   - 打开 Chrome，访问应用网址
   - 点击菜单（三个点）→"添加到主屏幕"
   - 确认添加

2. **清除应用数据：**
   - 设置 → 应用 → Chrome → 存储 → 清除数据
   - 重新访问网站并安装
3. **如果图标仍未更新：**
   - 在 Chrome 地址栏输入：chrome://flags
   - 搜索 "PWA"
   - 启用所有 PWA 相关标志
   - 重启 Chrome
    `
  } else if (/iphone|ipad|ipod/.test(userAgent)) {
    return `
### iOS 设备更新 PWA 图标指南
1. **Safari 浏览器：**
   - 长按主屏幕上的 Tsuki 的个人空间图标
   - 点击"删除书签"或"移除"
   - 打开 Safari，访问应用网址
   - 点击分享按钮 → "添加到主屏幕"
   - 确认添加

2. **清除 Safari 缓存：**
   - 设置 → Safari → 清除历史记录与网站数据
   - 重新访问网站并安装
3. **完全重置：**
   - 设置 → 通用 → 传输或还原 iPhone → 还原 → 还原主屏幕布局
   - 重新添加 PWA
    `
  }

  return `
### 桌面设备更新 PWA 图标指南
1. **Chrome / Edge：**
   - 在地址栏输入：chrome://apps 或 edge://apps
   - 找到 "Tsuki 的个人空间"
   - 右键 → 删除
   - 重新访问网站
   - 点击地址栏右侧的安装图标
   - 确认安装

2. **清除浏览器缓存：**
   - Ctrl + Shift + Delete
   - 选择 "缓存的图片和文件"
   - 清除数据
   - 重新安装 PWA

3. **完全重置：**
   - 卸载当前 PWA
   - 清除浏览器所有数据
   - 重启浏览器
   - 重新安装 PWA
  `
}

export const isPWAInstalled = () => {
  if (!canUseWindow()) {
    return false
  }

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches
  const navigatorWithStandalone = window.navigator as NavigatorWithStandalone
  const isIOSStandalone = navigatorWithStandalone.standalone ?? false

  return isStandalone || Boolean(isIOSStandalone)
}

export const promptPWAUpdate = () => {
  if (!canUseWindow()) {
    return
  }

  if (isPWAInstalled()) {
    const shouldUpdate = typeof window.confirm === 'function'
      ? window.confirm(`
      检测到新版本的 Tsuki 的个人空间！

      新版本包含：
      - 全新的动漫风格图标
      - 优化的性能
      - 更好的用户体验
      是否现在更新？
    `)
      : false

    if (shouldUpdate) {
      updatePWA()
      if (typeof window.alert === 'function') {
        window.alert('正在更新...请稍后重新打开应用')
      }
    }
  }
}
