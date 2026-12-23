// Render Episode 4 atau 5 Kapal Bajak Laut 3D -> MP4 fullscreen (1920x1080, 30fps).
const fs = require('fs'), path = require('path');
const localBrowserCache = path.join(__dirname, 'node_modules', '.cache', 'ms-playwright');
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync(localBrowserCache)) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = localBrowserCache;
}
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const { spawn, spawnSync, execFileSync } = require('child_process');
const ffmpegPath = require('ffmpeg-static') || 'ffmpeg';
const episode = ['1', '5'].includes(process.argv[2]) ? Number(process.argv[2]) : 4;
const episodeAnimationName = `Episode${episode}Animation`;
const episodePrefix = `episode${episode}`;
const W = 1920, H = 1080, FPS = 30;
let DUR = episode === 1 ? 74.63 : 60;
const dir = __dirname, tmp = path.join(dir, '_build');
const output = path.join(dir, `kapal_bajak_laut_${episodePrefix}_fullscreen.mp4`);
const renderOutput = path.join(dir, `kapal_bajak_laut_${episodePrefix}_fullscreen.rendering.mp4`);
const audioCapturePath = path.join(tmp, `${episodePrefix}_source_mix.webm`);
const subtitlePath = path.join(tmp, `subtitle_${episodePrefix}.ass`);
fs.mkdirSync(tmp, { recursive: true });
let voiceoverPath;
if (episode === 1) {
  voiceoverPath = null;
} else if (episode === 5) {
  const voDir = path.join(dir, '..', 'vo');
  const openingPath = path.join(voDir, 'vo_story_pembuka.mp3');
  const storyPath = path.join(voDir, 'vo_story.mp3');
  const characterPath = path.join(voDir, 'vo_karakter.mp3');
  const readDuration = file => Number(execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file
  ], { encoding: 'utf8' }).trim());
  const openingDuration = readDuration(openingPath);
  const storyDuration = readDuration(storyPath);
  const characterDuration = readDuration(characterPath);
  const storyDelay = Math.round(openingDuration * 1000);
  const characterDelay = 30000;
  const voiceoverEnd = Math.max(openingDuration + storyDuration, characterDelay / 1000 + characterDuration);
  DUR = Math.ceil(voiceoverEnd);
  voiceoverPath = path.join(tmp, 'episode5_voice_mix.m4a');
  const mix = spawnSync(ffmpegPath, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-i', openingPath, '-i', storyPath, '-i', characterPath,
    '-filter_complex',
    `[0:a]aresample=44100[intro];[1:a]adelay=${storyDelay}:all=1,aresample=44100[story];[2:a]adelay=${characterDelay}:all=1,aresample=44100[character];[intro][story][character]amix=inputs=3:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.95[voice]`,
    '-map', '[voice]', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', voiceoverPath
  ], { encoding: 'utf8' });
  if (mix.error) throw mix.error;
  if (mix.status !== 0) throw new Error(`Episode 5 voice mix failed: ${mix.stderr || mix.stdout}`);
  console.log(`VO Episode 5 digabung: pembuka ${openingDuration.toFixed(2)} dtk, story ${storyDuration.toFixed(2)} dtk, karakter mulai detik 30 (${characterDuration.toFixed(2)} dtk).`);
} else {
  voiceoverPath = path.join(dir, '..', 'vo', 'vo_narator_ep4.mp3');
}
// Render terisolasi agar file sumber dan aset lain tetap tidak berubah.
const sourceHtml = episode === 1 ? 'Kapal_Bajak_Laut_3D_Episode1.html' : 'Kapal Bajak Laut 3D.html';
let html = fs.readFileSync(path.join(dir, sourceHtml), 'utf8')
  .replace(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/, 'three.min.js');
