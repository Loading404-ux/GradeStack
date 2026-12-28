-- GreatStack Seed: DSA Arrays Folder (5 original problems, 3 sample + 5 hidden tests each)
-- Generated from seed/dsa/arrays.json — safe to re-run (uses ON CONFLICT)

insert into public.folders (slug, title, description, category, order_index)
values (
  'arrays',
  'Arrays & Prefix Sums',
  'Original GreatStack array manipulation, prefix sum, and sliding window problems.',
  'DSA',
  1
)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  category = excluded.category,
  order_index = excluded.order_index;

-- 1. equilibrium-checkpoint-sum
insert into public.problems (folder_id, slug, title, difficulty, statement_markdown, constraints_markdown, sample_tests_json, starter_code_json, hints_json, order_index)
values (
  (select id from public.folders where slug = 'arrays'),
  'equilibrium-checkpoint-sum',
  'Equilibrium Checkpoint Sum',
  'EASY',
  $md$Given an integer array `nums` of length `n`, return the smallest index `i` such that the sum of elements strictly to the left of `i` equals the sum of elements strictly to the right of `i`. If no such index exists, return `-1`.$md$,
  $c$- `1 <= n <= 10^5`
- `-10^4 <= nums[i] <= 10^4`$c$,
  $json$[{"input":"{\"nums\":[1,7,3,6,5,6]}","expectedOutput":"3"},{"input":"{\"nums\":[1,2,3]}","expectedOutput":"-1"},{"input":"{\"nums\":[2,1,-1]}","expectedOutput":"0"}]$json$::jsonb,
  $json${"python":"def solve(nums: list[int]) -> int:\n    pass\n","cpp":"#include <vector>\nusing namespace std;\n\nint solve(const vector<int>& nums) {\n    return -1;\n}\n","java":"class Solution {\n    public int solve(int[] nums) {\n        return -1;\n    }\n}\n","c":"int solve(const int* nums, int n) {\n    return -1;\n}\n"}$json$::jsonb,
  $json$["Precompute totalSum once before scanning.","At index i, rightSum equals totalSum - leftSum - nums[i]."]$json$::jsonb,
  1
)
on conflict (slug) do update set
  title = excluded.title,
  difficulty = excluded.difficulty,
  statement_markdown = excluded.statement_markdown,
  constraints_markdown = excluded.constraints_markdown,
  sample_tests_json = excluded.sample_tests_json,
  starter_code_json = excluded.starter_code_json,
  hints_json = excluded.hints_json,
  order_index = excluded.order_index;

insert into public.problem_hidden_tests (problem_id, hidden_tests_json, time_limit_ms, memory_limit_mb)
values (
  (select id from public.problems where slug = 'equilibrium-checkpoint-sum'),
  $json$[{"input":"{\"nums\":[0]}","expectedOutput":"0"},{"input":"{\"nums\":[5,-5,5]}","expectedOutput":"0"},{"input":"{\"nums\":[-1,-1,-1,0,1,1]}","expectedOutput":"0"},{"input":"{\"nums\":[10,0,0,10]}","expectedOutput":"1"},{"input":"{\"nums\":[4,2,1,6,1,2,4]}","expectedOutput":"3"}]$json$::jsonb,
  1000,
  256
)
on conflict (problem_id) do update set
  hidden_tests_json = excluded.hidden_tests_json,
  time_limit_ms = excluded.time_limit_ms,
  memory_limit_mb = excluded.memory_limit_mb;

-- 2. compact-zero-signals
insert into public.problems (folder_id, slug, title, difficulty, statement_markdown, constraints_markdown, sample_tests_json, starter_code_json, hints_json, order_index)
values (
  (select id from public.folders where slug = 'arrays'),
  'compact-zero-signals',
  'Compact Zero Signals',
  'EASY',
  $md$A sensor array logs integer signal strengths where `0` indicates a dropped packet. Move all `0` values to the end of the array in place while keeping the relative order of all non-zero signals unchanged.$md$,
  $c$- `1 <= n <= 10^5`
- `-10^6 <= nums[i] <= 10^6`
- Modify in place using `O(1)` extra space.$c$,
  $json$[{"input":"{\"nums\":[0,1,0,3,12]}","expectedOutput":"[1,3,12,0,0]"},{"input":"{\"nums\":[0]}","expectedOutput":"[0]"},{"input":"{\"nums\":[4,2,9]}","expectedOutput":"[4,2,9]"}]$json$::jsonb,
  $json${"python":"def solve(nums: list[int]) -> None:\n    \"\"\"Modify nums in place.\"\"\"\n    pass\n","cpp":"#include <vector>\nusing namespace std;\n\nvoid solve(vector<int>& nums) {\n}\n","java":"class Solution {\n    public void solve(int[] nums) {\n    }\n}\n","c":"void solve(int* nums, int n) {\n}\n"}$json$::jsonb,
  $json$["Maintain a write pointer for the next non-zero slot.","Fill remaining positions from write pointer to n - 1 with 0."]$json$::jsonb,
  2
)
on conflict (slug) do update set
  title = excluded.title,
  difficulty = excluded.difficulty,
  statement_markdown = excluded.statement_markdown,
  constraints_markdown = excluded.constraints_markdown,
  sample_tests_json = excluded.sample_tests_json,
  starter_code_json = excluded.starter_code_json,
  hints_json = excluded.hints_json,
  order_index = excluded.order_index;

