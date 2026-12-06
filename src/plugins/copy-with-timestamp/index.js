import { copyToClipboard, showMessage, loadUrlQuery, dumpUrlQuery } from '../../utils/browser.js';

export const name = '带时间戳的地址复制（精准空降）';
export const required = ['builtin-video-pages'];
export const namespace = '智云课堂';

function getWrapper(document, elements) {
  const $wrapper = elements?.player?.querySelector('.control-bottom .control-right') || document.querySelector('.control-bottom .control-right');
  if (!$wrapper || !$wrapper.children || $wrapper.children.length === 0) {
    return null;
  }
  return $wrapper;
}

function getPageQuery(loc) {
  if (loc.hash && loc.hash.includes('?')) {
    return loadUrlQuery(loc.hash.slice(loc.hash.indexOf('?'))) || {};
  }
  return loadUrlQuery(loc.search) || {};
}

function buildTimestampUrl(loc, ts) {
  if (loc.hash && loc.hash.includes('?')) {
    const qIdx = loc.hash.indexOf('?');
    const hashPath = loc.hash.slice(0, qIdx);
    const query = loadUrlQuery(loc.hash.slice(qIdx)) || {};
    query.ts = ts;
    return loc.origin + loc.pathname + loc.search + hashPath + dumpUrlQuery(query);
  }
  const url = loc.origin + loc.pathname;
  const query = loadUrlQuery(loc.search) || {};
  query.ts = ts;
  return url + dumpUrlQuery(query) + (loc.hash || '');
}

export function check({ document, elements }) {
  return !!getWrapper(document, elements);
}

export async function load({ logger, document, elements }) {
  async function copyLinkWithTimestamp() {
    const ts = Math.floor(elements.playerVue.getPlayTime());
    const finalUrl = buildTimestampUrl(document.location, ts);
    copyToClipboard(finalUrl);
    showMessage('复制成功！');
  }

  const query = getPageQuery(document.location);
  if (query.ts) {
    try {
      logger.info('需定位到对应时间戳');
      logger.log('player', elements.playerVue);
      logger.log('playTime', elements.playerVue.getPlayTime());
      elements.playerVue.setPlayerPlayTime(query.ts);
      logger.log('playTime', elements.playerVue.getPlayTime());
    } catch (e) {
      logger.error('定位失败', e);
    }
  }

  const $wrapper = getWrapper(document, elements);

  const $button = document.createElement('div');
  $button.className = 'mem-bvp-btn';
  $button.innerText = '复制地址(精准空降)';
  $button.onclick = () => copyLinkWithTimestamp();
  $wrapper.insertBefore($button, $wrapper.firstChild);
}
