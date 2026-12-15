# A(39, 12, 7) = 21

15 December 2026 · Carlos Toledo

**Theorem.** A family of 7-element subsets of a 39-element set, every two intersecting in at most one element, has at most 21 members. There is such a family with 21 members. For binary words of weight 7 this intersection condition is equivalent to Hamming distance at least 12.

The closed theorem [A39.optimum_21](Optimum.lean) proves both bounds in Lean. The kernel checks finite certificates for the two obstruction arguments. The [axiom report](records/axioms.txt) and [replay instructions](README.md) give the exact scope of the verification.

## 1. The lower bound

Use the following integers as incidence masks, with bit zero denoting the first coordinate.

```
  1108378657    2216757313    4433514625    8661508130    2424455204
 17263887624    2689074704    4848664642    8732576016   17315668036
  4564716040   17221882370    8626126984    1359028368    1612976388
103079215135  171798692832  309237677056  206159446016  343629889536
413357047808
```

Each mask has seven set bits below bit 39. Among the 210 pairs, 207 have distance 12 and three have distance 14. [Witness.lean](../../review/lean/a39/A39/Witness.lean) checks the words against the [original specification](../../review/lean/a39/A39/Base.lean).

## 2. What 22 words would imply

It suffices to rule out exactly 22 words, since a larger family contains 22. Regard them as points. Each coordinate gives a block of points using it. Each point occurs seven times and a pair occurs together at most once. If the block sizes are \(s_c\), then

\[
\sum_c s_c=154,\qquad \sum_c s_c(s_c-1)\le 462.
\]

Put \(d_c=s_c-4\). Hence \(\sum d_c=-2\) and \(\sum d_c^2\le8\). The sum of the negative deviations in absolute value is at most five, since it exceeds the positive sum by two and \(\sum |d_c|\le8\). At any point the sum of \(4-s_c\) over incident blocks is exactly the number of other points it misses. Indeed, the seven incident blocks together account for \(\sum (s_c-1)\) different neighbours.

**If there is a block larger than four**, every one of its points needs an incident block smaller than four. Those smaller blocks are distinct by the pair condition. There must therefore be exactly five, each a triple. All large blocks have size five and there are three of them. The square bound is tight, so all pairs are covered. Each five meets each triple in one point. A point in a five lies in just one triple because these five intersections are distinct. Its local deviation sum is zero, so it lies in just one five. We have three disjoint rows and five disjoint columns on 15 points, with seven points left over. The 31 four-blocks must partition the pairs other than pairs on one row or one column.

**If all blocks have size at most four**, the deficit two gives either one pair-block or two triples. A pair-block is impossible. Its two points would each miss two neighbours, and all other points would miss none. If the two triples meet, their common point must miss two neighbours, yet every point that could miss it is already its neighbour in a triple. Thus the triples are disjoint. Each of their six points misses exactly one other, necessarily in the other triple. These three missing pairs are a matching. Place the triples as rows of a 2 by 3 array with matched points in the same column. The remaining 37 four-blocks must partition all pairs except those on one row or column. There are 16 points outside the array.

The formal reduction is [A39.reduction](../../review/lean/a39/A39.lean). The target of each branch is [Tiles](../../review/lean/a39/A39/Board.lean), an exact partition by four-point cliques.

## 3. The 3 by 5 array

Intersect each of the 31 four-blocks with the array. A projected block has size at most three. Each cell belongs to five projected blocks and has eight array neighbours. Its incident projected blocks therefore consist of either three triples and two pairs, or four triples and one singleton. Counting pairs and incidences gives the two possible totals below.

| Empty | Singleton | Pair | Triple |
|---:|---:|---:|---:|
| 1 | 0 | 15 | 15 |
| 0 | 3 | 12 | 16 |

Every projected triple meets the first row exactly once. Consequently the first row contains zero or one cells of the singleton type. If there is one, move it to the first column. At each cell, enumerating the partitions of its eight neighbours into the allowed groups gives 53 local choices. Column permutations reduce the first cell to five choices. Each other first-row cell has 44 choices after removing the singleton type.

Keep, for each of the other ten cells, all choices that agree with every first-row choice made so far on blocks shared by the two cells. Any actual projection retains its own choice at every step. A branch can be discarded when a list becomes empty. At every surviving leaf each such list contains exactly one choice. The first row together with those choices and the prescribed empty block, if any, determines the projection. The five searches give 1,312, 1,520, 248, 240 and 240 leaves. The [leaf proofs](../Cases.lean) check a concrete relabelling of each leaf to one of the [141 catalogue entries](../../review/frontier/Catalog.lean). No minimality or uniqueness of representatives is needed.

For an outside point the seven blocks on it must partition the cells when projected, allowing an empty part. The partitions for any two outside points have exactly one common block. Each projected block must receive at least one outside point. For every catalogue entry a specified anchor block has the following obstruction. Each possible partition containing it omits some required block for which no partition sharing exactly one block with this partition is possible. This contradicts the need for an outside point covering the omitted block. [Kill.lean](../../review/frontier/Kill.lean) proves this test sound. [Grid.lean](../Grid.lean) closes the branch without any coverage parameter.

## 4. The 2 by 3 array

Call the six array points special and the other 16 ordinary. A four-block has at most two special points. The six allowed special pairs each require one block with two ordinary companions. Refer to these six ordinary pairs as bonds. Each special point occurs in two of these blocks. Its twelve remaining ordinary neighbours require four triples. Altogether this accounts for 24 blocks with one special point, leaving seven wholly ordinary four-blocks, called slots.

