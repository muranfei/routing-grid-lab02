# Routing Grid Graph · 布线网格图

## 00:01

This tiny bend in a wire hides a change of layers.

这条线拐了个弯，背后却藏着一次换层。

## 00:05

Watch what happens when we tilt the grid.

把网格倾斜过来，看看会发生什么。

## 00:08

The blue wire and the green wire sit on different layers.

蓝线和绿线位于不同的金属层。

## 00:12

A tiny connection called a via joins them.

连接它们的小结构叫作过孔。

## 00:16

In lab two, we'll build the graph behind this route.

在第二个实验中，我们来构建这条路径背后的布线图。

## 00:20

Start with twelve columns and eight rows of grid points.

先画出十二列、八行格点。

## 00:24

Each point has an x coordinate and a y coordinate.

每个格点都有横坐标 x 和纵坐标 y。

## 00:27

Start at one, one. Move three steps to the right.

从 (1, 1) 出发，向右走三步。

## 00:32

In our model, horizontal tracks belong to M1.

在这个模型里，水平轨道属于 M1 层。

## 00:35

Now stop at four, one. How do we turn upward?

停在 (4, 1)。怎样才能转向上方？

## 00:40

Keep both coordinates fixed, and follow the via up to M2.

保持平面坐标不变，沿过孔升到 M2 层。

## 00:44

On M2, follow the vertical track for four steps.

在 M2 层，沿垂直轨道走四步。

## 00:48

We arrive at four, five. Let's look from above again.

到达 (4, 5)。我们再从上方看。

## 00:53

That's seven track edges and one via.

这条路径经过七条轨道边和一个过孔。

## 00:56

Now count the edges in the entire grid, before adding obstacles.

现在先不加障碍，算一算整张网格的边数。

## 01:01

Focus on a single row. There are twelve points.

只看一行，这里有十二个点。

## 01:05

An edge connects two adjacent points. Count the gaps.

一条边连接两个相邻点。数一数中间的间隔。

## 01:10

Twelve points give us eleven horizontal edges.

十二个点之间有十一条水平边。

## 01:14

Across eight rows, that's eighty-eight edges on M1.

一共八行，所以 M1 有八十八条边。

## 01:19

For M2, count the gaps in one column.

计算 M2 时，先看一列的间隔。

## 01:22

Eight points give us seven vertical edges.

八个点之间有七条垂直边。

## 01:26

Twelve columns give us eighty-four edges on M2.

一共十二列，所以 M2 有八十四条边。

## 01:30

Together, that's a hundred and seventy-two track edges.

两层合计一百七十二条轨道边。

## 01:35

Walking back along an edge doesn't create a new one.

沿原路返回，不会多出一条边。

## 01:38

Store the endpoints in a consistent order to avoid counting twice.

按固定顺序存储端点，避免重复计数。

## 01:44

Now select the point at four, two. It has four neighbors.

现在选择 (4, 2)，它有四个邻点。

## 01:48

Place a two-by-two blockage just to its right.

紧贴它的右侧，放入一个二乘二的禁布区。

## 01:52

The point at five, two is blocked. How many neighbors remain?

格点 (5, 2) 被挡住了。还剩几个可达邻点？

## 01:58

Three. You can go left, up, or down.

三个。可以向左、向上或向下走。

## 02:03

Even an open track has a limit. That's its capacity.

可用轨道也有使用上限，这就是容量。

## 02:07

Suppose two nets share this blue edge.

假设两条网络共用这条蓝色的边。

## 02:10

In the code example, capacity is one. One use is over the limit.

代码样例的容量为一，使用量超出了一次。

## 02:15

The browser lab allows two, so the overflow drops to zero.

浏览器实验的容量是二，溢出量降为零。

## 02:20

Try it in the browser. Select A and check its neighbors.

打开浏览器实验，选中 A，查看它的邻点数。

## 02:25

Run the router, then inspect the total overflow.

运行布线器，查看总溢出量。

## 02:30

If you're coding, add an edge to the right and one above.

如果自己编程，就向右和向上各添加一条边。

## 02:34

Skip any edge that would cross the grid boundary.

跳过所有越过网格边界的边。

## 02:38

Here's a quick check. How many edges span six points in a row?

考考你，一行六个点之间有多少条边？

## 02:44

Five. Count the gaps, and you'll get the right answer.

五条。数清点之间的间隔，就能得到答案。

## 02:48

Next, we'll connect real pin locations to this grid.

下一课，我们把引脚位置映射到这张网格上。

Adapted from [learn_routing 课程贡献者](https://github.com/SJTU-YONGFU-RESEARCH-GRP/eda-learning/tree/main/courses/learn_routing/module01-01-routing-grid) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