if (episode === 4) {
  const ep4VoiceData = `data:audio/mpeg;base64,${fs.readFileSync(voiceoverPath).toString('base64')}`;
  html = html.replace('data-episode4-src="../vo/vo_narator_ep4.mp3"', `data-episode4-src="${ep4VoiceData}"`);
}
fs.writeFileSync(path.join(tmp, 'index.html'), html);
for (const asset of [
  'three.min.js',
  'aset-3d.js',
  'episode1.css',
  'episode1-engine.js',
  'episode1-karakter-rig.js',
  'episode1-mode.js',
  'episode1-player.js',
  'karakter-rig.js',
  'animasi_ep4.js',
  'animasi_ep1.js',
  'animasi_ep5.js',
  'kapal-dagang-ep1.js',
  'episode1-visual.js',
  'episode4-visual.js',
  'episode5-visual.js',
  'arsip-samudra-logo.png'
]) {
  fs.copyFileSync(path.join(dir, asset), path.join(tmp, asset));
}

function assTime(seconds) {
  const centiseconds = Math.round(seconds * 100);
  const hours = Math.floor(centiseconds / 360000);
  const minutes = Math.floor((centiseconds % 360000) / 6000);
  const secs = Math.floor((centiseconds % 6000) / 100);
  return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centiseconds % 100).padStart(2, '0')}`;
}

function createCueSubtitles(cues, audioDuration) {
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Default,Impact,58,&H00FFFFFF,&H0000FFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,5,2,2,100,100,72,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text`;
  const events = [];
  for (const cue of cues) {
    const start = Number(cue.mulai);
    const end = Math.min(Number(cue.selesai), DUR, audioDuration);
    const words = String(cue.caption || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;

    const weights = words.map(word => Math.max(1, (word.match(/[aiueo]/gi) || []).length));
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    let elapsedWeight = 0;
    words.forEach((word, index) => {
      const eventStart = start + (end - start) * elapsedWeight / totalWeight;
      elapsedWeight += weights[index];
      const eventEnd = start + (end - start) * elapsedWeight / totalWeight;
      const nextWord = words[index + 1];
      const text = `{\\c&H0000FFFF&\\b1}${word}{\\rDefault}${nextWord ? ` ${nextWord}` : ''}`;
      events.push(`Dialogue: 0,${assTime(eventStart)},${assTime(eventEnd)},Default,,0,0,0,,${text}`);
    });
  }
  return `${header}\n${events.join('\n')}\n`;
}

async function captureSourceAudio(browser, url, currentEpisode) {
  const page = await browser.newPage({ viewport: { width: 320, height: 180 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error));
  page.on('console', message => {
    if (message.type() === 'error') pageErrors.push(new Error(message.text()));
  });
  try {
    await page.goto(url);
    await page.waitForFunction(currentEpisode => {
      const audio = document.getElementById('vo-narator');
      return window[`Episode${currentEpisode}Animation`] &&
        (currentEpisode === 1 ? window.Episode1Visual : window.Episode4Visual) &&
        (currentEpisode !== 5 || window.Episode5Visual) && audio && audio.readyState >= 2;
    }, currentEpisode, { timeout: 30000 });
    await page.evaluate(() => {
      const audio = document.getElementById('vo-narator');
      const NativeAudioContext = window.AudioContext || window.webkitAudioContext;
      if (!NativeAudioContext || !window.MediaRecorder) throw new Error('Audio capture APIs are unavailable.');

      const context = new NativeAudioContext();
      const streamDestination = context.createMediaStreamDestination();
      const output = context.createGain();
      output.connect(streamDestination);
      Object.defineProperty(context, 'destination', { configurable: true, value: output });

      const CapturedAudioContext = function () { return context; };
      CapturedAudioContext.prototype = NativeAudioContext.prototype;
      Object.setPrototypeOf(CapturedAudioContext, NativeAudioContext);
      window.AudioContext = CapturedAudioContext;
      if (window.webkitAudioContext) window.webkitAudioContext = CapturedAudioContext;

      context.createMediaElementSource(audio).connect(output);
      const chunks = [];
      const recorder = new MediaRecorder(streamDestination.stream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 256000
      });
      recorder.addEventListener('dataavailable', event => {
        if (event.data.size) chunks.push(event.data);
      });
      window.__finishAudioCapture = () => new Promise((resolve, reject) => {
        recorder.addEventListener('stop', async () => {
          try {
            const blob = new Blob(chunks, { type: recorder.mimeType });
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(',', 2)[1]);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          } catch (error) {
            reject(error);
          }
        }, { once: true });
        recorder.stop();
      });
      recorder.start(250);
    });
    await page.addStyleTag({ content: '#cams,#tod{display:none!important}' });
    await page.click(currentEpisode === 1 ? '#pl-play' : '#btn-mulai');
    await page.waitForFunction(() => {
      const audio = document.getElementById('vo-narator');
      return audio.ended || audio.error;
    }, null, { timeout: 75000 });
    const audioStatus = await page.evaluate(() => {
      const audio = document.getElementById('vo-narator');
      return { ended: audio.ended, error: audio.error && audio.error.message, duration: audio.duration };
    });
    if (audioStatus.error || !audioStatus.ended) {
      throw new Error(`Episode ${currentEpisode} VO playback failed: ${audioStatus.error || 'audio did not reach its end'}`);
    }
    await page.waitForTimeout(500);
    const encodedAudio = await page.evaluate(() => window.__finishAudioCapture());
    if (!encodedAudio) throw new Error('Browser audio capture returned an empty recording.');
    const audio = Buffer.from(encodedAudio, 'base64');
    if (audio.length < 4096) throw new Error('Browser audio capture is unexpectedly small.');
    fs.writeFileSync(audioCapturePath, audio);
    if (pageErrors.length) throw new Error(`Audio capture page reported: ${pageErrors[0].message}`);
    console.log(`VO + SFX HTML tersimpan (${audio.length} bytes, ${audioStatus.duration.toFixed(2)} dtk).`);
  } finally {
    await page.close();
  }
}

