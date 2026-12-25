# 路線 A：AI 單隻生圖 → 去背 → 縮圖 → 上架全流程指南

> **已經幫你把繁瑣步驟自動化了！**\
> 最新版 `maple_adventure.html` 的 **`G` 圖鑑**已經內建 **「🪄 PNG 去背・裁切・縮圖・下載工坊」**——你只要把 AI 生成的單隻原圖**直接拖進預覽框**，它就會自動用四角洪泛演算法去背（**不會誤刪菇菇的白斑點或眼白**）、裁掉多餘空白、縮到標準 `$48 \times 48$` / `$96 \times 96$` 像素格、立即套用進遊戲測試，還能一鍵下載標準檔名 PNG 與 `manifest.json`！

---

## 一、GitHub Pages 資料夾結構（只需照抄！）

```text
你的倉庫/
├── index.html             ← 把 maple_adventure.html 改名放這裡
├── README.md
└── assets/
    ├── manifest.json      ← 在遊戲按 G →「📦 匯出 manifest.json」下載後放這
    └── sprites/
        ├── ally_shroom_soldier.png
        ├── npc_shop.png
        ├── npc_heal.png
        ├── npc_job.png
        ├── mushMom.png
        ├── shroomKing.png
        ├── goblinKing.png
        └── ...（有做幾隻就放幾隻，沒放的會自動用內建預設頂著！）
```

* **零報錯保證**：遊戲啟動時只會讀取 `assets/manifest.json` 裡有列出的檔案，沒做的角色不會狂噴 404 紅字。
* **想加走路第 2 格動畫（選配）**：只要再匯入同角色的另一動作存成 `檔名_1.png`（例如 `ally_shroom_soldier_1.png`），遊戲會自動切換雙格踏步；**只放 1 張靜態 PNG 也完全沒問題**，引擎會自動加上果凍彈跳走路動態！

---

## 二、最關鍵的「去背不踩雷」底色秘訣

用 AI 生圖時，**千萬不要把菇菇放在白底、也不要把哥布林放在綠底**，不然去背容易吃掉邊緣！直接照這張表選底色：

| 陣營 | 推薦 AI 純色背景 | 原因 |
| :--- | :--- | :--- |
| **菇菇類 / NPC / 召喚兵 / 主角** | **`solid flat bright neon green background (#00FF00)`**（純螢光綠） | 菇菇常有奶白臉與白斑點，用純綠底絕不撞色，工坊還能自動去掉綠邊溢色！ |
| **哥布林 10 兵種** | **`solid flat bright magenta background (#FF00FF)`**（純洋紅） | 哥布林是鮮綠色皮膚，用純洋紅底對比最強、尖耳邊緣最銳利！ |
| **其他 / 木人樁 / 寶箱怪** | **`solid flat bright neon green background (#00FF00)`** | 與木頭／黃金色系完全不衝突。 |

---

## 三、萬用統一畫風 Prompt 模板（複製改中間 `{角色描述}` 即可！）

> **建議生圖設定**：比例選 **`1:1` 正方形**，一次**只生一隻**，所有角色都固定使用同一段風格前後綴，畫風就會高度統一！

```text
Single 16-bit SNES/GBA retro pixel art game sprite of {角色描述}, cute chibi fantasy RPG proportions, full body centered with generous empty margin around all sides, facing right in 3/4 side view, crisp dark brown pixel outline, warm cel-shaded 3-tone lighting, isolated on a completely flat solid {背景色} background, no floor, no grass, no shadow on ground, no text, no labels, no UI, no frame, no watermark.
```

* 若覺得生出來的細節太多太複雜，可以在開頭加上：`chunky 32x32 to 48x48 pixel grid look, simplified bold silhouette,`
* 如果想改走 **平滑可愛手繪繪本風**（不要像素方格），把 `16-bit SNES/GBA retro pixel art` 換成 `clean 2D cozy storybook RPG illustration`，並在 **`G` 圖鑑工坊**把縮圖選 **`保留原解析(高清)`** ＋勾選 **`平滑渲染`**！

---

## 四、29 個角色完整檔名、尺寸與專屬 `{角色描述}` 清單

### 1. 三大職業主角（建議背景：`#00FF00` · 目標尺寸：`48×48`）

