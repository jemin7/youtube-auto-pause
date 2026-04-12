
(function () {
  'use strict';

  

  let enabled = true;

  /**
   * @type {Set<HTMLVideoElement>}
   */
  const pausedByUs = new Set();

  

  
  function getVideos() {
    return Array.from(document.querySelectorAll('video'));
  }

  function pauseAll() {
    getVideos().forEach((video) => {
      if (!video.paused) {
        video.pause();
        pausedByUs.add(video);
      }
    });
  }

  function resumeAll() {
    getVideos().forEach((video) => {
      if (pausedByUs.has(video)) {
        video.play().catch(() => {
          
        });
        pausedByUs.delete(video);
      }
    });
    
    pausedByUs.forEach((video) => {
      if (!document.contains(video)) pausedByUs.delete(video);
    });
  }

  

  function handleVisibilityChange() {
    if (!enabled) return;

    if (document.visibilityState === 'hidden') {
      pauseAll();
    } else {
      resumeAll();
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange);

  

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'SET_ENABLED') {
      enabled = message.enabled;

      
      if (!enabled) {
        resumeAll();
      }

      sendResponse({ ok: true, enabled });
    }

    if (message.type === 'GET_STATUS') {
      sendResponse({ enabled, videoCount: getVideos().length });
    }

    return true; 
  });

  

  chrome.storage.sync.get({ enabled: true }, (result) => {
    enabled = result.enabled;
  });
})();
