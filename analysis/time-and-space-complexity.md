### Running Time of Merge Sort

Let's assume that we are sorting n elements of a given array.

  -  The **split** step, takes constant time, regardless of the subarray size, as this step just computes the midpoint of the array. We indicate constant time by **O(1)**.
  -  The **merge** step merges a total of n elements, taking **O(n)** time.
  -  To make things more concrete, let's say that the split and merge steps together take cn time for some constant c.

### Merging at Different Levels
<img src="images/time.png"/>

### Understanding the Merge Sort Tree
   - We have seen that merging an array of size N takes time cN.
   - For array of size N/2, merging will be of order cN/2. For size N/x, merging will be of order cN/x.
   - From the image, we can observe that at level l (the full array is level 0), there are 2<sup>l</sup> arrays, each of size N/2<sup>l</sup>. Hence the total merging time at each level is **2<sup>l</sup> * c(N/2<sup>l</sup>) = cN**.

### Understanding Log(N) Levels
<img src="images/time2.png"/>

### Counting the Levels

The total time for Merge Sort is the sum of the merging times for all the levels. If there are **L** levels in the tree, then the total merging time is **L * cN**.

So what is L? We start with subproblems of size N and repeatedly halve until we get down to subproblems of size 1.

   - If **N = 2<sup>K</sup>** at level 0, then at level 1, each array is of size 2<sup>K-1</sup>. At level 2, each array is of size 2<sup>K-2</sup> and at level l, each array is of size 2<sup>K-l</sup>.
   - At the last level, the size of each array is 1, so if the last level is level L, then **2<sup>K-L</sup> = 1**.
   - This implies that **(K-L) = 0**, so the last level is level K. Merging happens at the K levels above it (levels 0 to K-1), and since N = 2<sup>K</sup>, **K = log<sub>2</sub>(N)**.
   - Total running time of merge sort is **O(Nlog<sub>2</sub>N)**.

### Space Complexity of Merge Sort
While merging two arrays, we require an auxiliary space to temporarily store the merged array, before we plug this partially sorted array into the main array. Hence space complexity of Merge Sort is **O(N)**, as we require an auxiliary array as big as the main input array.