| 檔名 | 角色 | `{角色描述}`（直接填入模板） |
| :--- | :--- | :--- |
| `player_swordsman.png` | 劍士 | `a brave young chibi swordsman knight hero wearing light silver armor, orange hair, red cape, white headband, holding a bronze sword and small round shield` |
| `player_swordsman_adv.png` | 聖騎士 | `a chibi paladin knight hero in shining gold-trimmed white armor, flowing golden cape, winged helmet crest, holding a radiant holy greatsword` |
| `player_mage.png` | 法師 | `a cute chibi apprentice mage wizard wearing a tall blue pointed witch hat and blue robe, holding a glowing sapphire crystal wooden staff` |
| `player_mage_adv.png` | 大魔導士 | `a chibi archmage wizard wearing an ornate purple starry pointed hat and royal violet cloak with gold trim, holding an arcane glowing star staff` |
| `player_bowman.png` | 弓箭手 | `a lively chibi forest archer ranger wearing a green feathered cap and leather tunic, aiming a wooden recurve bow with an emerald arrow` |
| `player_bowman_adv.png` | 神射手 | `a chibi master sniper archer wearing an emerald-and-gold hooded cloak with bright orange scarf, aiming a gleaming golden dragon-wing bow` |

### 2. 楓葉小鎮 NPC（男・女・男｜建議背景：`#00FF00` · 目標尺寸：`48×48`）

| 檔名 | 角色 | `{角色描述}` |
| :--- | :--- | :--- |
| `npc_shop.png` | 商店菇菇（男） | `a friendly male mushroom blacksmith merchant character with a spotted orange cap, brass goggles on cap, brown handlebar mustache, leather apron, coin pouch, holding a big iron hammer` |
| `npc_heal.png` | 補師菇菇（女） | `a gentle female mushroom healer character with a spotted pink sakura cap, tiny white daisy flower, cute eyelashes, pastel mint dress with red cross scarf, holding a glowing green heart herb lantern staff` |
| `npc_job.png` | 轉職菇菇（男） | `a wise elder male mushroom sage wizard wearing a tall crooked purple starry wizard hat, long white beard, golden monocle, holding a floating cyan crystal prism staff` |

### 3. 法師召喚菇菇軍團（建議背景：`#00FF00` · 目標尺寸：`48×48`）

| 檔名 | 角色 | `{角色描述}` |
| :--- | :--- | :--- |
| `ally_shroom_soldier.png` | 菇菇衝鋒士兵 | `a heroic cute mushroom soldier with a red white-spotted cap, tiny glowing golden star bobble on top of cap, olive green cloak with star button, brown boots, round wooden shield, holding a steel spear with red ribbon` |
| `ally_shroom_mage.png` | 皇家菇菇法師 | `a cute royal mushroom mage soldier with a purple gold-spotted mushroom cap, starry violet robe, holding a glowing cyan star wand` |

### 4. 第 1～4 圖：邪惡菇菇軍團（建議背景：`#00FF00` · 小兵 `48×48` / Boss `96×96`）

| 檔名 | 尺寸 | `{角色描述}` |
| :--- | :--- | :--- |
| `shroom.png` | `48×48` | `a mischievous evil mushroom monster with an angry red-orange spotted cap, fierce frowning eyebrows, glowing yellow eyes, tiny fangs, holding a spiked wooden club` |
| `shroomScout.png` | `48×48` | `a sneaky evil mushroom scout monster with an emerald-green toxic spotted cap, crimson neck scarf, fierce red eyes, dashing pose holding a sharp bone dagger` |
| `shroomWar.png` | `48×48` | `a sturdy evil mushroom warrior with a dark crimson metal-studded cap, angry amber eyes, holding a heavy iron tower shield and short sword` |
| `shroomSham.png` | `48×48` | `a wicked evil mushroom shaman with a bright purple lime-spotted cap, ragged dark purple cloak, holding a skull staff glowing with green poison magic` |
| `mushMom.png` | **`96×96`** | `a giant grumpy king mushroom boss monster with a huge glossy red white-spotted cap, cream plump body, thick angry V eyebrows, grumpy frown mouth, wearing a small shiny golden jeweled crown` |
| `shroomKing.png` | **`96×96`** | `a terrifying demon mushroom overlord boss with a dark crimson gold-spotted cap, two curved white devil horns, purple tattered cape, glowing yellow eyes, evil grin, holding a flaming skull scepter` |

