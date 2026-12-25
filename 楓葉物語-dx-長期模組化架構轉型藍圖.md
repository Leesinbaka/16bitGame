# 《楓葉物語 DX》長期模組化架構轉型藍圖

> **目標**：真正做到「**裝備外觀真的會變、隨時加新職業、華麗發光特效、拉滑鼠大改地圖**」，而且**你已經生好的素材不會白費**。

---

## 一、未來專案資料夾結構（告別 1,800 行單檔）

把遊戲放上 **GitHub Pages** 後，不再需要把所有東西塞進 `index.html`，而是拆成乾淨的資料夾，**以後改數值／加裝備／改地圖幾乎不用碰主程式**：

```text
maple-dx/
├── index.html                 # 只有遊戲容器與 UI 骨架
├── style.css                  # 16-bit 鋼藍介面樣式
├── assets/
│   ├── bodies/                # 【空手素體】player_base_m.png / f.png
│   ├── equips/                # 【獨立裝備層】武器、頭飾、披風、盾牌小 PNG
│   │   ├── weapons/           # sword_01.png ~ sword_08.png, staff_01.png ...
│   │   ├── hats/              # hat_wizard.png, hat_knight.png ...
│   │   └── capes/             # cape_red.png, cape_royal.png ...
│   ├── monsters/              # 怪物與 NPC 精靈（維持現有命名）
│   ├── vfx/                   # 黑底發光特效圖（用 lighter 加色混色，免去背！）
│   └── maps/                  # Tiled Map Editor 匯出的地圖 .json 與磚塊圖集
├── data/                      # 【資料驅動層】改遊戲只要改這裡的 JSON！
│   ├── classes.json           # 職業定義（主屬、素體、手部錨點、技能組）
│   ├── items.json             # 武器／防具外觀、數值、特效顏色、錨點偏移
│   └── monsters.json          # 怪物數值、掉落、AI 類型
└── src/                       # 【ES Modules 引擎層】
    ├── main.js                # 遊戲主迴圈與啟動
    ├── loader.js              # 非同步載入 JSON 與 PNG
    ├── renderer.js            # 紙娃娃分層渲染（Layered Rigging）＋ VFX 混色
    ├── mapLoader.js           # 讀取 Tiled JSON 地圖與碰撞層
    └── ui.js                  # 介面、背包、換裝預覽
```

---

## 二、核心突破 1：「紙娃娃分層」讓裝備外觀真的會變！

只要把角色拆成 **3～4 個透明圖層**，依固定順序疊加繪製：

```text
繪製順序（由後到前）：
1. 披風 (Cape)
2. 角色空手素體 (Body + Head + Legs)
3. 頭飾／帽子 (Hat)
4. 武器 (Weapon)   <-- 依手部錨點 (handX, handY) 跟隨角色旋轉揮舞！
```

### `data/items.json` 範例（以後加一把新武器只要貼 5 行！）

```json
{
  "sword_05": {
    "name": "赤炎斬鐵",
    "slot": "weapon",
    "job": "swordsman",
    "sprite": "assets/equips/weapons/sword_05.png",
    "atk": 108,
    "crit": 0.12,
    "pivot": { "x": 6, "y": 28 },
    "trailColor": "#f97316",
    "hitVfx": "fire_slash"
  }
}
```

* **揮舞動畫**：武器不再是畫死在身體上的，而是以 `pivot`（握柄點）為圓心，在攻擊時自動做 **蓄力後拉 $-60^\circ$ → 揮砍 $+120^\circ$ → 殘影拖尾**。
* **省下 $90\%$ 美術工**：以後你買新劍、打寶掉新杖，只需要生 **1 把武器小圖**，**完全不用重畫整身角色！**

---

## 三、核心突破 2：新職業「資料驅動化」

在 `data/classes.json` 裡定義每個職業的屬性與手部錨點，以後想加第 4 個職業（例如**盜賊、海盜、聖騎士**），只要多加一個物件＋對應圖檔：

```json
{
  "thief": {
    "name": "盜賊",
    "advName": "暗影神偷",
    "primaryStat": "luk",
    "bodySprite": "assets/bodies/thief_body.png",
    "handAnchor": { "x": 14, "y": -20 },
    "skills": ["doubleStab", "shuriken", "shadowDash", "bladeStorm", "assassinate"]
  }
}
```

---

## 四、核心突破 3：華麗技能特效（黑底 `lighter` 加色混色）

不要再用 AI 去背透明特效了，去背一定有髒灰邊。業界 2D 遊戲最省力的做法是：

1. 直接用 **純黑底 (`#000000`)** 的發光特效 PNG 或 Sprite Sheet（劍氣、法陣、雷電、爆裂）。
2. 在 Canvas 繪製時切換成加色混色模式：

```javascript
ctx.save();
ctx.globalCompositeOperation = 'lighter'; // 純黑自動變透明，光效會疊加發光！
ctx.drawImage(vfxImg, x, y, w, h);
ctx.restore();
```

* **效果**：黑色背景 $100\%$ 自動消失，只留下閃閃發光的劍氣與魔法，**效能超快而且零髒邊**！

---

## 五、核心突破 4：大改地圖（導入免費工具 Tiled Map Editor）

* 下載免費的 **[Tiled Map Editor](https://www.mapeditor.org/)**。
* 在軟體裡直接用滑鼠拉出：
  * `Ground` 圖層（地板、草皮、城堡磚塊）
  * `Collision` 物件層（平台碰撞框、繩梯）
  * `Spawns` 物件層（標記「這裡重生 3 隻菇菇」、「這裡放傳送門」）
* 存成 **`map_01.json`** 放進 `assets/maps/`，程式自動讀取——**改地圖從「改程式碼座標」進化成「用滑鼠畫關卡」**。

---

## 六、如果你打算繼續長大，這時該考慮換引擎嗎？

| 專案規模 | 推薦技術 | 原因 |
| :--- | :--- | :--- |
| **純網頁分享、想自己掌控每一行** | **ES Modules + HTML5 Canvas（上述結構）** | 免裝軟體、GitHub Pages 一鍵上線、最容易由我們一步步迭代 |
| **打算做 20+ 張地圖、完整背包、商業級特效** | **Phaser 3**（網頁）或 **Godot 4**（跨平台） | 內建 Tiled 地圖讀取、粒子系統、骨骼動畫、物理引擎；**你的 `assets/` PNG 圖片全部可直接搬過去沿用！** |

---

## 七、立刻可以開始的「第一步」

不用一次打掉重練！最推薦的啟動順序是：

1. **先拆出獨立武器圖層（Paper Doll v1）**：在現有遊戲裡加上 `handAnchor` 與獨立武器 PNG 渲染，讓你換武器**立刻看得出外觀變化**。
2. **把 `data/`（職業・武器・怪物）拆成獨立 JSON**。
3. **接入 Tiled `.json` 地圖載入器**。