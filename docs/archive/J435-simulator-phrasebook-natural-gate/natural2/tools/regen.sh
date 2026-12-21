#!/bin/bash
cd /home/user/aureliamobile/.claude/worktrees/agent-a111adeeda7ecb6c9 || exit 1
for n in 1 2 3 4 5 6; do node docs/simulation/board/series-b/iteration$n/simulate.mjs > /dev/null 2>&1 || { echo "FAIL it$n"; node docs/simulation/board/series-b/iteration$n/simulate.mjs 2>&1 | tail -5; exit 1; }; done
echo regen-ok
