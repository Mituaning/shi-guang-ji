module.exports = {
  appId: "com.tsuki.app",
  productName: "Tsuki",
  directories: {
    output: "dist",
    buildResources: "build"
  },
  files: [
    "electron-main.js",
    "preload.js",
    ".next/standalone/**/*",
    "public/**/*",
    "!node_modules/**/*"
  ],
  extraResources: [
    {
      from: ".next/standalone",
      to: "app",
      filter: ["**/*"]
    }
  ],
  win: {
    target: [
      {
        target: "nsis",
        arch: ["x64"]
      }
    ]
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: "Tsuki"
  },
  // 防止打包 node_modules
  npmRebuild: false,
  nodeGypRebuild: false,
  buildDependenciesFromSource: false
};
