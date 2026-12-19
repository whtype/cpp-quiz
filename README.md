# C++ 刷题网站

手机、平板和电脑浏览器均可直接练习，无需登录或安装。原微信小程序仍保留。

**[打开 C++ 刷题网站](https://whtype.github.io/cpp-quiz/)** · [数组练习](https://whtype.github.io/cpp-quiz/#chapter/arrays) · [异常处理](https://whtype.github.io/cpp-quiz/#chapter/exceptions) · [面试自测](https://whtype.github.io/cpp-quiz/#interview)

直接把这个链接发给别人，用手机或电脑浏览器打开即可，无需启动本地服务。网页端会自动在当前浏览器保存练习记录。换设备前可在个人中心备份，清除网站数据会丢失本机记录。

点击右上角“分享”可复制网址或保存分享图。进入章节和面试自测后，分享按钮会生成对应入口的二维码。链接不包含作答内容或个人记录。

[![C++ 刷题网站分享图](site/share.png)](https://whtype.github.io/cpp-quiz/)

## 选择题练习

电脑端从左侧选择章节，手机端用题库上方的章节菜单。按 `/` 聚焦搜索框。点击右上角头像打开个人中心，可设置本机昵称、每日目标，查看练习统计，或直接进入错题本和收藏。月亮或太阳图标可切换明暗主题。

**换设备继续练习**。在个人中心选择「导出文件」，在另一台设备选择「从文件恢复」。也可以连接 Puter，登录后先复制游客进度，再点「上传进度」。另一台设备登录同一账号，点「云端恢复」选择备份。每次上传独立保存，需要手动恢复，详见[账号与备份](docs/ACCOUNT.md)。

- 首页可按题号、题干关键词或知识点搜索，叠加章节、知识点、难度、题型与状态筛选。点击某题从这里顺序练习最多 10 题，随机练习优先抽取未练题。交卷后可沿用本轮筛选继续练习。
- 单选和判断即时判分，多选确认后标出漏选和误选。可开启“答对自动下一题”，等待 1.8 秒，按 Esc 可暂停本次跳转。答错和最后一题都会停下。
- 键盘 A–H 或数字 1–8 选择，回车确认多选或前进，左方向键返回，右方向键在已答题上前进，S 收藏。
- 今日目标默认为 20 次作答，可选 5、10、20、30 或 50 次，跳过不计入今日目标。交卷后未答题按错题计分，可只重练本轮错题。错题本优先练习累计错误次数多的题，答对后自动移出。

## 其他练习功能

- [面试自测](https://whtype.github.io/cpp-quiz/#interview) 含 500 道口述题和 7 道手写题，覆盖 12 个 C++ 章节。每轮最多 5 题。先独立回答，再核对示范、原理和误区，逐轮展开两次追问。网页按本轮所需章节加载新增题，可跳到相关知识点练代码。
- 完成一轮后可查看逐题自评，选择“只重练薄弱题”。先练“还不会”，再练“需巩固”。重练答完后可以对照上次填写的草稿。
- 根据自评安排在 1、3 或 7 天后复习，到期题优先。章节草稿与进度自动保存，自评不会计入选择题正确率。
- 修正 20 道旧题的标准前提、解析或单选歧义，保留全部题目 ID。

- **3021 道内置选择题**。在原有 1261 题基础上，新增 88 组 C++17 对照练习，每组 20 题。可直接练[二维数组](https://whtype.github.io/cpp-quiz/#chapter/arrays/matrix)、[指针自增](https://whtype.github.io/cpp-quiz/#chapter/pointers/increment)或[异常与栈展开](https://whtype.github.io/cpp-quiz/#chapter/exceptions/unwind)。
- [基础语法](https://whtype.github.io/cpp-quiz/#chapter/basics)有 250 题，可按知识点选题，例如[循环与跳转](https://whtype.github.io/cpp-quiz/#chapter/basics/loops)和[输入与输出](https://whtype.github.io/cpp-quiz/#chapter/basics/io)。共 1247 道[读代码猜输出](https://whtype.github.io/cpp-quiz/#chapter/trace)与章节交叉，题号只计一次。
- [手写实战](https://whtype.github.io/cpp-quiz/#coding/basics)另有 12 道独立编程练习。填写实现后下载带测试的 C++17 文件，在本地编译运行。网页不上传代码。
- 首页一个主按钮：开始刷题；有未完成进度时显示继续上次。
- 可选基础、进阶、挑战或全部难度。12 个 C++ 章节之外，另有数据结构与算法、操作系统、网络与数据库、编译与工程 4 个拓展专题。交叉题按题号去重统计。
- 150 道原创场景题均含解析、追问及回答要点、参考资料；其中 74 道含代码，26 道多选。
- 网页每轮可选 10、20、50 题，优先未做题，其次按作答次数从少到多。可练题量较少时按实际题量出题。
- 首页进度按**练过的不同题目**统计，正确率仍按累计作答次数统计。

| 分类 | 内置题量 |
|---|---:|
| C++ 语法基础 | 2091 |
| 算法与数据结构 | 230 |
| 面试核心 | 490 |
| 现代 C++ | 210 |

难度分布：基础 757、进阶 1469、挑战 795；“全部难度”包含所有难度。

## 推荐用法

1. 首页直接点“开始刷题”，默认从基础开始，每轮 20 题。可在[章节练习](https://whtype.github.io/cpp-quiz/#learn)修改章节、难度和题数。
2. 点选答案或按 A–H，按回车确认多选或进入下一题。答题卡可以跳转，未答题交卷时计错。结果页可只看错题。
3. 做错的题到错题本复习，退出后可继续未完成的练习。
4. 想专项练习，在首页选择数组、字符串、函数、指针与引用、类、内存管理、STL、模板、异常处理等章节。切换章节默认全部难度，也可以单独选基础、进阶或挑战。

## 怎样用来准备面试

一次只练一章。先做 10 道选择题，再独立写出本章的实战题，最后用自己的话回答一个追问。例如先做[数组](https://whtype.github.io/cpp-quiz/#chapter/arrays)，再写[把空位移到末尾](https://whtype.github.io/cpp-quiz/#coding/arrays)，解释为什么写指针不会覆盖未读数据。

用支持 C++17 的编译器编译下载的文件，例如运行 `g++ -std=c++17 -pthread arrays.cpp -o arrays`。执行生成的程序，看到 PASS 表示通过文件中的断言。再补一个自己的测试。

口述题先用自己的话解释原因和边界，手写题先完成代码再对照参考实现，并在自己的 C++17 环境编译、运行边界用例。读懂解析但不能独立回答时，选“还不会”或“需巩固”。

自测是个人评价，不自动判定代码正确，也不是面试通过率；仍需结合真实项目经历与算法实现练习。网页版与微信小程序均提供自测入口。

## 题目质量

“面试真题”已更名为“面试核心”：旧题没有逐题出处，不能作为公司真题宣传。

本次修正了虚函数分派、对象布局假设、inline、空指针调用、C++17 extract、volatile 与协程性能等错误或不严谨表述。两组完全相同的题干改为同主题场景题，旧 ID 保留。场景题的参考链接用于延伸阅读，并不表示原网站提供了该题或已人工背书。

[质量说明与验证记录](docs/QUALITY.md) 记录审查范围和已知限制。结构校验不能证明所有技术结论；原有 600 题仍需要持续逐题复核。

## 本地使用

**微信小程序**：微信开发者工具导入本目录，入口为 `app.json`。真机在线题库需配置合法域名或云函数，见 [UPLOAD.md](UPLOAD.md)。

**浏览器预览**：打开 `index.html`，或运行：

```sh
python -m http.server 8765 --bind 127.0.0.1
```

然后访问 `http://127.0.0.1:8765/`。`#learn` 可直达章节和难度选择。网页与微信共用题库和记录规则，网页通过 localStorage 保存实际记录。推送 main 后由已有 GitHub Pages 自动部署。

## 题库加载

首页载入选择题索引和可搜索的标题摘要，刷题时按需拉取对应分片并按版本缓存。本地题目仍在仓库中，基础功能无需数据库。修改分片后运行 `node tools/build-catalog.js` 并提交更新的索引（`site/catalog.js` 和 `site/titles.js`）。云端扩充方式见[数据说明](docs/BANK.md)。

## 上传前检查

```sh
node check.js
node tools/test-resume.js
node tools/test-interview.js
node tools/audit-bank.js
node tools/test-web.js
node tools/test-interview-practice.js
node tools/test-cpp-content.js
node tools/build-catalog.js --check
node tools/test-trace.js
node tools/test-cases.js
node tools/test-labs.js
node tools/test-cpp-solutions.js
```

覆盖页面四件套、JS/WXML、题目结构、旧 ID 查询链路、续做、筛选、随机全部、跳过入错题本、重复提交、后台计时、导入及去重等。开发工具真机检查仍需单独完成。

## 主要文件

- `data/questions.js`：题库装配和稳定 ID 索引。原题见 `data/bank/core*.js`。
- `data/bank/*-interview.js`：150 道场景题。
- `data/bank/practice-*.js` 与 `data/cases.js` 组合成 1760 道代码对照练习。
- `data/bank/*-drills.js`：250 道按章节编写的专项题。
- `utils/learning.js`：两端共享的知识点、筛选、分领域抽题。
- `pages/learn/`：章节和难度选择；`pages/practice/`：练习和考试。
- `utils/store.js`：本地记录；保留原存储键，不迁移或清空历史数据。
- `utils/adapter.js`、`utils/sources.js`：导入适配和在线加载。
- `preview-learning.js`、`preview-learning.css`：浏览器章节和难度选择。

- `index.html`、`site/` 包含网站首页、导航、答题卡、样式及分享素材。旧 `preview.html` 自动跳转，保留参数和章节链接。
- 二维码在浏览器本地生成，使用 [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator)（MIT）。

- `web-storage.js`：浏览器存储适配；`web-runtime.js`：真实记录、结果、续做及导入。

- `data/interview-cards.js`、`data/interview-bank.js` 与 `data/interview/` 组成 507 道面试自测题，独立于 3021 道选择题。500 道口述题各有独立的第一轮追问，第二轮有 245 种专题延伸问题。追问不计入题量。
- `utils/interview.js`：两端共用的自测、草稿、章节进度与复习顺序。
- `pages/interview/`、`preview-interview.js/css`：小程序与网页自测界面。
