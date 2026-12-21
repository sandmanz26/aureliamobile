#!/bin/bash
cd /home/user/aureliamobile/.claude/worktrees/agent-a65943e72794e4fbe || exit 1
for n in 1 2 3 4 5 6; do node docs/simulation/board/series-b/iteration$n/simulate.mjs > /tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/natural3/gen$n.log 2>&1 || { echo "FAIL it$n"; tail -8 /tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/natural3/gen$n.log; exit 1; }; done
echo regen-ok
