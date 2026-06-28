# 找物 (Find Things)

一个简单的物品定位管理应用，用于在固定空间内快速找到物品。

## 功能

- **场景管理**: 创建不同场景（客厅、卧室、车库等）
- **物品记录**: 记录物品位置，支持拍照 + 文字描述
- **全局搜索**: 快速搜索物品名称、描述、位置备注

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npx expo start

# 在模拟器运行
npx expo start --android
```

## 打包 APK

```bash
# 安装 EAS CLI
npm install -g eas-cli

# 登录 Expo 账号
eas login

# 构建 APK
eas build -p android --profile preview
```

构建完成后，从 Expo 网站下载 APK 文件即可安装。
