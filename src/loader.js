/**
 * 《楓葉物語 DX》資料與 JSON 載入器
 * 負責非同步讀取 data/ 目錄下的所有設定檔（paperdoll, classes, items, monsters）
 */

export const DataLoader = {
    /**
     * 讀取單一 JSON 檔案（失敗時安全回傳 null，不中斷遊戲啟動）
     * @param {string} url - JSON 檔案路徑
     * @returns {Promise<Object|null>}
     */
    async loadJSON(url) {
        try {
            const res = await fetch(url, { cache: 'no-store' });
            if (!res.ok) {
                console.warn(`[DataLoader] 無法載入 ${url} (HTTP ${res.status})`);
                return null;
            }
            return await res.json();
        } catch (err) {
            console.warn(`[DataLoader] 讀取 ${url} 發生錯誤：`, err);
            return null;
        }
    },

    /**
     * 一次平行載入所有核心資料檔
     * @returns {Promise<{paperdoll: Object|null, classes: Object|null, items: Object|null, monsters: Object|null}>}
     */
    async loadAllData() {
        const [paperdoll, classes, items, monsters] = await Promise.all([
            this.loadJSON('data/paperdoll.json'),
            this.loadJSON('data/classes.json'),
            this.loadJSON('data/items.json'),
            this.loadJSON('data/monsters.json')
        ]);

        return {
            paperdoll,
            classes,
            items,
            monsters
        };
    },

    /**
     * 預先載入紙娃娃系統的預設圖片（例如 body_m.png 與 body_f.png）
     * @param {import('./renderer.js').PaperDollRenderer} renderer
     * @param {Object} paperdollConfig
     * @returns {Promise<void>}
     */
    async preloadPaperDollBases(renderer, paperdollConfig) {
        if (!renderer || !paperdollConfig) return;
        const urls = [];
        if (Array.isArray(paperdollConfig.gender)) {
            paperdollConfig.gender.forEach(g => {
                if (g.body) urls.push(g.body);
            });
        }
        await Promise.all(urls.map(u => renderer.loadImage(u)));
    }
};