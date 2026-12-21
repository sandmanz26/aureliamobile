import sys
p = sys.argv[1]
tail = open(sys.argv[2]).read()
s = open(p).read()
cut = s.index("  const light = BG[card].ink === 'light'")
s = s[:cut] + tail
s = s.replace("import { Play, RotateCcw, Share2, X } from 'lucide-react'", "import { ArrowDown, ArrowLeft, AudioLines, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'")
s = s.replace("import { MOOD_FACES } from '../daily/moods'", "import { MOOD_FACES } from '../daily/moods'\nimport { CardStackBack, CollectibleCardV8 } from './CollectibleCardV8'")
s = s.replace("  const [flipped, setFlipped] = useState(false)\n", "  const [flipped, setFlipped] = useState(false)\n  // No story music exists yet; the toggle keeps the reference's top bar.\n  const [muted, setMuted] = useState(true)\n", 1)
open(p, 'w').write(s)
