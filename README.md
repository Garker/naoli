# 脑力小站

一个本地优先的中文脑力训练网站。首页展示今日次数、累计用时、连续天数和最近三次训练。所有成绩仅供个人训练参考。

[在线训练](https://garker.github.io/naoli/) · [桌面预览](docs/desktop.png) · [手机预览](docs/mobile.png)

![扫码打开脑力小站](docs/qr.png)

## 本地运行

建议使用 Node.js 22.12+ 或 24 及 Bun 1.3。依赖由 `bun.lock` 锁定，无需数据库、密钥或账号。

```sh
bun install --frozen-lockfile
npm run dev
```

打开终端显示的地址，默认是 http://localhost:5173 。使用手机访问时，在可信局域网内运行 `npm run dev -- --host`，打开终端显示的局域网地址。浏览器将不同协议、域名或端口视为独立的数据来源。

| 命令                | 用途                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| `npm run typecheck` | 严格 TypeScript 检查                                                                                |
| `npm run lint`      | ESLint 和 Hooks 规则                                                                                |
| `npm test`          | Vitest 单元测试                                                                                     |
| `npm run test:e2e`  | Playwright 端到端测试，需本机安装 Google Chrome。自动启动或复用本地开发服务器，使用独立浏览器上下文 |
| `npm run format`    | 用 Prettier 格式化源码和配置                                                                        |
| `npm run build`     | 类型检查并生成生产目录 dist                                                                         |
| `npm run preview`   | 本地预览构建结果                                                                                    |

## GitHub Pages 部署

将代码推送到 main 后，GitHub Actions 自动安装锁定的依赖，运行 ESLint、单元测试和类型检查，再将 dist 发布到 Pages。仓库的 Settings → Pages → Source 需选择 GitHub Actions。

本地执行 `npm run build:pages` 和 `npm run preview` 可以预览 Pages 版本。该构建使用相对资源路径和 HashRouter，刷新 [斯特鲁普测试](https://garker.github.io/naoli/#/train/stroop) 或 [舒尔特方格](https://garker.github.io/naoli/#/train/schulte) 时仍能加载页面。

普通构建使用 `npm run build`。部署时发布 `dist/` 中的文件。项目使用 BrowserRouter，静态托管需将不存在的路径回退到 `/index.html`，以支持直接打开详情页。训练、设置与记录页按路由懒加载。

## 训练与统计

- 斯特鲁普测试支持颜色、文字、混合模式。点击或按对应数字键作答。每十题随机排列四道一致题与六道不一致题，相邻题的文字和墨色组合不会重复。简单、普通、困难分别有 3、5、7 种颜色，困难每题限 3 秒。倒计时结束自动结算，自由训练答题后点击「结束训练」结算。
- 反应时间以毫秒保存，使用有效训练时间之差。超时记错。平均、最快、分组平均和干扰效应均只统计正确作答。干扰效应等于不一致题均值减去一致题均值，允许负数，缺少样本时显示「—」。
- 舒尔特方格有 3×3 到 7×7 五档，使用 Fisher-Yates 洗牌。正序、倒序和隐藏模式显示计时，练习模式不限时且隐藏计时。完成后显示总用时、错误次数及相邻两次点击的平均间隔，包括错误点击。历史最佳包含本次，历史平均不含本次，两者均限定在相同模式、相同难度及本次以前的记录范围内。
- 目标点击测试（`/train/aim`）可选数量、限时和生存模式。数量模式比较完成指定命中数所需时间，限时与生存模式比较命中数。误点不换目标，超时不计入点击命中率。生存模式按难度从 3200、2500、2000、1000 毫秒起步，每个目标缩短 5%，最低 260 毫秒，连续漏掉三个目标结束。
- Go/No-Go 测试（`/train/gonogo`）看到绿色圆形按空格或点击测试区，看到红色三角形不操作。正式序列按总轮数的 75% 四舍五入分配 Go 刺激。提前操作结束当前轮，单独记错。命中率与遗漏率以 Go 轮数为分母，抑制率与冲动率以 No-Go 轮数为分母。反应时间及总体标准差只计算 Go 命中。
- 选择反应测试（`/train/choice`）可选方向、数字、颜色和图形。按提示使用方向键、数字键或屏幕按钮。各刺激的轮数相差最多一次，错选和超时分别统计。选择反应与 Go/No-Go 的练习均不保存，正式训练以正确率比较成绩。
- 所有游戏均先倒数 3 秒。按 Esc 或切换窗口自动暂停，手动恢复后继续。重新开始和退出会丢弃未完成的一局。计时使用 performance.now()，刷新画面的帧频不参与累加。
- 记录页的最优值、日历及列表遵循当前筛选条件。折线图展示最近 30 次，未选择游戏时默认显示最近训练的游戏。方格以总秒数、斯特鲁普以正确率为纵轴。三款反应训练的趋势图默认取最近一次匹配的配置，只比较同模式、难度、目标数、时长或轮数的记录，可切换至平均正确反应时间。
- 日期按设备本地时间归属到训练完成日。今天还未训练时，连续天数从昨天回溯。

## 数据和隐私

Zustand persist 把偏好和训练明细写入当前浏览器 LocalStorage 的 `naoli-v1`。没有跨设备同步或后台上传。设置和训练记录页可导出全部记录为 JSON，包含每次作答或点击，不含偏好。导出用于离线留存，当前没有导入功能。清空全部需二次确认，保留偏好。浏览器清理或隐私模式退出可能丢失数据，若出现存储空间警告请及时导出。

## 代码结构

| 路径                                | 责任                                                                       |
| ----------------------------------- | -------------------------------------------------------------------------- |
| src/router、src/layouts             | 路由、全局主题、导航和专注训练布局                                         |
| src/pages                           | 首页、训练配置与调度、训练结果、历史和设置                                 |
| src/components                      | 选项、训练外壳、记录、热力图、Recharts 趋势图                              |
| src/components/ui                   | 通过 shadcn/ui New York 注册表引入的 Button、Switch、Dialog，基于 Radix UI |
| src/games 下的五个游戏目录          | 各自的 logic.ts 规则与统计、Play.tsx 交互及单元测试                        |
| src/hooks、src/utils                | 时钟与页面生命周期、反馈音、随机算法和格式化                               |
| src/types、src/services、src/stores | 配置与记录的可辨识联合类型、记录统计及导出、持久化                         |
| src/index.css、public               | Tailwind CSS v4、主题变量、断点布局及本地 SVG 插画                         |
| e2e                                 | Chrome 桌面、移动视口和触控流程                                            |

## 新增训练游戏

1. 在 `src/types/index.ts` 注册游戏标识和中文名，增加模式、难度、配置及记录类型，扩展 Config、Training 和 Preferences。为新增偏好提供旧数据兼容或迁移逻辑。
2. 在 `src/games/<id>/logic.ts` 实现不依赖 React 的生成、判定、终止条件和统计函数，编写相邻的 Vitest 测试。
3. 在同目录的 Play.tsx 复用 useClock 和 Session。只在 running 阶段接收输入，完成时调用 clock.finish、recordMeta 和 controls.complete，退出及重新开始交给外壳。
4. 在 Train.tsx 加入默认配置、复训配置、选项和游戏组件。在 Home、Rules、Settings 注册入口、说明及默认难度。训练路由已接受动态 game 参数。
5. 在 services/records、Records、History、Trend、Result 中处理新成绩的单位、优劣方向、比较条件和明细。通过已有游戏的测试，并补充新游戏的桌面与触控端到端测试。

## 组件许可

shadcn/ui 组件遵循 MIT 许可，见 [第三方许可](THIRD_PARTY_NOTICES.md)。其余依赖的许可随包分发。
