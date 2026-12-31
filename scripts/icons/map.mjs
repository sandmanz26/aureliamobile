// Lucide name -> Phosphor name, for the icon set switch on /__demo (J550).
// A name left out, or one Phosphor does not have, keeps its Lucide drawing (build-shim.mjs reports it).
export const SAME = `Anchor Archive ArrowDown ArrowDownRight ArrowLeft ArrowRight ArrowUp ArrowUpRight BatteryLow BatteryMedium Bell BookOpen
BookOpenText Brain Briefcase Calculator CalendarCheck ChartLine ChartPie Check CheckSquare CircleDashed Clock CloudRain CloudSun Coins Compass
Copy Cpu Crosshair Database DoorOpen Eye Feather FilePlus FileText Fingerprint Flag Flame Footprints Gauge GitBranch GitFork Hammer Hand
HandCoins Handshake Headphones Heart Hourglass Image Info Keyboard Lightbulb List ListChecks Lock MapPin Megaphone Minus Moon Network Octagon
Package Palette Pause PencilLine Percent Phone Play PlayCircle Plug Plus Power Repeat Ruler Scissors Shield ShieldCheck ShoppingCart Shuffle
Sigma SkipForward SlidersHorizontal Square Star Stethoscope Sticker Sun Tag Target Thermometer Triangle Trophy User UserPlus Users Watch Waves
Wind Wrench X BatteryCharging Bug Calendar ChefHat Cloud CloudMoon CreditCard Gavel GitMerge Leaf Rocket SkipBack Ticket`.split(/\s+/)

