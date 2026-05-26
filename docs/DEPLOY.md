# PetCircle 上架指南

## 第一步：注册 Apple Developer

1. 打开 https://developer.apple.com
2. 点 "Account" → "Enroll" → "Individual"
3. 填姓名、地址、身份证号
4. 支付 $99/年（约 ¥688）
5. 等 1-2 天审核通过

## 第二步：部署后端

推荐使用 Railway（免费）：

1. 打开 https://railway.app ，用 GitHub 登录
2. 点 "New Project" → "Deploy from GitHub repo"
3. 选择 `chongxin` 仓库
4. Railway 自动识别 Node.js 项目并部署
5. 记下生成的域名（如 `chongxin.up.railway.app`）
6. 回到项目，更新 `app.json` 中 `extra.apiUrl` 为 `https://你的域名/v1`

## 第三步：首次构建

```bash
# 登录 EAS（需要 Expo 账号，免费注册 expo.dev）
eas login

# 构建生产版 iOS
eas build --platform ios --profile production

# 等待编译完成（约 15-30 分钟）
# 编译成功后会在 Expo 后台生成 .ipa 文件
```

## 第四步：App Store Connect

1. 打开 https://appstoreconnect.apple.com
2. 点 "My Apps" → "+" → "New App"
3. 填写：
   - Platform: iOS
   - Name: PetCircle
   - Primary Language: English
   - Bundle ID: app.petcircle.ios
   - SKU: petcircle.ios.001
4. 填隐私政策 URL：https://495715403.github.io/PetCircle/privacy
5. 上传截图（6.7 寸 + 5.5 寸各 3 张）
6. 设置年龄分级
7. App 审核信息：勾选 Sign in with Apple

## 第五步：提交

```bash
# 自动提交到 App Store Connect
eas submit --platform ios

# 然后在 App Store Connect 网页点 "Submit for Review"
```

## 等待审核

- 通常 1-3 天
- 如果被拒，App Store Connect 会列出具体原因
- 修好后重新提交即可

## 成本估算

| 项目 | 费用 |
|------|------|
| Apple Developer | $99/年 |
| Railway 服务器 | $0（免费额度） |
| EAS Build | $0（免费 30 次/月） |
| 域名 | ¥0（暂时不需要） |
| **总计** | **$99/年** |
