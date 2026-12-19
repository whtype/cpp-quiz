# 网页个人中心

默认只用游客档案，沿用浏览器中已有的刷题进度。昵称和每日目标也保存在本机。今日已答按当天实际提交的次数计算，累计已练按不同题号计算，正确率沿用累计作答统计。

## 换设备继续练习

- **不登录**。在个人中心导出 JSON 文件，换设备后从文件恢复。文件含昵称和答题记录，请自行保管。
- **使用 Puter**。在个人中心点击「连接 Puter」，随后选择「登录或注册 Puter」。在 Puter 窗口完成登录。首次登录的本机账号档案为空，可选择「复制游客进度」。该操作保留游客档案。
- **手动备份**。点击「上传进度」并确认，网站借助 [Puter KV](https://docs.puter.com/KV/set/) 在当前账号的应用空间创建独立备份。另一台设备访问同一网址，登录同一账号后选择「云端恢复」。从多份备份中选择时间，核对题数后确认。不同设备不会自动覆盖或合并记录。
- **撤销**。恢复会替换当前档案的内置选择题记录和未完成练习。个人中心可以撤销最近一次恢复。恢复后同一档案的其他标签页会刷新。正在练习自定义题时，请先完成该轮练习。
- **退出**。点击「退出登录」回到原游客档案。退出不会清理浏览器中的账号数据。不同档案的本机存储分开使用，不能阻止有浏览器访问权限的人读取数据。

备份范围包括内置选择题的累计记录、错题、收藏、未完成的内置题练习、当天答题数、昵称和目标。跨天恢复不会把旧日期的答题数算到今天。导入的题目、混有自定义题目的练习轮次、搜索词、口述和编程草稿不在备份中。云端单份备份受 Puter KV 大小限制，大文件请使用文件迁移。

网站默认使用 [Puter.js v2](https://docs.puter.com/Auth/signIn/) 的第三方登录窗口。无需站长创建项目或提供密钥。仅在主动连接或恢复上次登录时加载 SDK，登录本身不上传进度。第三方服务受其网络可用性、条款与账号配额限制。关掉登录窗口可继续使用游客模式。

## 可选的邮箱登录

以下配置会将 Puter 入口切换为 Supabase 邮箱登录。此模式仅支持文件备份。

1. 在 Supabase 项目的 Authentication 中启用 Email 和邮件链接登录。若允许新用户注册，第一次登录会创建账号。公开运营前配置 SMTP，验证发件域名和限流规则。
2. 将 Site URL 设为部署地址，在 Redirect URLs 中允许对应的回调地址，例如 `https://whtype.github.io/cpp-quiz/`。回调使用当前页面的域名和路径，保留末尾斜杠。本地调试时另加本地地址。
3. 仅将项目 URL 和可公开的 publishable key 填入 [site/account-config.js](../site/account-config.js)。请勿填入 service_role、secret key 或数据库密码。题库配置独立，账号功能无需建立刷题记录表。
4. 重新部署，确认右上角个人中心出现邮箱登录。使用同一浏览器打开最新邮件里的链接，检查成功回调、刷新后的状态、退出登录及游客进度。若服务不可用，网站可继续用游客档案刷题。

```js
var QUIZ_ACCOUNT={
  url:'https://项目标识.supabase.co',
  publishableKey:'sb_publishable_填入项目的公开密钥'
}
```

登录采用 PKCE。邮箱与认证会话由 Supabase Auth 管理。此模式下昵称、目标、进度、错题、收藏、草稿和导入题目按用户 ID 在本机分开保存。退出当前浏览器后恢复游客档案，原账号数据仍留在浏览器。分区不能阻止能访问浏览器存储的人读取数据，请避免在公共电脑上保存私人内容。清除网站数据会删除本地档案。

## 认证依赖

[site/supabase-auth.min.js](../site/supabase-auth.min.js) 仅在启用登录后加载。可在空临时目录重建，用下面的命令安装指定版本，写入入口文件 `auth.js` 后打包。

```sh
npm install --save-exact @supabase/auth-js@2.120.1 esbuild@0.25.12
```

```js
import { AuthClient } from "@supabase/auth-js"
window.QuizAuthClient = AuthClient
```

```sh
npx esbuild auth.js --bundle --platform=browser --format=iife --minify --legal-comments=inline --outfile=supabase-auth.min.js
```

将 Supabase Auth 和 tslib 的许可证保留在文件头，再替换仓库内的构建产物。运行 `node tools/test-web.js` 验证游客档案和模拟登录流程。
