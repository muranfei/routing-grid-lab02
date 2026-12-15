# Lab 02 · Python 3
# 完成每个函数并比较预期输出。

grid = {"width":12,"height":8,"capacity":2,"nodes":{"A":[1,1],"B":[8,1],"C":[1,5],"D":[8,5],"E":[4,3],"F":[7,3]},"blocks":[[5,2],[6,2],[5,3],[6,3]],"nets":["AB","CD","AC","BD","AD","EF"]}

# 轨道计数
# 输入正整数 nx、ny，返回列表 [M1 水平边数, M2 垂直边数]。只算完整底图，不含过孔。
def counts(nx, ny):
    horizontal = nx * ny  # 修改这里
    vertical = 0          # 修改这里
    return [horizontal, vertical]

print(counts(12, 8))
print(counts(12, 8), "expected", [88,84])
print(counts(1, 1), "expected", [0,0])
print(counts(1, 5), "expected", [0,4])
print(counts(6, 1), "expected", [5,0])
print(counts(3, 7), "expected", [14,18])

# 可达邻点
# 在 12 × 8 网格上检查四个正交方向。blocks 是禁布坐标列表，起点被挡时返回 0。
def neighbors(x, y, blocks):
    count = 0
    for dx, dy in [(1,0), (-1,0), (0,1), (0,-1)]:
        p = [x + dx, y + dy]
        # 补充边界和障碍检查
        count += 1
    return count

print(neighbors(4, 2, [[5, 2]]))
print(neighbors(4,2,[[5,2]]), "expected", 3)
print(neighbors(0,0,[]), "expected", 2)
print(neighbors(11,7,[[11,6]]), "expected", 1)
print(neighbors(5,2,[[5,2]]), "expected", 0)
print(neighbors(6,4,[]), "expected", 4)

# 总溢出
# usage 列表包含各条边的使用量。每条边的容量都是 cap，请返回总溢出量。
def overflow(usage, cap):
    total = 0
    for u in usage:
        total += u - cap  # 修改这里
    return total

print(overflow([2, 0, 3], 1))
print(overflow([2,0,3],1), "expected", 3)
print(overflow([0,0],2), "expected", 0)
print(overflow([],1), "expected", 0)
print(overflow([4,3,1],2), "expected", 3)
print(overflow([2],2), "expected", 0)

# 自由练习
# 全局字典 grid 含 width、height、nodes、nets、blocks 和 capacity。返回工坊修改布局后，重新运行即可读取新数据。
print("Nodes:", grid["nodes"])
print("Nets:", grid["nets"])
print("Capacity:", grid["capacity"])

free = grid["width"] * grid["height"]
free -= len(grid["blocks"])
print("Free points:", free)
