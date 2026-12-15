# Lab 02 · Routing Grid Graph

## Version 3 · Node Workshop

The 02:21–02:30 sequence uses two captures of the English Node Workshop. To update the demonstration, capture the initial layout and routed result at the same size as the two workshop PNG files. Adjust the cursor and highlights in full.cjs to match the new controls. Check the result with `node full.cjs still 148 preview.png`. The build commands below require Node.js, Canvas and FFmpeg. Adjust the subtitles in time.json. The English voice, music and premix are separate WAV files.

## 第二版新增镜头

- 00:57–01:34　两张轨道图层从纸面升起，行与列分批铺开。每条小弧线标记相邻两点之间的一段。见 sheet()。
- 01:35–01:44　两支反向箭头归并到同一个轨道键。见 bridge()。
- 01:44–02:03　金色光点接近禁布区后返回，随后显示剩余的三个邻点。立体障碍块的高度是视觉示意，光点用于表示邻接检查。见 flight()。
- 02:03–02:21　A、B 两个色块分别代表占用同一条边的两次使用，容量提高后第二个色块归位。见 capacity()。
- 02:30–02:55　逐行枚举边，从已完成的图中抽出六个点用作自测。见 finish()。

## 使用说明

主片时长 2 分 55.10 秒，分辨率 1920 × 1080，每秒 60 帧。英文合成配音，中英双语字幕已烧录。SRT 供翻译和重新剪辑，播放主片时可关闭播放器的外置字幕，避免重复显示。

- `script.txt` 每行包含英文和中文，按竖线分隔。正式渲染读取 `time.json` 中的 en 和 zh。单独改字幕字词时修改 JSON 即可。
- `time.json` 保存 40 个分句的开始时间 t、语音结束时间 e 和下一句起点 next，单位为秒。旁白为 en-US-AvaMultilingualNeural 合成。替换配音时请保留与镜头相符的节奏。
- `narration.wav` 为英文旁白干声，`score.wav` 为原创音乐和提示音，`mix.wav` 为成片采用的预混音。三份音频从零秒对齐，采样率 48 kHz。
- `full.cjs` 为按时间绘制的矢量动画源文件，包含正投影、旋转、分层、过孔与轨道生成逻辑。公式及部分镜头采用绝对时间。修改片长时请同步修改这些时间和章节表。
- `workshop-a.png` 和 `workshop-b.png` 为本站节点实验运行 Route A* 前后的界面。光标和高亮框由动画绘制。
- `chap.txt` 为 FFmpeg 章节和来源元数据。片尾摘要中的 172 条边对应加入障碍前的完整网格，过孔单独计数。

## 重点镜头

| 时间 | 教学任务 |
|---|---|
| 00:00–00:20 | 由弯折引入换层，平面网格倾斜，M1 与 M2 分离后合拢。 |
| 00:20–00:36 | 在 12 列、8 行的网格上从 (1,1) 向右走三段。 |
| 00:36–00:56 | 靠近 (4,1)，展示金色过孔，沿 M2 走到 (4,5)，回到俯视图。 |
| 00:56–01:35 | 用浅色教材图解推导 11 × 8 = 88、7 × 12 = 84，以及 88 + 84 = 172。 |
| 01:35–01:44 | 同一条轨道边可反向经过，边键按固定顺序存储。 |
| 01:44–02:03 | 禁布区覆盖 x = 5、6 和 y = 2、3，(4,2) 的可达邻点从 4 变成 3。 |
| 02:03–02:21 | 两个网络共用一条边的自拟示例。分别代入代码样例容量 1 与浏览器容量 2。 |
| 02:21–02:30 | 本站实验起始状态中 A 有四个邻点。运行 A* 后六条网络连通，共 3 个过孔，溢出为零。 |
| 02:30–02:38 | 编程示意，向右与向上枚举，检查边界。 |
| 02:38–02:55 | 用一行六个点进行自测，结尾衔接引脚接入。 |

## 本地渲染

动画使用 Node.js、@napi-rs/canvas 和 FFmpeg（含 libx264）。制作时使用 Windows、Node.js 24、Arial、Consolas、微软雅黑，其他系统请先确认中文字体。将 FFmpeg 加入 PATH 或在 time.json 中填写 ff 字段的可执行文件路径。进入解压目录后执行下面的命令。四段视频用相同的编码参数拼接。

```sh
npm install @napi-rs/canvas@0.1.100
node full.cjs still 10.8 poster.png
node full.cjs render 0 56 a 60
node full.cjs render 56 93.6 paper-2 60
node full.cjs render 93.6 139.8 meter-2 60
node full.cjs render 139.8 175.1 close-3 60
ffmpeg -y -f concat -safe 0 -i videos.txt -i mix.wav -f ffmetadata -i chap.txt -map 0:v:0 -map 1:a:0 -map_metadata 2 -map_chapters 2 -c:v copy -af volume=-0.65dB -c:a aac -b:a 224k -movflags +faststart Lab02-rebuild.mp4
```

## 资料来源与改编说明

原课程由 contributors to learn_routing / the learning monorepo 提供，见[许可文件](https://raw.githubusercontent.com/SJTU-YONGFU-RESEARCH-GRP/eda-learning/main/courses/learn_routing/LICENSE)与 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本版重写解说词，增加中文翻译、自拟路径、换层与公式推导演示、练习及音乐。分层间距及轨道粗细为教学示意。界面截图来自新版教学网站的节点实验。

- [原课](https://yongfu-li.github.io/eda-learning/courses/learn_routing/labs/routing-grid/index.html)
- [讲稿及配套资料](https://github.com/SJTU-YONGFU-RESEARCH-GRP/eda-learning/tree/main/courses/learn_routing/module01-01-routing-grid)
- [代码与轨道样例](https://github.com/SJTU-YONGFU-RESEARCH-GRP/eda-learning/tree/main/courses/learn_routing/common)
- [在线实验](https://yongfu-li.github.io/eda-learning/tools/routing-grid/)
- [浏览器参数](https://yongfu-li.github.io/eda-learning/assets/detailed-routing-core.js)