async function render() {
  const url = pathToFileURL(path.join(tmp, 'index.html')).href + (episode === 5 ? '?episode=5' : '');
  let br;
  let ff;
  const browserOptions = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    browserOptions.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  try {
    br = await chromium.launch(browserOptions);
    const pg = await (await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
    const pageErrors = [];
    pg.on('pageerror', e => { pageErrors.push(e); console.error('PAGE ERROR', e.message); });
    // jam virtual: performance.now / Date.now / rAF dikendalikan manual
    await pg.addInitScript(() => {
      let now = 0, id = 0, timerId = 0, cbs = new Map(), timers = new Map();
      const animations = new Map();
      performance.now = () => now;
      const d0 = Date.now(); Date.now = () => d0 + now;
      window.requestAnimationFrame = cb => { cbs.set(++id, cb); return id; };
      window.cancelAnimationFrame = i => cbs.delete(i);
      const scheduleTimer = (callback, delay, args, interval) => {
        const timer = ++timerId;
        timers.set(timer, { callback, args, due: now + Math.max(0, Number(delay) || 0), interval });
        return timer;
      };
      window.setTimeout = (callback, delay, ...args) => scheduleTimer(callback, delay, args, 0);
      window.setInterval = (callback, delay, ...args) => {
        const interval = Math.max(1, Number(delay) || 0);
        return scheduleTimer(callback, interval, args, interval);
      };
      window.clearTimeout = timer => timers.delete(timer);
      window.clearInterval = timer => timers.delete(timer);
      const runTimers = () => {
        let count = 0;
        while (true) {
          let dueTimer = null;
          for (const [timer, task] of timers) {
            if (task.due <= now && (!dueTimer || task.due < dueTimer.task.due)) dueTimer = { timer, task };
          }
          if (!dueTimer) break;
          if (++count > 10000) throw new Error('Virtual timer loop exceeded its safety limit.');
          if (dueTimer.task.interval) dueTimer.task.due += dueTimer.task.interval;
          else timers.delete(dueTimer.timer);
          if (typeof dueTimer.task.callback === 'function') dueTimer.task.callback(...dueTimer.task.args);
        }
      };
      const syncAnimations = () => {
        document.getAnimations().forEach(animation => {
          if (!animations.has(animation)) {
            animation.pause();
            animations.set(animation, now);
          }
          animation.currentTime = Math.max(0, now - animations.get(animation));
        });
      };
      window.__step = ms => {
        now += ms;
        runTimers();
        const l = [...cbs]; cbs.clear(); l.forEach(([, cb]) => cb(now));
        runTimers();
        syncAnimations();
      };
    });
    await pg.goto(url);
    await pg.waitForFunction(currentEpisode => {
      const audio = document.getElementById('vo-narator');
      return window[`Episode${currentEpisode}Animation`] &&
        (currentEpisode === 1 ? window.Episode1Visual : window.Episode4Visual) &&
        (currentEpisode !== 5 || window.Episode5Visual) && audio && audio.readyState >= 2;
    }, episode, { timeout: 30000 });
    await pg.waitForTimeout(1500);
    await pg.addStyleTag({ content: '#ui,#caption-word,#vo-panel,#fxp,#player,#pl-buka{display:none!important}' });
    const cues = await pg.evaluate(name => {
      const animation = window[name];
      return animation.timeline || animation.captions || [];
    }, episodeAnimationName);
    if (episode === 1) {
      for (let i = 0; i < cues.length; i++) {
        const [mulai, selesai, caption] = cues[i];
        cues[i] = { mulai, selesai, caption };
      }
    }
    if (!cues.length) throw new Error(`Timeline Episode ${episode} tidak ditemukan di halaman.`);
    const audioDuration = await pg.evaluate(() => document.getElementById('vo-narator').duration);
    if (!Number.isFinite(audioDuration) || audioDuration <= 0) throw new Error(`Durasi VO Episode ${episode} tidak valid.`);
    fs.writeFileSync(subtitlePath, createCueSubtitles(cues, audioDuration), 'utf8');
    if (audioDuration < DUR) {
      console.warn(`VO Episode ${episode} berdurasi ${audioDuration.toFixed(2)} dtk; semua visual tetap dirender sampai ${DUR} dtk.`);
    }
    await pg.evaluate(name => window[name].reset(), episodeAnimationName);
    await captureSourceAudio(br, url, episode);
    await pg.evaluate(() => {
      const audio = document.getElementById('vo-narator');
      Object.defineProperty(audio, 'paused', { configurable: true, get: () => false });
      Object.defineProperty(audio, 'currentTime', { configurable: true, get: () => window.__renderTime || 0 });
    });
    ff = spawn(ffmpegPath, ['-hide_banner', '-loglevel', 'warning', '-nostats', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', audioCapturePath,
      '-map', '0:v:0', '-map', '1:a:0', '-vf', `ass=${path.basename(subtitlePath)}`, '-t', String(DUR),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', renderOutput], { cwd: tmp, stdio: ['pipe', 'inherit', 'inherit'] });
    let ffInputError = null;
    ff.stdin.on('error', error => { ffInputError = error; });
    const waitForDrain = () => new Promise((resolve, reject) => {
      const onDrain = () => {
        ff.stdin.removeListener('error', onError);
        resolve();
      };
      const onError = error => {
        ff.stdin.removeListener('drain', onDrain);
        reject(error);
      };
      ff.stdin.once('drain', onDrain);
      ff.stdin.once('error', onError);
    });
    const ffDone = new Promise((resolve, reject) => {
      ff.once('error', reject);
      ff.once('close', (code, signal) => resolve({ code, signal }));
    });
    const N = Math.round(DUR * FPS);
    for (let i = 0; i < N; i++) {
      if (ffInputError) throw ffInputError;
      if (ff.exitCode !== null) throw new Error(`FFmpeg exited early with code ${ff.exitCode}.`);
      await pg.evaluate(({ time, ms }) => {
        window.__renderTime = time;
        window.tickAnimasi(time);
        window.__step(ms);
      }, { time: i / FPS, ms: 1000 / FPS });
      const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await waitForDrain();
      if (i % 90 === 0) console.log(`frame ${i}/${N}`);
    }
    ff.stdin.end();
    const { code, signal } = await ffDone;
    if (code !== 0) throw new Error(`FFmpeg exited with code ${code}${signal ? ` (${signal})` : ''}.`);
    if (pageErrors.length) throw new Error(`Browser reported ${pageErrors.length} page error(s).`);
    fs.renameSync(renderOutput, output);
    console.log(`SELESAI: kapal_bajak_laut_${episodePrefix}_fullscreen.mp4`);
  } finally {
    if (ff && ff.exitCode === null) ff.kill();
    if (br) await br.close();
    if (fs.existsSync(audioCapturePath)) fs.unlinkSync(audioCapturePath);
  }
}

render().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
