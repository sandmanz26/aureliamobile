set -e
cd /tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/natural
SPOTS="Tomás:1 Maya:1 Maya:11 Lina:2 Lina:3 Ken:7 Ken:16 Ken:17 Siti:6 Arjun:7 Sofia:2 Hana:1"
i=0
echo "# Blind-read answer key (J429)" > blind/KEY.md
echo "" >> blind/KEY.md
echo "Keep this file away from the reader. Each spot: which picture is BEFORE (Iteration 4th as it was, commit 664d3b9) and which is AFTER (J429)." >> blind/KEY.md
echo "" >> blind/KEY.md
echo "| Spot | Persona, chapter | A | B |" >> blind/KEY.md
echo "| --- | --- | --- | --- |" >> blind/KEY.md
for s in $SPOTS; do
  i=$((i+1)); n=$(printf "%02d" $i); who=${s%%:*}; ch=${s##*:}; slug=$(echo $who | tr 'A-Z' 'a-z' | sed 's/á/a/')
  node work/shot.mjs http://localhost:5702 "$who" $ch before-$slug-ch$ch.png 1440 >/dev/null
  node work/shot.mjs http://localhost:5701 "$who" $ch after-$slug-ch$ch.png 1440 >/dev/null
  # side from a fixed hash of the spot (not chosen by hand)
  h=$(echo -n "j429-$n" | md5sum | cut -c1-2); if [ $((16#$h % 2)) -eq 0 ]; then A=before; B=after; else A=after; B=before; fi
  cp $A-$slug-ch$ch.png blind/spot-$n-A.png; cp $B-$slug-ch$ch.png blind/spot-$n-B.png
  echo "| $n | $who ch $ch | $A | $B |" >> blind/KEY.md
done
