import os, sys
from PIL import Image
S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
D = '/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2/public/versions/v10'
os.makedirs(D, exist_ok=True)
# after: v10-<key>.png -> <key>.webp ; before: v9-before-<key>.png -> before-<key>.webp
after = ['onboarding', 'wait', 'help', 'create', 'chat', 'player', 'settings', 'session', 'progress', 'me']
before = ['onboarding', 'create', 'chat', 'player', 'settings', 'session', 'progress', 'me']
def save(src, dst):
    im = Image.open(src).convert('RGB')
    q = 80
    while True:
        im.save(dst, 'WEBP', quality=q, method=6)
        if os.path.getsize(dst) <= 140 * 1024 or q <= 40:
            break
        q -= 8
    print(os.path.basename(dst), os.path.getsize(dst) // 1024, 'KB', 'q', q)
for k in after:
    save(f'{S}/v10-{k}.png', f'{D}/{k}.webp')
for k in before:
    save(f'{S}/v9-before-{k}.png', f'{D}/before-{k}.webp')
