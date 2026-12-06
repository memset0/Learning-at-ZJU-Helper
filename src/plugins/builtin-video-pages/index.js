import { isVueReady } from '../../utils/vue.js';
import { getVideoPageType } from '../../utils/checker.js';

export const name = '[builtin]视频页面前置';
export const description = '内置插件，用于处理智云课堂的视频页面的播放器及相关内容。另外，将这一插件加入到其余模块的前置列表中，可以确保这些模块在播放器加载后再进行加载。';

export function skip({ env }) {
  return !env.isVideoPage;
}

function createInteractivePlayerAdapter($player, courseVue, document) {
  return {
    liveType: 'replay',
    get rawPlayer() {
      return courseVue.player;
    },
    getPlayTime() {
      const cmcPlayer = courseVue.player;
      if (cmcPlayer && typeof cmcPlayer.getPlayTime === 'function') {
        const t = cmcPlayer.getPlayTime();
        if (typeof t === 'number' && !Number.isNaN(t)) {
          return t;
        }
      }
      const $video = $player.querySelector('#cmc_player_video');
      return $video ? $video.currentTime : 0;
    },
    setPlayerPlayTime(ts) {
      const time = Number(ts);
      if (Number.isNaN(time) || time < 0) {
        return;
      }
      courseVue.nowPlayTime = time;
      courseVue._resumeApplied = true;
      const doSeek = () => {
        if (typeof courseVue.syncAllVideoTime === 'function') {
          courseVue.syncAllVideoTime(time, 1);
        } else if (courseVue.player && typeof courseVue.player.seekPlay === 'function') {
          courseVue.player.seekPlay(time);
        } else {
          const $video = $player.querySelector('#cmc_player_video');
          if ($video) {
            $video.currentTime = time;
          }
        }
      };
      const $video = $player.querySelector('#cmc_player_video');
      if ($video && $video.readyState < 1) {
        $video.addEventListener('loadedmetadata', doSeek, { once: true });
      } else {
        doSeek();
      }
    },
    resizePlayer() {
      const isFullscreen = document.body.classList.contains('mem-bvt-fullscreen');
      if (isFullscreen) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (courseVue.player && typeof courseVue.player.resize === 'function') {
          courseVue.player.resize(w, h);
        }
        if (courseVue.$refs?.pptContainer) {
          courseVue.$refs.pptContainer.style.width = `${w}px`;
          courseVue.$refs.pptContainer.style.height = `${h}px`;
        }
        if (courseVue.$refs?.danmuContainer) {
          courseVue.$refs.danmuContainer.style.height = `${h / 2}px`;
        }
      } else if (typeof courseVue.computeRatio === 'function') {
        courseVue.computeRatio();
      }
    },
  };
}

function getElements({ document }) {
  const type = getVideoPageType();

  if (type === 'interactivemeta') {
    const $course = document.querySelector('.container.flex-col');
    const $player = document.querySelector('#cmc_video');
    const $wrapper = document.querySelector('.container.flex-col > header');

    if (!isVueReady($course) || !$course.__vue__.player || !$player || !$wrapper) {
      return null;
    }

    const courseVue = $course.__vue__;
    return {
      type,
      course: $course,
      player: $player,
      wrapper: $wrapper,
      courseVue,
      playerVue: createInteractivePlayerAdapter($player, courseVue, document),
    };
  }

  const $course = document.querySelector('.living-page-wrapper');
  const $player = document.querySelector('#cmcPlayer_container');
  const $wrapper = document.querySelector('.living-page-wrapper .operate_wrap');

  if (!isVueReady($course) || !isVueReady($player) || !$wrapper) {
    return null;
  }

  return {
    type: type || 'classroom',
    course: $course,
    player: $player,
    wrapper: $wrapper,
    courseVue: $course.__vue__,
    playerVue: $player.__vue__,
  };
}

export function check({ document }) {
  // 检查能否从 document 中获取到播放器组件和对应的 Vue 实例。
  // 直到能够获取，才结束等待并正式加载本插件。
  return !!getElements({ document });
}

export function load({ logger, document, extendContext }) {
  require('./style.less');

  const elements = getElements({ document });
  logger.debug('视频页面元素:', elements);
  extendContext({ elements });

  const $wrapper = elements.wrapper;
  const $btn_group = document.createElement('div');
  if (elements.type === 'interactivemeta') {
    $btn_group.className = 'mem-btn-group mem-btn-group-interactive';
    const $anchor = $wrapper.querySelector('.help-wrapper') || $wrapper.querySelector('.down') || $wrapper.querySelector('.volume');
    $wrapper.insertBefore($btn_group, $anchor || null);
  } else {
    $btn_group.className = 'mem-btn-group';
    $wrapper.insertBefore($btn_group, $wrapper.firstChild);
  }
  logger.debug('wrapper', $wrapper);

  function addButton(key, text, callback) {
    const $btn = document.createElement('button');
    $btn.className = 'mem-btn mem-btn-primary';
    $btn.textContent = text;
    if (elements.type !== 'interactivemeta') {
      $btn.style = 'display: inline-block';
    }
    $btn.setAttribute('data-key', key);

    $btn.onclick = () => {
      callback({
        element: $btn,
        setStatus: (status) => {
          logger.debug('(button)' + text, 'set status:', status);
          if (status) {
            $btn.innerText = text + '(' + status + ')';
          } else {
            $btn.innerText = text;
          }
        },
      });
    };

    for (const $current of $btn_group.children) {
      // 保持 data-key 有序
      if (Number($current.getAttribute('data-key')) > key) {
        $btn_group.insertBefore($btn, $current);
        return $btn;
      }
    }

    $btn_group.appendChild($btn);
    return $btn;
  }

  extendContext({ addButton });
}
