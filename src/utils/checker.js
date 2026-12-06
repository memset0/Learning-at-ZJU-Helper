export function getVideoPageType() {
  if (location.host === 'classroom.zju.edu.cn' && location.pathname === '/livingroom') {
    return 'classroom';
  }
  if (location.host === 'interactivemeta.cmc.zju.edu.cn' && location.pathname === '/' && /^#\/replay(\?|$)/.test(location.hash)) {
    return 'interactivemeta';
  }
  return null;
}

export function isVideoPage() {
  return getVideoPageType() !== null;
}
