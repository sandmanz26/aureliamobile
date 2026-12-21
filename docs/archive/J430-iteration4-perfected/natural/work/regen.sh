cd /home/user/aureliamobile/.claude/worktrees/agent-a53eb683c0f87ba34
W=/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/natural/work
for i in 1 2 3 4; do node docs/simulation/board/series-b/iteration$i/simulate.mjs > $W/gen$i.log 2>&1 || { echo "it$i FAILED"; tail -5 $W/gen$i.log; exit 1; }; done
echo regen ok