insert into public.problem_hidden_tests (problem_id, hidden_tests_json, time_limit_ms, memory_limit_mb)
values (
  (select id from public.problems where slug = 'compact-zero-signals'),
  $json$[{"input":"{\"nums\":[0,0,0,1]}","expectedOutput":"[1,0,0,0]"},{"input":"{\"nums\":[-3,0,-1,0,5]}","expectedOutput":"[-3,-1,5,0,0]"},{"input":"{\"nums\":[0,0,0]}","expectedOutput":"[0,0,0]"},{"input":"{\"nums\":[7,0]}","expectedOutput":"[7,0]"},{"input":"{\"nums\":[0,8,0,6,0,4,0]}","expectedOutput":"[8,6,4,0,0,0,0]"}]$json$::jsonb,
  1000,
  256
)
on conflict (problem_id) do update set
  hidden_tests_json = excluded.hidden_tests_json,
  time_limit_ms = excluded.time_limit_ms,
  memory_limit_mb = excluded.memory_limit_mb;

-- 3. longest-balanced-window
insert into public.problems (folder_id, slug, title, difficulty, statement_markdown, constraints_markdown, sample_tests_json, starter_code_json, hints_json, order_index)
values (
  (select id from public.folders where slug = 'arrays'),
  'longest-balanced-window',
  'Longest Balanced Subarray Window',
  'MEDIUM',
  $md$Given a binary array `bits` containing only `0` and `1`, return the maximum length of a contiguous subarray with an equal count of `0` and `1`.$md$,
  $c$- `1 <= n <= 10^5`
- `bits[i]` is either `0` or `1`.$c$,
  $json$[{"input":"{\"bits\":[0,1]}","expectedOutput":"2"},{"input":"{\"bits\":[0,1,0]}","expectedOutput":"2"},{"input":"{\"bits\":[1,1,1,0,0,1]}","expectedOutput":"4"}]$json$::jsonb,
  $json${"python":"def solve(bits: list[int]) -> int:\n    pass\n","cpp":"#include <vector>\nusing namespace std;\n\nint solve(const vector<int>& bits) {\n    return 0;\n}\n","java":"class Solution {\n    public int solve(int[] bits) {\n        return 0;\n    }\n}\n","c":"int solve(const int* bits, int n) {\n    return 0;\n}\n"}$json$::jsonb,
  $json$["Map 0 to -1 and 1 to +1 to track balance.","If the same balance value repeats at indices i and j, the subarray (i, j] is balanced."]$json$::jsonb,
  3
)
on conflict (slug) do update set
  title = excluded.title,
  difficulty = excluded.difficulty,
  statement_markdown = excluded.statement_markdown,
  constraints_markdown = excluded.constraints_markdown,
  sample_tests_json = excluded.sample_tests_json,
  starter_code_json = excluded.starter_code_json,
  hints_json = excluded.hints_json,
  order_index = excluded.order_index;

insert into public.problem_hidden_tests (problem_id, hidden_tests_json, time_limit_ms, memory_limit_mb)
values (
  (select id from public.problems where slug = 'longest-balanced-window'),
  $json$[{"input":"{\"bits\":[0]}","expectedOutput":"0"},{"input":"{\"bits\":[1,1,1,1]}","expectedOutput":"0"},{"input":"{\"bits\":[0,0,1,0,0,0,1,1]}","expectedOutput":"6"},{"input":"{\"bits\":[0,1,1,0,1,1,1,0]}","expectedOutput":"4"},{"input":"{\"bits\":[0,0,0,1,1,1]}","expectedOutput":"6"}]$json$::jsonb,
  1500,
  256
)
on conflict (problem_id) do update set
  hidden_tests_json = excluded.hidden_tests_json,
  time_limit_ms = excluded.time_limit_ms,
  memory_limit_mb = excluded.memory_limit_mb;

