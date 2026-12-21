set -e
cd /home/user/aureliamobile/.claude/worktrees/agent-a8e67f76bf98c7396
S=docs/simulation/board/series-b
for i in 1 2 3 4 5 6 5b; do echo "== $i"; node $S/iteration$i/simulate.mjs 2>&1 | tail -2; done
echo "== 7"; node $S/iteration7/simulate.mjs --attempt 1 2>&1 | tail -3
echo DONE
