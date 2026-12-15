# Lab 02 · Python 3
# Complete each function and compare its output with the expected values.

grid = {"width":12,"height":8,"capacity":2,"nodes":{"A":[1,1],"B":[8,1],"C":[1,5],"D":[8,5],"E":[4,3],"F":[7,3]},"blocks":[[5,2],[6,2],[5,3],[6,3]],"nets":["AB","CD","AC","BD","AD","EF"]}

# Count edges
# Given positive integers nx and ny, return [horizontal edges, vertical edges] on the full grid. Exclude vias.
def counts(nx, ny):
    horizontal = nx * ny  # edit this line
    vertical = 0          # edit this line
    return [horizontal, vertical]

print(counts(12, 8))
print(counts(12, 8), "expected", [88,84])
print(counts(1, 1), "expected", [0,0])
print(counts(1, 5), "expected", [0,4])
print(counts(6, 1), "expected", [5,0])
print(counts(3, 7), "expected", [14,18])

# Neighbors
# Check all four directions on a 12 × 8 grid. The list blocks contains blocked coordinates. Return 0 for a blocked starting point.
def neighbors(x, y, blocks):
    count = 0
    for dx, dy in [(1,0), (-1,0), (0,1), (0,-1)]:
        p = [x + dx, y + dy]
        # check bounds and blockages
        count += 1
    return count

print(neighbors(4, 2, [[5, 2]]))
print(neighbors(4,2,[[5,2]]), "expected", 3)
print(neighbors(0,0,[]), "expected", 2)
print(neighbors(11,7,[[11,6]]), "expected", 1)
print(neighbors(5,2,[[5,2]]), "expected", 0)
print(neighbors(6,4,[]), "expected", 4)

# Overflow
# The list usage holds the demand on each edge. All edges have capacity cap. Return total overflow.
def overflow(usage, cap):
    total = 0
    for u in usage:
        total += u - cap  # edit this line
    return total

print(overflow([2, 0, 3], 1))
print(overflow([2,0,3],1), "expected", 3)
print(overflow([0,0],2), "expected", 0)
print(overflow([],1), "expected", 0)
print(overflow([4,3,1],2), "expected", 3)
print(overflow([2],2), "expected", 0)

# Sandbox
# The dictionary grid contains width, height, nodes, nets, blocks and capacity. Edit your layout in the workshop and run again to load the changes.
print("Nodes:", grid["nodes"])
print("Nets:", grid["nets"])
print("Capacity:", grid["capacity"])

free = grid["width"] * grid["height"]
free -= len(grid["blocks"])
print("Free points:", free)
