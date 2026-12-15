# Lab 02 · Routing Grid Graph

## [Start learning online](https://muranfei.github.io/routing-grid-lab02/?en) · [中文版在线学习](https://muranfei.github.io/routing-grid-lab02/zh.html)

[Layers & current](https://muranfei.github.io/routing-grid-lab02/#space) · [Node Workshop](https://muranfei.github.io/routing-grid-lab02/#nodes) · [Python Lab](https://muranfei.github.io/routing-grid-lab02/#python) · [Quiz](https://muranfei.github.io/routing-grid-lab02/#quiz)

Explore a two-layer routing grid through an English video lesson, interactive experiments, Python exercises and a quiz. Switch to 中文 in the top navigation.

## Study offline

Download the repository with **Code → Download ZIP**, extract it and open `docs/index.html` in a modern browser. The lesson and Python exercises work offline. Progress and layouts are stored in your browser.

- **Layers** — Place A at (1, 1) on M1 and B at (8, 6) on M2. Add a via at (8, 1), reverse the supply and try the parallel circuit. Each grid step and via is modeled as 1 kΩ with an external 1 V supply. Arrows indicate conventional current direction. This simplified model is for teaching.
- **Nodes** — Edit pins, nets and blockages, run A* and compare routing overflow.
- **Python Lab** — Solve three exercises with 15 tests in the embedded Skulpt runtime.
- **Quiz** — Review ten questions with explanations and retry missed questions.

## Teaching materials

[Video · 1080p60](docs/Lab02.mp4) · [Subtitles](docs/Lab02.srt) · [Bilingual transcript](docs/transcript.md) · [English guide](docs/notes.html) · [中文讲义](docs/notes-zh.html)

[Python exercises](docs/practice.py) · [中文练习](docs/practice-zh.py) · [Starter grid](docs/starter.json) · [Video production files and rebuild instructions](production/README.md)

## 中文使用说明

点击上方的「中文版在线学习」即可进入课程。离线使用时，下载并解压仓库，打开 `docs/zh.html` 即可学习。空间实验支持独立放置节点和过孔、观察跨层电流、反转电源与比较并联支路。网站在 `docs` 目录，视频动画源码、音轨、时间轴和重建说明在 `production` 目录。

## Attribution

Adapted from [Routing Grid Graph](https://github.com/SJTU-YONGFU-RESEARCH-GRP/eda-learning/tree/main/courses/learn_routing/module01-01-routing-grid) by the contributors to learn_routing / the learning monorepo, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include rewritten narration, bilingual subtitles, new animations, interactive experiments and exercises. Skulpt is distributed under its [own license](docs/skulpt-license.txt).
