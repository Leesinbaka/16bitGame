/**
 * 《楓葉物語 DX》主程式入口 (ES Module)
 * 負責串接 DataLoader 與 PaperDollRenderer，並啟動測試畫布與移動迴圈
 */

import { DataLoader } from './loader.js';
import { PaperDollRenderer } from './renderer.js';
import { PaperDollUI } from './ui.js';

// 全域遊戲狀態
export const GameState = {
    data: {
        paperdoll: null,
        classes: null,
        items: null,
        monsters: null
    },
    player: {
        x: 320,
        y: 360,
        vx: 0,
        facing: 1,
        speed: 220,
        // 目前的紙娃娃外觀與裝備設定（對應 data/paperdoll.json 的 id）
        appearance: {
            gender: 'm',
            hair: 'hair_01',
            eyes: 'eyes_01',
            mouth: 'mouth_01',
            helmet: 'none',
            armor: 'none',
            belt: 'none',
            pants: 'none',
            gloves: 'none',
            shoes: 'none',
            cape: 'none',
            weapon: null
        }
    },
    keys: {}
};

let canvas = null;
let ctx = null;
let renderer = null;
let lastTime = 0;

/**
 * 取得並初始化主畫布
 */
function initCanvas() {
    canvas = document.getElementById('gameCanvas') || document.querySelector('canvas');
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'gameCanvas';
        canvas.width = 800;
        canvas.height = 480;
        canvas.style.display = 'block';
        canvas.style.margin = '0 auto';
        canvas.style.background = '#1e293b';
        canvas.style.borderRadius = '8px';
        canvas.style.imageRendering = 'pixelated';
        document.body.appendChild(canvas);
    }
    ctx = canvas.getContext('2d');
    GameState.player.x = canvas.width * 0.5;
    GameState.player.y = canvas.height - 80;
}

/**
 * 綁定基礎鍵盤移動（A/D 或 ←/→）
 */
function bindInput() {
    window.addEventListener('keydown', (e) => {
        GameState.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
        GameState.keys[e.code] = false;
    });
}

/**
 * 每幀更新邏輯
 * @param {number} dt - 幀間隔時間（秒）
 */
function update(dt) {
    const p = GameState.player;
    const left = GameState.keys['ArrowLeft'] || GameState.keys['KeyA'];
    const right = GameState.keys['ArrowRight'] || GameState.keys['KeyD'];

    if (left && !right) {
        p.vx = -p.speed;
        p.facing = -1;
    } else if (right && !left) {
        p.vx = p.speed;
        p.facing = 1;
    } else {
        p.vx = 0;
    }

    p.x += p.vx * dt;

    // 限制在畫布左右邊界內
    const margin = 64;
    if (p.x < margin) p.x = margin;
    if (p.x > canvas.width - margin) p.x = canvas.width - margin;
}

/**
 * 每幀繪製畫面
 * @param {number} timeSec - 累計時間（秒）
 */
function render(timeSec) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 繪製簡單的測試天空與地板
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const groundY = canvas.height - 80;
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(0, groundY, canvas.width, 14);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, groundY + 14, canvas.width, canvas.height - groundY - 14);

    // 腳底陰影
    const p = GameState.player;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(p.x, groundY + 2, 32, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 呼叫 13 層紙娃娃渲染引擎
    if (renderer) {
        renderer.draw(ctx, p.x, p.y, p.appearance, {
            facing: p.facing,
            scale: 1.0,
            time: timeSec,
            isMoving: Math.abs(p.vx) > 0,
            smooth: false
        });
    }

    // 畫面左上角提示文字
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`性別：${p.appearance.gender === 'f' ? '女 (body_f.png)' : '男 (body_m.png)'}｜按 A / D 或 ← / → 移動`, 16, 28);
}

/**
 * 遊戲主迴圈
 * @param {number} ts
 */
function loop(ts) {
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, (ts - lastTime) / 1000);
    lastTime = ts;

    update(dt);
    render(ts / 1000);
    requestAnimationFrame(loop);
}

/**
 * 啟動入口
 */
export async function bootGame() {
    initCanvas();
    bindInput();

    // 1. 載入 data/ 下的所有 JSON
    GameState.data = await DataLoader.loadAllData();

    // 2. 初始化紙娃娃渲染引擎並預載男女素體
    renderer = new PaperDollRenderer(GameState.data.paperdoll);
    await DataLoader.preloadPaperDollBases(renderer, GameState.data.paperdoll);

    // 3. 初始化試衣間 UI（動態讀取 paperdoll.json）
    PaperDollUI.init(GameState.data.paperdoll, GameState.player.appearance, (slot, value) => {
        console.log(`[UI] 切換 ${slot} -> ${value}`);
    });

    // 4. 啟動遊戲主迴圈
    requestAnimationFrame(loop);
    return { GameState, renderer };
}

// 頁面載入後自動啟動
window.addEventListener('DOMContentLoaded', () => {
    bootGame().catch(err => console.error('[Main] 啟動失敗：', err));
});