### 5. 第 5～8 圖：哥布林 10 兵種（建議背景：`#FF00FF` 洋紅 · 標註尺寸）

| 檔名 | 尺寸 | `{角色描述}` |
| :--- | :--- | :--- |
| `goblinGrunt.png` | `48×48` | `a green goblin grunt enemy with big pointed ears, fierce yellow eyes, sharp fangs, tattered brown loincloth, swinging a spiked wooden club` |
| `goblinArcher.png` | `48×48` | `a green goblin archer enemy wearing a reddish-brown bandana with white feather, aiming a wooden recurve bow with an arrow` |
| `goblinSham.png` | `48×48` | `a green goblin shaman enemy wearing a dark purple tattered wizard hood, bone necklace, holding a skull staff glowing with purple magic` |
| `goblinThief.png` | `48×48` | `a stealthy green goblin thief assassin wearing a dark charcoal hood and face mask, red glowing eyes, dual wielding two sharp daggers` |
| `goblinShield.png` | `48×48` | `a green goblin shieldbearer soldier wearing an iron kettle helmet with nose guard, holding a sturdy round wooden-iron shield and sword` |
| `goblinBerserk.png` | **`64×64`** | `a muscular bulky green goblin berserker wearing a horned headband, screaming fanged grin, dual wielding a spiked mace and heavy studded club` |
| `goblinBomber.png` | `48×48` | `a crazy smiling green goblin bomber wearing brown aviator goggles on forehead, leather belt, holding a round black iron bomb with glowing sparking fuse` |
| `goblinSlinger.png` | `48×48` | `a sneaky green goblin slinger wearing a beige cloth headscarf and satchel, swinging a leather sling holding a grey stone` |
| `goblinAlch.png` | `48×48` | `a mischievous green goblin alchemist wearing brass goggles and a stained white lab coat, holding a glowing bubbling green poison potion flask` |
| `goblinKing.png` | **`96×96`** | `a powerful menacing green goblin king boss wearing a jagged silver iron crown studded with red rubies, royal crimson fur-trimmed cape, wide evil toothy grin, wielding a huge double-bladed steel battle axe` |

### 6. 其他單位（建議背景：`#00FF00` · 目標尺寸：`48×48`）

| 檔名 | 角色 | `{角色描述}` |
| :--- | :--- | :--- |
| `dummy.png` | 訓練木人樁 | `a cute wooden straw training target dummy on a post with a painted red-and-white bullseye target on its chest` |
| `mimic.png` | 寶箱怪 | `a wooden fantasy treasure chest with golden iron trim, glowing keyhole, mischievous slight crack` |

---

## 五、實際操作步驟（1 隻只要 30 秒！）

1. 用你習慣的 AI 生圖工具（Gemini / ChatGPT / Midjourney 等），照上面模板**一隻一隻生圖**並存下來。
2. 打開 **`maple_adventure.html`** → 按 **`G`** 開啟圖鑑 → 點你要換的那隻角色。
3. 把剛才生好的圖片**直接拖進左邊的預覽框**（或點 **「📂 匯入待機/單圖」**）。
4. 微調下方選項：
   * 邊緣如果還有底色，稍微拉高 **「容差」**（通常 `28`～`45` 最乾淨）。
   * 雙腿或斧頭縫隙內有殘留底色，勾選 **「清內部洞」**。
   * 選好 **「縮圖尺寸」**（小怪 `48×48`、Boss `96×96`）。
   * 原圖如果面向左邊，勾選 **「原圖朝左(自動翻轉)」**。
   * 按一下預覽框旁的 **「閃白」／「冰霜」** 確認剪影效果是否正常！
5. 滿意後點 **「⬇️ 下載 `{id}.png`」**；等你換好一批，點一次 **「📦 匯出 manifest.json」**。
6. 把所有 PNG 丟進 GitHub 倉庫的 **`assets/sprites/`**、把 `manifest.json` 丟進 **`assets/`**，推送後重新整理網頁——**全遊戲就會永久載入你親手打造的精美素材啦！**
ok