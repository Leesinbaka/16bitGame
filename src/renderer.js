/**
 * 《楓葉物語 DX》13 層紙娃娃渲染引擎 (Paper Doll v2)
 * 對應資料檔：data/paperdoll.json
 * 對應素材目錄：assets/paperdoll/ (所有零件統一 128x128 透明 PNG，朝右 3/4 視角)
 */

export class PaperDollRenderer {
    /**
     * @param {Object} config - data/paperdoll.json 載入後的物件
     */
    constructor(config = null) {
        this.config = config;
        this.canvasSize = (config && config.canvasSize) || 128;
        this.layersOrder = (config && config.layersOrder) || [
            'cape',
            'hair_back',
            'body',
            'eyes',
            'mouth',
            'shoes',
            'pants',
            'armor',
            'belt',
            'gloves',
            'hair_front',
            'helmet',
            'weapon'
        ];
        // 圖片快取：path -> HTMLImageElement | 'error'
        this.imageCache = new Map();
    }

    /**
     * 動態更新紙娃娃設定檔
     * @param {Object} config
     */
    setConfig(config) {
        this.config = config;
        this.canvasSize = (config && config.canvasSize) || 128;
        if (config && Array.isArray(config.layersOrder)) {
            this.layersOrder = config.layersOrder;
        }
    }

    /**
     * 非同步預先載入圖片（若檔案不存在會靜默標記為 error，不會讓遊戲崩潰）
     * @param {string} src - 圖片路徑
     * @returns {Promise<HTMLImageElement|null>}
     */
    loadImage(src) {
        if (!src) return Promise.resolve(null);
        const cached = this.imageCache.get(src);
        if (cached === 'error') return Promise.resolve(null);
        if (cached && cached.complete) return Promise.resolve(cached);

        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                this.imageCache.set(src, img);
                resolve(img);
            };
            img.onerror = () => {
                this.imageCache.set(src, 'error');
                resolve(null);
            };
            img.src = src;
        });
    }

    /**
     * 取得已載入的圖片；若尚未載入則在背景觸發載入
     * @param {string} src
     * @returns {HTMLImageElement|null}
     */
    getImage(src) {
        if (!src) return null;
        const cached = this.imageCache.get(src);
        if (cached === 'error') return null;
        if (cached && cached.complete && cached.naturalWidth > 0) return cached;
        if (!cached) {
            this.imageCache.set(src, null);
            this.loadImage(src);
        }
        return null;
    }

    /**
     * 依據玩家目前的裝備與外觀狀態，解析出 13 個圖層各自的圖片路徑
     * @param {Object} appearance - 例如：
     * {
     *   gender: 'm',
     *   hair: 'hair_01',
     *   eyes: 'eyes_01',
     *   mouth: 'mouth_01',
     *   helmet: 'none',
     *   armor: 'armor_01',
     *   belt: 'none',
     *   pants: 'none',
     *   gloves: 'none',
     *   shoes: 'shoes_01',
     *   cape: 'none',
     *   weapon: null // 可直接傳入武器圖片路徑字串
     * }
     * @returns {Object<string, string|null>}
     */
    resolveLayerPaths(appearance = {}) {
        const cfg = this.config;
        const paths = {};
        if (!cfg) return paths;

        // 1. 性別素體 (body)
        const genderObj = (cfg.gender || []).find(g => g.id === appearance.gender) || (cfg.gender && cfg.gender[0]);
        paths.body = genderObj ? genderObj.body : null;

        // 2. 頭髮 (hair_back / hair_front)
        const hairObj = (cfg.hair || []).find(h => h.id === appearance.hair);
        if (hairObj) {
            paths.hair_back = hairObj.back || null;
            paths.hair_front = hairObj.front || null;
        }

        // 3. 五官 (eyes / mouth)
        const eyesObj = (cfg.eyes || []).find(e => e.id === appearance.eyes);
        paths.eyes = eyesObj ? eyesObj.sprite : null;

        const mouthObj = (cfg.mouth || []).find(m => m.id === appearance.mouth);
        paths.mouth = mouthObj ? mouthObj.sprite : null;

        // 4. 6 大防具與披風 (equipment)
        const equipCfg = cfg.equipment || {};
        ['cape', 'helmet', 'armor', 'belt', 'pants', 'gloves', 'shoes'].forEach(slot => {
            const list = equipCfg[slot];
            if (!Array.isArray(list)) {
                paths[slot] = null;
                return;
            }
            const item = list.find(it => it.id === appearance[slot]);
            paths[slot] = item ? item.sprite : null;
        });

        // 5. 獨立武器 (weapon)
        paths.weapon = typeof appearance.weapon === 'string' ? appearance.weapon : null;

        return paths;
    }

    /**
     * 在指定的 Canvas 2D Context 上繪製完整的紙娃娃角色
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} x - 角色腳底中心 X 座標
     * @param {number} y - 角色腳底 Y 座標
     * @param {Object} appearance - 外觀與裝備設定
     * @param {Object} [opts] - 繪製選項
     * @param {number} [opts.facing=1] - 1 為朝右，-1 為朝左
     * @param {number} [opts.scale=1] - 顯示縮放倍率（1 = 128x128 原尺寸）
     * @param {number} [opts.time=0] - 遊戲時間（秒），用來驅動呼吸／彈跳動態
     * @param {boolean} [opts.isMoving=false] - 是否移動中
     * @param {boolean} [opts.smooth=false] - 是否開啟平滑渲染（像素風建議 false）
     * @param {number} [opts.alpha=1] - 透明度（例如無敵閃爍）
     */
    draw(ctx, x, y, appearance = {}, opts = {}) {
        const {
            facing = 1,
            scale = 1,
            time = 0,
            isMoving = false,
            smooth = false,
            alpha = 1
        } = opts;

        const paths = this.resolveLayerPaths(appearance);
        const drawSize = Math.round(this.canvasSize * scale);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(Math.round(x), Math.round(y));

        // 水平翻轉（所有素材預設朝右）
        ctx.scale(facing >= 0 ? 1 : -1, 1);

        // 輕量動態：移動時小幅彈跳，待機時柔和呼吸
        if (isMoving) {
            const bob = Math.abs(Math.sin(time * 12)) * 4 * scale;
            ctx.translate(0, -Math.round(bob));
        } else {
            const breathe = 1 + Math.sin(time * 3) * 0.015;
            ctx.scale(1 / breathe, breathe);
        }

        ctx.imageSmoothingEnabled = Boolean(smooth);

        // 依 layersOrder 由後到前逐層疊加 128x128 透明 PNG
        const dx = Math.round(-drawSize * 0.5);
        const dy = Math.round(-drawSize);

        for (const layerName of this.layersOrder) {
            const src = paths[layerName];
            if (!src) continue;
            const img = this.getImage(src);
            if (img) {
                ctx.drawImage(img, dx, dy, drawSize, drawSize);
            }
        }

        ctx.restore();
    }
}