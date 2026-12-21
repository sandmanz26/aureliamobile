#!/bin/bash
# $1 name $2 mine $3 ref
cat > cmp-$1.html <<H
<!doctype html><html><body style="margin:0;display:flex;gap:12px;background:#888;font:14px sans-serif">
<div><div style="color:#fff;padding:4px">Playground</div><img src="$2" style="width:402px;height:874px;object-fit:cover;object-position:top;display:block"></div>
<div><div style="color:#fff;padding:4px">Repo screenshot</div><div style="width:402px;height:874px;overflow:hidden"><img src="$3" style="width:402px;display:block"></div></div></body></html>
H
timeout 60 google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=816,906 --virtual-time-budget=2000 --screenshot=shots/play-compare-$1.png "file://$PWD/cmp-$1.html" >/dev/null 2>&1
