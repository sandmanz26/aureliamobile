cd /home/user/aureliamobile/.claude/worktrees/agent-a7e081c75abb69f54
B=docs/simulation/board/series-b
t() { s=$(date +%s.%N); "$@" > /tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/out.$(echo "$*" | md5sum | cut -c1-8).log 2>&1; rc=$?; e=$(date +%s.%N); printf "%s\t%.1fs\trc=%s\n" "$*" $(echo "$e - $s" | bc) $rc; }
t node $B/prereg/engine.mjs --check
t node $B/iteration1/simulate.mjs --check
t node $B/iteration2/simulate.mjs --check
t node $B/iteration3/simulate.mjs --check
t node $B/iteration4/simulate.mjs --check
t node $B/iteration5/simulate.mjs --check
t node $B/iteration5b/simulate.mjs --check
t node $B/iteration6/simulate.mjs --check
t node $B/iteration7/simulate.mjs --attempt 1 --check
t node $B/iteration8/simulate.mjs --attempt 1 --check
t node $B/audit/naturalness.mjs --check
t node $B/audit/seeds.mjs --check
t node $B/audit/audit.mjs --check
t node $B/assumptions/registry.mjs --check