export const OTHER = {
  Activity: 'Pulse', AlertCircle: 'WarningCircle', AlertTriangle: 'Warning', AudioLines: 'Waveform', Award: 'Medal', BadgeCheck: 'SealCheck',
  Banknote: 'Money', BarChart3: 'ChartBar', BedDouble: 'Bed', BellRing: 'BellRinging', Bot: 'Robot', Box: 'Cube', Boxes: 'Stack',
  Braces: 'BracketsCurly', BrainCircuit: 'Brain', Building2: 'Buildings', Cable: 'Plugs', CalendarClock: 'Calendar', CalendarDays: 'CalendarDots',
  CalendarRange: 'CalendarBlank', Captions: 'ClosedCaptioning', ChartColumn: 'ChartBar', ChartNoAxesColumn: 'ChartBar', CheckCircle2: 'CheckCircle',
  ChevronDown: 'CaretDown', ChevronLeft: 'CaretLeft', ChevronRight: 'CaretRight', ChevronUp: 'CaretUp', CircleAlert: 'WarningCircle',
  CircleCheck: 'CheckCircle', CircleDollarSign: 'CurrencyCircleDollar', CircleDot: 'Record', CircleHelp: 'Question', CirclePause: 'PauseCircle',
  CircleSlash: 'Prohibit', CircleUserRound: 'UserCircle', CircleX: 'XCircle', Clapperboard: 'FilmSlate', ClipboardCheck: 'ClipboardText',
  ClipboardList: 'ClipboardText', CloudOff: 'CloudSlash', CloudUpload: 'CloudArrowUp', Cog: 'Gear', Dices: 'DiceFive', DollarSign: 'CurrencyDollar',
  Download: 'DownloadSimple', Droplet: 'Drop', Dumbbell: 'Barbell', Equal: 'Equals', Expand: 'ArrowsOut', ExternalLink: 'ArrowSquareOut',
  EyeOff: 'EyeSlash', FileDown: 'FileArrowDown', FileJson: 'FileCode', FlaskConical: 'Flask', GitCompare: 'GitDiff', GitCompareArrows: 'GitDiff',
  Globe2: 'Globe', HeartPulse: 'Heartbeat', History: 'ClockCounterClockwise', ImagePlus: 'ImageSquare', KeyRound: 'Key', Layers: 'Stack',
  LayoutDashboard: 'SquaresFour', LayoutGrid: 'GridFour', LifeBuoy: 'Lifebuoy', Link2: 'LinkSimple', ListMusic: 'Playlist', ListTodo: 'ListChecks',
  Loader2: 'CircleNotch', LogOut: 'SignOut', Mail: 'Envelope', MailCheck: 'EnvelopeOpen', Map: 'MapTrifold', Maximize: 'CornersOut',
  Maximize2: 'ArrowsOutSimple', Menu: 'List', MessageCircle: 'ChatCircle', MessageSquareText: 'ChatText', MessageSquareWarning: 'ChatTeardropDots',
  MessagesSquare: 'Chats', Mic: 'Microphone', MicOff: 'MicrophoneSlash', Milestone: 'Signpost', MonitorSmartphone: 'Devices', MoonStar: 'MoonStars',
  MoreHorizontal: 'DotsThree', Mountain: 'Mountains', MousePointerClick: 'CursorClick', Music: 'MusicNotes', NotebookPen: 'Notebook',
  PanelLeftClose: 'SidebarSimple', PanelLeftOpen: 'SidebarSimple', PanelRightOpen: 'SidebarSimple', Pencil: 'PencilSimple', Podium: 'Ranking',
  Puzzle: 'PuzzlePiece', Quote: 'Quotes', RefreshCw: 'ArrowsClockwise', Repeat2: 'Repeat', Reply: 'ArrowBendUpLeft', RotateCcw: 'ArrowCounterClockwise',
  RotateCw: 'ArrowClockwise', Scale: 'Scales', ScrollText: 'Scroll', Search: 'MagnifyingGlass', SearchX: 'MagnifyingGlassMinus', Send: 'PaperPlaneTilt',
  Server: 'HardDrives', Settings: 'GearSix', Share2: 'ShareNetwork', ShieldAlert: 'ShieldWarning', Smartphone: 'DeviceMobile', Smile: 'Smiley',
  Sparkles: 'Sparkle', Sprout: 'Plant', SquarePen: 'NotePencil', Store: 'Storefront', Swords: 'Sword', Telescope: 'Binoculars', Trash2: 'Trash',
  TrendingUp: 'TrendUp', TriangleAlert: 'Warning', Undo2: 'ArrowUUpLeft', Unlink: 'LinkBreak', Unlock: 'LockOpen', Upload: 'UploadSimple',
  UserX: 'UserMinus', Video: 'VideoCamera', Volume2: 'SpeakerHigh', VolumeX: 'SpeakerX', WandSparkles: 'MagicWand', Waypoints: 'Path',
  ArrowRightLeft: 'ArrowsLeftRight', BadgeDollarSign: 'CurrencyCircleDollar', Ban: 'Prohibit', Beaker: 'Flask', Blocks: 'SquaresFour', BookA: 'Book',
  BookCheck: 'BookBookmark', BookMarked: 'BookBookmark', BookOpenCheck: 'BookOpen', Bookmark: 'BookmarkSimple', BookmarkPlus: 'BookmarkSimple',
  Combine: 'Intersect', FileChartColumn: 'FileText', Filter: 'Funnel', FlaskRound: 'Flask', IdCard: 'IdentificationCard', Layers3: 'Stack',
  LayoutList: 'Rows', Library: 'Books', ListOrdered: 'ListNumbers', ListTree: 'TreeView', MessageCircleOff: 'ChatCircleSlash',
  MessageCircleQuestionMark: 'ChatCircleDots', MessageSquare: 'Chat', MountainSnow: 'Mountains', NotebookText: 'Notebook', PenLine: 'PencilLine',
  PenTool: 'PenNib', Presentation: 'PresentationChart', Radio: 'Broadcast', Route: 'Path', ServerCog: 'HardDrives', Settings2: 'Faders',
  SpellCheck: 'TextAa', SquareStack: 'Stack', Sunrise: 'SunHorizon', Tags: 'Tag', TextCursor: 'CursorText', TrendingDown: 'TrendDown', Type: 'TextT',
  UserRound: 'User', Wand2: 'MagicWand', Workflow: 'FlowArrow',
  Wifi: 'WifiHigh', WifiOff: 'WifiSlash', Zap: 'Lightning',
}
