/**
 * 若依 Element/SVG 图标名 → Arco Design Vue 图标组件名（与 @arco-design/web-vue/es/icon 导出一致）
 */
const LEGACY_RUOYI_ICON_MAP: Record<string, string> = {
  system: 'IconSettings',
  monitor: 'IconDesktop',
  tool: 'IconTool',
  guide: 'IconCompass',
  user: 'IconUser',
  peoples: 'IconUserGroup',
  people: 'IconUserGroup',
  'tree-table': 'IconMenu',
  tree: 'IconMindMapping',
  post: 'IconIdcard',
  dict: 'IconBook',
  edit: 'IconEdit',
  message: 'IconMessage',
  log: 'IconFile',
  online: 'IconUser',
  job: 'IconCalendar',
  druid: 'IconDashboard',
  server: 'IconStorage',
  redis: 'IconStorage',
  'redis-list': 'IconList',
  build: 'IconApps',
  code: 'IconCode',
  swagger: 'IconCodeSquare',
  form: 'IconFile',
  logininfor: 'IconLock',
  chart: 'IconBarChart',
  clipboard: 'IconCopy',
  documentation: 'IconFile',
  drag: 'IconDragArrow',
  email: 'IconEmail',
  example: 'IconExperiment',
  excel: 'IconFile',
  education: 'IconBook',
  eye: 'IconEye',
  eyeopen: 'IconEye',
  icon: 'IconApps',
  international: 'IconLanguage',
  language: 'IconLanguage',
  link: 'IconLink',
  list: 'IconList',
  lock: 'IconLock',
  money: 'IconGift',
  nested: 'IconBranch',
  number: 'IconOrderedList',
  pdf: 'IconFilePdf',
  qq: 'IconQqCircleFill',
  search: 'IconSearch',
  shopping: 'IconShopping',
  size: 'IconFontSize',
  skill: 'IconStar',
  star: 'IconStar',
  tab: 'IconApps',
  table: 'IconTable',
  theme: 'IconPalette',
  wechat: 'IconWechat',
  zip: 'IconFolder',
  dashboard: 'IconDashboard',
  bug: 'IconBug',
  checkbox: 'IconCheckCircle',
  color: 'IconPalette',
  component: 'IconApps',
  date: 'IconCalendar',
  dateRange: 'IconCalendar',
  download: 'IconDownload',
  editTable: 'IconEdit',
  exitFullscreen: 'IconFullscreenExit',
  fullscreen: 'IconFullscreen',
};

function ruoyiMenuIconToArco(icon?: string | null): string {
  if (icon == null || icon === '' || icon === '#') {
    return 'IconMenu';
  }
  const t = String(icon).trim();
  if (t.includes('Icon')) {
    return t;
  }
  return LEGACY_RUOYI_ICON_MAP[t] || 'IconMenu';
}

export default ruoyiMenuIconToArco;
