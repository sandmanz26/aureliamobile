#!/bin/sh
# Every CSS rule written for design version $1 also names version $2 (a version built on it). Safe to run twice.
#   sh scripts/widen-version.sh 19 20
for f in src/styles/desktop.css src/styles/motion.css src/styles/versions.css src/v18/v18.css; do
  sed -i -e "s/\[data-ui-version='$1'\])/[data-ui-version='$1'], [data-ui-version='$2'])/g" -e "s/:root\[data-ui-version='$1'\]/:root:is([data-ui-version='$1'], [data-ui-version='$2'])/g" "$f"
done
