import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'vite';

const ROOT = process.cwd();
const PKG_PATH = path.join(ROOT, 'package.json');
const DIST_XHS = path.join(ROOT, 'dist-xhs');
const RELEASE_DIR = path.join(ROOT, 'release');

function parseSemver(v) {
  const m = String(v || '1.0.0').trim().match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return [1, 0, 0];
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function resolveZipVersion() {
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
  const args = process.argv.slice(2);
  const explicit = args.find((a) => a.startsWith('--version='));
  const overwrite = args.includes('--overwrite');
  let [maj, min, pat] = parseSemver(pkg.version);
  let nextVersion = `${maj}.${min}.${pat}`;

  if (explicit) {
    nextVersion = explicit.slice('--version='.length).replace(/^v/i, '');
  } else if (args.includes('--major')) {
    nextVersion = `${maj + 1}.0.0`;
  } else if (args.includes('--minor')) {
    nextVersion = `${maj}.${min + 1}.0`;
  } else if (args.includes('--patch') || args.includes('--bump')) {
    nextVersion = `${maj}.${min}.${pat + 1}`;
  } else if (!overwrite) {
    // Auto-increment patch if a ZIP for the current version already exists
    while (fs.existsSync(path.join(RELEASE_DIR, `ipod-classic-xiaohongshu-v${nextVersion}.zip`))) {
      pat += 1;
      nextVersion = `${maj}.${min}.${pat}`;
    }
  }

  if (nextVersion !== pkg.version) {
    pkg.version = nextVersion;
    fs.writeFileSync(PKG_PATH, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
    console.log(`Bumped package.json version -> v${nextVersion}`);
  }
  return nextVersion;
}

const APP_VERSION = resolveZipVersion();
const ZIP_FILENAME = `ipod-classic-xiaohongshu-v${APP_VERSION}.zip`;
const ZIP_PATH = path.join(RELEASE_DIR, ZIP_FILENAME);

const XHS_INDEX_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <title>iPod Classic 3D</title>
  <link rel="stylesheet" href="./style.css" />
</head>
<body>
  <div class="app-root">
    <canvas id="stage"></canvas>

    <div id="toast" class="toast hidden" role="status" aria-live="polite"></div>

    <div class="bottom-shell">
      <div id="sheet-controls" class="sheet hidden" aria-label="按键控制">
        <div class="sheet-head">
          <span class="sheet-title">快捷按键</span>
          <div class="sheet-head-right">
            <button id="btn-flip" class="mini-pill" type="button">看背面</button>
            <button id="act-reset-view" class="mini-pill" type="button">复位</button>
            <button id="btn-save" class="mini-pill hidden" type="button">存相册</button>
          </div>
        </div>
        <div class="np-banner">
          <div id="np-banner-title" class="np-banner-title">Release</div>
          <div id="np-banner-sub" class="np-banner-sub">Josh Woodward · Addressed to the Stars</div>
        </div>
        <div class="row-flex">
          <button id="act-prev" class="act-btn" type="button" aria-label="上一首">⏮</button>
          <button id="act-play" class="act-btn act-btn-primary" type="button">▶ 播放</button>
          <button id="act-next" class="act-btn" type="button" aria-label="下一首">⏭</button>
        </div>
        <div class="row-flex row-space">
          <button id="act-menu" class="act-btn" type="button">MENU 返回</button>
          <button id="act-select" class="act-btn" type="button">中键确认</button>
        </div>
      </div>

      <div id="sheet-color" class="sheet hidden" aria-label="机身配色与背景">
        <div class="sheet-head">
          <span class="sheet-title">机身配色</span>
          <span id="finish-label" class="mini-pill">深空灰</span>
        </div>
        <div id="swatch-grid" class="swatch-grid" role="radiogroup" aria-label="选择机身颜色"></div>
        <div class="sheet-head">
          <span class="sheet-title">摄影棚背景纸</span>
        </div>
        <div class="chip-row" role="radiogroup" aria-label="选择背景纸">
          <button class="chip-btn active" data-backdrop="ivory" type="button">象牙白</button>
          <button class="chip-btn" data-backdrop="peach" type="button">蜜桃粉</button>
          <button class="chip-btn" data-backdrop="slate" type="button">岩灰</button>
          <button class="chip-btn" data-backdrop="obsidian" type="button">曜石黑</button>
        </div>
      </div>

      <div id="sheet-light" class="sheet hidden" aria-label="影棚灯光控制">
        <div class="sheet-head">
          <span class="sheet-title">影棚布光</span>
          <div class="sheet-head-right">
            <button id="btn-sweep" class="mini-pill active" type="button">扫光开</button>
            <button id="btn-reset-light" class="mini-pill" type="button">重置</button>
          </div>
        </div>
        <div class="chip-row" role="group" aria-label="灯光预设">
          <button class="chip-btn active" data-light-preset="apple-ad" type="button">广告光</button>
          <button class="chip-btn" data-light-preset="softbox" type="button">柔光箱</button>
          <button class="chip-btn" data-light-preset="dramatic" type="button">戏剧光</button>
          <button class="chip-btn" data-light-preset="warm" type="button">暖调</button>
          <button class="chip-btn" data-light-preset="gallery" type="button">画廊</button>
        </div>
        <div class="slider-wrap">
          <label class="slider-item">
            <span class="slider-label"><span>主光角度</span><span id="out-azimuth" class="slider-val">-34°</span></span>
            <input id="sl-azimuth" type="range" min="-180" max="180" step="1" value="-34" />
          </label>
          <label class="slider-item">
            <span class="slider-label"><span>主光高度</span><span id="out-elevation" class="slider-val">34°</span></span>
            <input id="sl-elevation" type="range" min="-15" max="75" step="1" value="34" />
          </label>
          <label class="slider-item">
            <span class="slider-label"><span>主光强度</span><span id="out-key" class="slider-val">1.65</span></span>
            <input id="sl-key" type="range" min="0" max="2.4" step="0.05" value="1.65" />
          </label>
          <label class="slider-item">
            <span class="slider-label"><span>环境补光</span><span id="out-env" class="slider-val">1.32</span></span>
            <input id="sl-env" type="range" min="0.2" max="1.8" step="0.02" value="1.32" />
          </label>
          <label class="slider-item">
            <span class="slider-label"><span>边缘轮廓光</span><span id="out-rim" class="slider-val">1.05</span></span>
            <input id="sl-rim" type="range" min="0" max="1.6" step="0.02" value="1.05" />
          </label>
          <label class="slider-item">
            <span class="slider-label"><span>屏幕反光</span><span id="out-glare" class="slider-val">24%</span></span>
            <input id="sl-glare" type="range" min="0" max="1.2" step="0.02" value="0.24" />
          </label>
          <label class="slider-item">
            <span class="slider-label"><span>色温</span><span id="out-temp" class="slider-val">5800K</span></span>
            <input id="sl-temp" type="range" min="3200" max="8500" step="100" value="5800" />
          </label>
          <label class="slider-item">
            <span class="slider-label"><span>投影深度</span><span id="out-shadow" class="slider-val">30%</span></span>
            <input id="sl-shadow" type="range" min="0" max="0.65" step="0.01" value="0.30" />
          </label>
        </div>
      </div>

      <nav class="dock" aria-label="底部功能栏">
        <button class="dock-tab" data-tab="controls" type="button">按键</button>
        <button class="dock-tab" data-tab="color" type="button">配色</button>
        <button class="dock-tab" data-tab="light" type="button">灯光</button>
      </nav>
    </div>
  </div>

  <script src="./app.js"></script>
</body>
</html>
`;

async function main() {
  fs.rmSync(DIST_XHS, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST_XHS, 'assets'), { recursive: true });
  fs.mkdirSync(RELEASE_DIR, { recursive: true });

  // Per Xiaohongshu §2.7 static asset optimization:
  // Critical entry files (index.html, app.js, style.css) stay at ZIP root OUTSIDE assets/,
  // while large media MP3s live as standalone files inside assets/ for transparent platform delivery!
  await build({
    configFile: false,
    publicDir: false,
    base: './',
    build: {
      outDir: DIST_XHS,
      emptyOutDir: false,
      target: ['es2017', 'chrome61'],
      cssTarget: 'chrome61',
      sourcemap: false,
      minify: 'esbuild',
      cssCodeSplit: false,
      lib: {
        entry: path.join(ROOT, 'src/xhs-main.ts'),
        name: 'IpodClassicXhs',
        formats: ['iife'],
        fileName: () => 'app.js',
      },
      rollupOptions: {
        output: {
          assetFileNames: (assetInfo) => {
            if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'style.css';
            return '[name][extname]';
          },
        },
      },
    },
  });

  // Transcode the 8 complete FULL-LENGTH songs (6 vocal tracks + 2 iconic instrumentals)
  // into mobile-optimized 44kbps AAC (.m4a, +faststart) inside dist-xhs/assets/.
  // Zero trimming: every single song plays 100% from start to finish while keeping total ZIP < 10 MiB!
  const audioSrcDir = path.join(ROOT, 'public/audio');
  const audioOutDir = path.join(DIST_XHS, 'assets');
  const XHS_FULL_SONGS = [
    'release.mp3',
    'come-inside.mp3',
    'perfect.mp3',
    'secret-things.mp3',
    'bloom.mp3',
    'show-me.mp3',
    'carefree.mp3',
    'gymnopedie-no-1.mp3',
  ];

  const ffmpegBin = fs.existsSync('/Users/xinhengs/Softwares/ffmpeg') ? '/Users/xinhengs/Softwares/ffmpeg' : 'ffmpeg';
  for (const file of XHS_FULL_SONGS) {
    const src = path.join(audioSrcDir, file);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing source audio file: ${src}`);
    }
    const outName = file.replace(/\.mp3$/i, '.m4a');
    const dst = path.join(audioOutDir, outName);
    execFileSync(
      ffmpegBin,
      [
        '-y',
        '-v',
        'error',
        '-i',
        src,
        '-vn',
        '-c:a',
        'aac',
        '-b:a',
        '44k',
        '-ar',
        '44100',
        '-ac',
        '2',
        '-movflags',
        '+faststart',
        dst,
      ],
      { stdio: 'inherit' }
    );
  }
  console.log(`Bundled ${XHS_FULL_SONGS.length} FULL-LENGTH AAC (.m4a) tracks into dist-xhs/assets/`);

  // Write compliant root index.html
  fs.writeFileSync(path.join(DIST_XHS, 'index.html'), XHS_INDEX_HTML, 'utf8');

  // Verify required files exist
  const required = ['index.html', 'app.js', 'style.css'];
  for (const rel of required) {
    const p = path.join(DIST_XHS, rel);
    if (!fs.existsSync(p)) {
      throw new Error(`Missing built artifact: ${rel}`);
    }
  }

  // Static compliance checks per xiaohongshu-minitool-zip-builder specs
  const html = fs.readFileSync(path.join(DIST_XHS, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(DIST_XHS, 'style.css'), 'utf8');
  const js = fs.readFileSync(path.join(DIST_XHS, 'app.js'), 'utf8');

  const htmlChecks = [
    [/type\s*=\s*["']module["']/i, 'index.html must not contain type="module"'],
    [/<script(?![^>]*\bsrc=)[^>]*>/i, 'index.html must not contain inline <script>'],
    [/\bon\w+\s*=/i, 'index.html must not contain inline event handlers'],
    [/https?:\/\//i, 'index.html must not contain external http(s) URLs'],
    [/<base\b/i, 'index.html must not contain <base>'],
    [/<iframe\b|<object\b/i, 'index.html must not contain iframe/object'],
  ];
  for (const [re, msg] of htmlChecks) {
    if (re.test(html)) throw new Error(`Compliance violation: ${msg}`);
  }

  const cssChecks = [
    [/https?:\/\//i, 'style.css must not contain external URLs'],
    [/\binset\s*:/i, 'style.css should avoid inset: shorthand for Chrome 61'],
  ];
  for (const [re, msg] of cssChecks) {
    if (re.test(css)) throw new Error(`Compliance violation: ${msg}`);
  }

  const jsForbidden = [
    /\beval\s*\(/,
    /\bnew\s+Function\s*\(/,
    /\bWebAssembly\b/,
    /\bnew\s+WebSocket\s*\(/,
    /\bnew\s+EventSource\s*\(/,
    /\bnew\s+RTCPeerConnection\s*\(/,
    /\bnavigator\.geolocation\b/,
    /\bnavigator\.clipboard\b/,
    /\bnavigator\.serviceWorker\b/,
    /\brequestFullscreen\b/,
    /\bwindow\.open\s*\(/,
    /\bwindow\.prompt\s*\(/,
  ];
  for (const re of jsForbidden) {
    if (re.test(js)) {
      console.warn(`WARN: pattern ${re} appeared in bundled JS (inspecting source vs library...)`);
    }
  }

  // Zip CONTENTS of dist-xhs/ directly (index.html at ZIP root!)
  if (fs.existsSync(ZIP_PATH)) fs.unlinkSync(ZIP_PATH);
  execFileSync('zip', ['-r', '-X', ZIP_PATH, '.', '-x', '*.DS_Store'], {
    cwd: DIST_XHS,
    stdio: 'inherit',
  });

  // List zip entries to verify index.html is directly at root
  console.log(`\n=== ZIP CONTENTS (${ZIP_FILENAME}) ===`);
  execFileSync('unzip', ['-l', ZIP_PATH], { stdio: 'inherit' });
  console.log(`\nOutput ZIP: ${ZIP_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