At an ordinary point let \(b\) count its bonds, \(t\) its triples and \(s\) its slots. The six special neighbours give \(2b+t=6\). All 21 neighbours give seven blocks, so \(s+t+b=7\). Hence \(s=b+1\) and \(b\le3\).

**Slot enumeration.** Record for each ordinary point its set of occupied slots. Sets of size at least two are distinct and intersect pairwise in at most one slot. No slot contains more than four such points. The total of the sizes minus one per point is \(2\cdot6=12\). Singleton memberships fill every slot to four, with no further choices up to names of the points. [Dual.lean](../Dual.lean) proves these facts.

Remove a smallest set of size at least two. The remaining family satisfies the same restrictions with smaller total. Reversing this induction generates the families in decreasing order of size, allowing ties. [Stages.lean](../Stages.lean) proves why it suffices to cover every legal addition. The 40,172 recorded additions each have a checked sequence of slot swaps taking the result to a listed family at the new total. The [coverage theorem](../Slots.lean) gives 1,134 final entries. The empty family is the only starting assumption and is checked in the list.

**Bonds.** A bond can only join points with disjoint slot sets, and each point needs its recorded size minus one bonds. List that many copies of each point in order. Take the first point and try all eligible partners, choosing the least remaining partner first when a point needs several. Every valid bond set has such an ordering. [Label.lean](../Label.lean) proves that the ordinary points can be numbered as in the list. [Bonds.lean](../Bonds.lean) proves the recursion complete. The kernel checks the resulting [input list](../Inputs.lean) containing 17,298 cases. Of the 1,134 slot entries, 569 have no bond set.

**Junctions.** At a special point its two incident bonds are disjoint. Call their unordered pair a junction. Distinct special points must have distinct junctions, since otherwise those points would occur together in two different four-blocks. This is [Index.different](../Extract.lean). We need no assumption about the cyclic order of the bonds.

Delete ordinary edges inside slots and the bonds themselves. Exactly \(120-7\cdot6-6=72\) edges remain. At each junction the twelve points off its bonds must be partitioned into four triples using remaining edges. Such a partition contributes exactly twelve edges. The six partitions must cover all 72 edges without repetition. Searching over *any* six distinct junctions is sufficient. Every actual tiling would give a solution to this relaxed problem.

## 5. From four triples to a row number

For a specified junction, order its twelve remaining points. The triple containing the first point has 55 possible pairs of companions. Delete those three points, preserving the order of the rest. The next choices have 28, 10 and 1 possibilities. The product is 15,400. A column for a pair of points records one bit for every partition. Its bit is set if the two points belong to the same triple.

[Columns.exists_index](Columns.lean) proves by induction that every genuine partition has a single index with the correct answer for every pair simultaneously. A chosen triple sets all bits for pairs internal to it, clears all bits for pairs crossing its boundary and passes the other pairs to the smaller problem. [Memo.lean](Memo.lean) and [Tiles.lean](Tiles.lean) check the intermediate tables against this recurrence before reusing them.

The six bonds can have shared endpoints. Seven fixed lists of bonds suffice for the inputs here. For each disjoint pair of bonds, a separate interval of 15,400 consecutive row numbers represents its junction. Each of the 120 ordinary edges gives a column. An edge meeting a deleted point has zero bits in that junction's interval. A further column for the junction has every bit in its interval set. At most 15 intervals are needed, so all row numbers are below 231,000.

The seven pattern proofs, starting with [Pattern0.lean](Pattern0.lean), check the column data, the point lists, the occurrence of every admissible junction and the uniqueness of each junction tag. [Represent.lean](Represent.lean) shows that in a completion every required edge can be assigned a row that contains it. Such rows avoid forbidden edges. Any two assigned rows sharing a column must coincide. For ordinary columns this follows from edge uniqueness. For junction columns it follows from the requirement that the six junctions be distinct.

## 6. Checking the search

A column is a natural number whose bit positions are rows. The live set initially excludes rows using a forbidden edge. A node chooses a required edge that no previously selected row covers. Every live row containing that edge must have a child. The checker verifies this inclusion by intersecting the live set with the column. A node with no children therefore certifies that the edge has no available row.

For each child the certificate supplies a row number and a list of columns. Lean verifies that the row contains each listed column, then removes all live rows meeting any of those columns. The selected row is recorded separately. In a hypothetical completion, every assigned row that has yet to be selected survives. Indeed, sharing a listed column forces equality with the selected row. The assignment to the next uncovered edge must therefore be among the children. Omitting some conflicting columns only allows more rows to survive. A failed depth check cannot certify a rejection.

[Packed.sound](Packed.lean) proves this invariant and [Reject.lean](Reject.lean) checks initialization. The certificate strings in the batch files encode pivot indices, branch counts, row numbers and column lists. [Literal.lean](Literal.lean) expands them into ordinary Lean data. Each successful Boolean check has a proof by kernel reduction. The input generator and the pivot choices carry no mathematical assumptions.

## 7. Returning to the original inputs

[Fast.lean](Fast.lean) checks an explicit permutation, the image of the bond set in both directions and the required edges. The slot test packs the seven membership bits for each endpoint into seven groups of 240 bits, with 120 positions for each endpoint. Intersecting the two halves in each group detects common slots. [Coat.lean](Coat.lean) proves the meaning of each bit. [Transport.lean](Transport.lean) shows that the relabeling carries a genuine completion to the exact instance whose matrix was checked.

The replay covers 17,298 inputs using 9,900 representatives. No uniqueness or minimality of those representatives is required. The search certificates contain 721,398 nodes. The [route proofs](AllRoutes.lean) cover every item of the original list. Combining these proofs with the checked certificates rules out every completion of the second array. [A39.optimum_21](Optimum.lean) now gives the attaining family and the upper bound together.
