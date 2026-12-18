# Flex Remix 图标库

[打开图标库](https://li2698677688-eng.github.io/flex-remix/) · [团队缺图清单](https://li2698677688-eng.github.io/flex-remix/#missing)

按用途浏览 21 个分类，输入中文或英文搜索。点开图标可以复制 SVG 源码或下载原文件。

## 记录缺图

1. 点击「记录缺图」。如果从搜索结果进入，系统会带入关键词和当前分类。
2. 填写名称和使用场景。有同名记录时可以打开原记录补充说明。
3. 点击「去 GitHub 提交」，登录后保留标题中的 `[缺图]`，点击「Create」确认。任何人都能看到这条记录，请勿填写敏感信息。
4. 返回清单查看进度。若网络暂时不可用，可以稍后刷新或直接查看 [GitHub Issues](https://github.com/li2698677688-eng/flex-remix/issues)。

## 集中补齐

1. 在「待补齐」里搜索分类或名称，复制当前清单或导出 CSV。清空搜索即可导出全部待补项。
2. 维护者确认图标来源、授权和命名后，在 `docs/catalog.js` 对应分类的 `icons` 数组中批量添加记录。沿用已有的 `file`、`name` 和 `svg` 字段，使用唯一的相对文件名、中文名和经过检查的静态 SVG 源码。按需更新署名和 `docs/search.js` 搜索词。
3. 在仓库根目录运行 `python3 -m http.server 8080 --bind 127.0.0.1 --directory docs`，访问 [本地预览](http://127.0.0.1:8080/)，核对搜索、预览与下载。提交到 main 后，GitHub Pages 从 docs 目录发布。
4. 确认新图标已上线，再将对应 Issue 标为完成。刷新后记录移至「已补齐」。关闭为重复或不计划处理的记录会被排除。提交需求不会自动生成图标。

## 图标来源

Icons by [Streamline](https://www.streamlinehq.com/)，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。[原始图标仓库](https://github.com/webalys-hq/streamline-vectors/tree/52d750c9ce051e51cb181b7a78932120c48541d0) 提供 Flex Remix 矢量图形。本站保留原始 SVG，另加中文名称、用途分类和搜索词。使用图标时请保留相应署名和授权链接。

## 自制补充图标

「导航与操作」中的「朋友·面性」和「朋友·线形」为本站自绘的双人头像，均采用 14 × 14 画布。面性版适合导航选中态，线形版适合未选中态。两枚图标的文件名分别为 `friends-solid.svg` 和 `friends-line.svg`，可在图库搜索「朋友」找到。

搜索「自制」可查看全部补充图标。下表对应缺图记录 #2 至 #9，文件位于 `docs/catalog.js` 的 `custom/` 命名空间。均使用 14 × 14 透明画布、纯黑图形和圆角端点，主轮廓宽 1.25，独立符号和声波宽 1.5–1.6。

| 名称 | 分类 | SVG 文件名 | 用途 |
| --- | --- | --- | --- |
| 加号 | 消息与通知 | `add-plus.svg` | 添加会话或附件 |
| 互动 | 消息与通知 | `interaction-chat-heart.svg` | 点赞、评论等互动提醒 |
| 右箭头 | 导航与操作 | `arrow-right.svg` | 前往下一页 |
| 更多 | 导航与操作 | `more-horizontal.svg` | 展开更多操作 |
| 游戏手柄 | 游戏与成就 | `gamepad-controller.svg` | 游戏入口。表示无线连接时用原有的「无线游戏手柄」 |
| AI 语音 | 人工智能与编程 | `ai-voice-wave.svg` | 智能语音输入或合成 |
| 折叠手机 | 设备与网络 | `foldable-phone.svg` | 横向展开的折叠屏设备 |
| 关闭 | 导航与操作 | `close-x.svg` | 关闭弹窗、面板或预览 |

「互动」使用 Streamline 的 Chat Bubble Typing Oval 气泡轮廓，将圆点改为爱心。「AI 语音」使用 AI Generate Portrait Image Spark 的星芒，将人像改为声波。两枚改编图标在 SVG 的 `desc` 中保留了出处、改动和 CC BY 4.0 链接。其余六枚为本站绘制。

验收时检查文件名唯一、按表中名称能搜索到图标、20 和 56 px 下图形完整，并核对复制和下载的内容均与 `svg` 字段一致。