-- 4. rotate-ring-buffer-k
insert into public.problems (folder_id, slug, title, difficulty, statement_markdown, constraints_markdown, sample_tests_json, starter_code_json, hints_json, order_index)
values (
  (select id from public.folders where slug = 'arrays'),
  'rotate-ring-buffer-k',
  'Rotate Ring Buffer by K Steps',
  'MEDIUM',
  $md$Rotate an integer ring buffer `nums` to the right by `k` non-negative steps in place using `O(1)` extra space.$md$,
  $c$- `1 <= n <= 10^5`
- `0 <= k <= 10^9`
- `-10^6 <= nums[i] <= 10^6`$c$,
  $json$[{"input":"{\"nums\":[1,2,3,4,5,6,7],\"k\":3}","expectedOutput":"[5,6,7,1,2,3,4]"},{"input":"{\"nums\":[-1,-100,3,99],\"k\":2}","expectedOutput":"[3,99,-1,-100]"},{"input":"{\"nums\":[10,20],\"k\":0}","expectedOutput":"[10,20]"}]$json$::jsonb,
  $json${"python":"def solve(nums: list[int], k: int) -> None:\n    \"\"\"Rotate nums right by k steps in place.\"\"\"\n    pass\n","cpp":"#include <vector>\nusing namespace std;\n\nvoid solve(vector<int>& nums, int k) {\n}\n","java":"class Solution {\n    public void solve(int[] nums, int k) {\n    }\n}\n","c":"void solve(int* nums, int n, int k) {\n}\n"}$json$::jsonb,
  $json$["Normalize k with k = k % n.","Reverse [0, n-1], reverse [0, k-1], and reverse [k, n-1]."]$json$::jsonb,
  4
)
on conflict (slug) do update set
  title = excluded.title,
  difficulty = excluded.difficulty,
  statement_markdown = excluded.statement_markdown,
  constraints_markdown = excluded.constraints_markdown,
  sample_tests_json = excluded.sample_tests_json,
  starter_code_json = excluded.starter_code_json,
  hints_json = excluded.hints_json,
  order_index = excluded.order_index;

insert into public.problem_hidden_tests (problem_id, hidden_tests_json, time_limit_ms, memory_limit_mb)
values (
  (select id from public.problems where slug = 'rotate-ring-buffer-k'),
  $json$[{"input":"{\"nums\":[1],\"k\":100}","expectedOutput":"[1]"},{"input":"{\"nums\":[1,2,3],\"k\":3}","expectedOutput":"[1,2,3]"},{"input":"{\"nums\":[1,2,3],\"k\":4}","expectedOutput":"[3,1,2]"},{"input":"{\"nums\":[5,6],\"k\":1}","expectedOutput":"[6,5]"},{"input":"{\"nums\":[9,8,7,6,5],\"k\":12}","expectedOutput":"[6,5,9,8,7]"}]$json$::jsonb,
  1000,
  256
)
on conflict (problem_id) do update set
  hidden_tests_json = excluded.hidden_tests_json,
  time_limit_ms = excluded.time_limit_ms,
  memory_limit_mb = excluded.memory_limit_mb;

-- 5. min-window-energy-surge
insert into public.problems (folder_id, slug, title, difficulty, statement_markdown, constraints_markdown, sample_tests_json, starter_code_json, hints_json, order_index)
values (
  (select id from public.folders where slug = 'arrays'),
  'min-window-energy-surge',
  'Minimum Window Energy Surge',
  'HARD',
  $md$Given an integer array `deltas` (which may contain negative values) and a positive integer `target`, return the length of the shortest non-empty contiguous subarray with sum at least `target`. If none exists, return `-1`.$md$,
  $c$- `1 <= n <= 10^5`
- `-10^5 <= deltas[i] <= 10^5`
- `1 <= target <= 10^9`$c$,
  $json$[{"input":"{\"deltas\":[1],\"target\":1}","expectedOutput":"1"},{"input":"{\"deltas\":[1,2],\"target\":4}","expectedOutput":"-1"},{"input":"{\"deltas\":[2,-1,2],\"target\":3}","expectedOutput":"3"}]$json$::jsonb,
  $json${"python":"def solve(deltas: list[int], target: int) -> int:\n    pass\n","cpp":"#include <vector>\nusing namespace std;\n\nint solve(const vector<int>& deltas, long long target) {\n    return -1;\n}\n","java":"class Solution {\n    public int solve(int[] deltas, long target) {\n        return -1;\n    }\n}\n","c":"int solve(const int* deltas, int n, long long target) {\n    return -1;\n}\n"}$json$::jsonb,
  $json$["Build prefix sums of length n + 1 using 64-bit integers.","Maintain an increasing monotonic deque of prefix sum indices."]$json$::jsonb,
  5
)
on conflict (slug) do update set
  title = excluded.title,
  difficulty = excluded.difficulty,
  statement_markdown = excluded.statement_markdown,
  constraints_markdown = excluded.constraints_markdown,
  sample_tests_json = excluded.sample_tests_json,
  starter_code_json = excluded.starter_code_json,
  hints_json = excluded.hints_json,
  order_index = excluded.order_index;

insert into public.problem_hidden_tests (problem_id, hidden_tests_json, time_limit_ms, memory_limit_mb)
values (
  (select id from public.problems where slug = 'min-window-energy-surge'),
  $json$[{"input":"{\"deltas\":[84,-37,32,40,95],\"target\":167}","expectedOutput":"3"},{"input":"{\"deltas\":[-5,-2,-1],\"target\":1}","expectedOutput":"-1"},{"input":"{\"deltas\":[5,-10,12],\"target\":10}","expectedOutput":"1"},{"input":"{\"deltas\":[3,-2,5,-1,2,1],\"target\":7}","expectedOutput":"4"},{"input":"{\"deltas\":[100000,-99999,100000],\"target\":100001}","expectedOutput":"3"}]$json$::jsonb,
  2000,
  256
)
on conflict (problem_id) do update set
  hidden_tests_json = excluded.hidden_tests_json,
  time_limit_ms = excluded.time_limit_ms,
  memory_limit_mb = excluded.memory_limit_mb;
