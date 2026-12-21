set -e
cd /home/user/aureliamobile/.claude/worktrees/agent-a8e67f76bf98c7396
S=docs/simulation/board/series-b
for i in 1 2 3 4 5 6 5b; do echo "== $i"; node $S/iteration$i/simulate.mjs 2>&1 | tail -1; done
echo "== 7"; node $S/iteration7/simulate.mjs --attempt 1 2>&1 | tail -1
echo "== 8"; node $S/iteration8/simulate.mjs --attempt 1 2>&1 | grep -E "discovery|confirmation|sensitivity|good|bytes"
node $S/prereg/engine.mjs
node $S/audit/strip-compare.mjs /tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/before-j440b 2>&1 | grep -v "^    .*coachBubbles" 
echo DONE
