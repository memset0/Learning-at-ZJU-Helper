import { sleep } from '../../utils/global.js';

export const name = '更好的视频播放器';
export const required = ['builtin-video-pages'];
export const namespace = '智云课堂';

function getWrapper(document, elements) {
  const $wrapper = elements?.player?.querySelector('.control-bottom .control-right') || document.querySelector('.control-bottom .control-right');
  if (!$wrapper || !$wrapper.children || $wrapper.children.length === 0) {
    return null;
  }
  return $wrapper;
}

export function check({ document, elements }) {
  return !!getWrapper(document, elements);
}

export async function load({ logger, window, document, elements }) {
  require('./style.less');

  async function toggleFullscreen(force) {
    const active = typeof force === 'boolean' ? force : !document.body.classList.contains('mem-bvt-fullscreen');
    document.body.classList.toggle('mem-bvt-fullscreen', active);
    $button.innerText = active ? '退出网页全屏' : '网页全屏';
    await sleep(100);
    elements.playerVue.resizePlayer();
  }

  window.addEventListener('resize', () => {
    if (document.body.classList.contains('mem-bvt-fullscreen')) {
      elements.playerVue.resizePlayer();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('mem-bvt-fullscreen')) {
      toggleFullscreen(false);
    }
  });

  const $wrapper = getWrapper(document, elements);

  const $button = document.createElement('div');
  $button.className = 'mem-bvp-btn';
  $button.innerText = '网页全屏';
  $button.onclick = () => toggleFullscreen();
  $wrapper.insertBefore($button, $wrapper.firstChild);
}
