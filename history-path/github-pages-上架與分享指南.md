# 《楓葉物語 DX》放上 GitHub 給朋友玩指南

**結論：完全可以，而且免費、免伺服器！** 因為《楓葉物語 DX》是純前端的單一 HTML 檔案（`maple_adventure.html`），非常適合直接用 **GitHub Pages** 託管成網頁，傳一條網址就能讓朋友在電腦或手機瀏覽器直接開玩。

---

## 一、免裝 Git！純網頁 5 步驟上線

1. **建立 Repository（倉庫）**

   * 登入 GitHub 後點右上角 `+` → **New repository**。
   * 取一個英文名稱（例如 `maple-dx-game`），將可見度設為 **Public**（免費版 GitHub Pages 需設為公開），點 **Create repository**。

2. **把檔案改名為 `index.html`（重要！）**

   * 將下載下來的 `maple_adventure.html` **重新命名為 `index.html`**。
   * 這樣 GitHub Pages 才會把遊戲當作首頁直接打開，不需要額外在網址後面加檔名。

3. **上傳檔案**

   * 在剛建好的倉庫頁面點 **uploading an existing file**（或 **Add file → Upload files**）。
   * 把 `index.html` 拖拉進去，按下 **Commit changes**。

4. **開啟 GitHub Pages**

   * 點上方分頁的 **Settings** → 左側選單找 **Pages**。
   * 在 **Build and deployment** 底下：
     * **Source**：選 `Deploy from a branch`
     * **Branch**：選 `main`，資料夾選 `/ (root)`
   * 按 **Save**。

5. **取得網址分享給朋友**

   * 等約 **1～2 分鐘** 後重新整理 Settings → Pages 頁面，上方就會出現你的專屬網址：

     ```text
     https://你的GitHub帳號.github.io/你的倉庫名稱/
     ```
   * 直接把這條網址傳給朋友就能玩了！

> **日後如何更新遊戲？**\
> 以後如果有新版程式碼，一樣改名為 `index.html` 並透過 **Add file → Upload files** 上傳覆蓋、按 **Commit changes**，等約 1 分鐘就會自動更新（提醒朋友若畫面沒變，按 `Ctrl + F5` 或重新整理即可）。

---

## 二、分享前先知道的 5 個注意事項

* **各自獨立存檔，不會互相干擾**\
  遊戲進度存在每個朋友自己瀏覽器的 `localStorage` 裡，彼此完全獨立。如果他們想換電腦／手機接著玩，遊戲內建的 **`K` 存檔管理**（`MAPLEDX2:` 代碼或 `.json` 檔案）也能直接跨裝置備份，甚至彼此分享存檔！
* **換網址會讀不到舊存檔**\
  瀏覽器是依照「網域＋路徑」隔離存檔的，所以你在預覽視窗或本機打開的存檔，不會自動帶到 GitHub Pages 上。記得先按 **`K`** 匯出代碼，上線後再貼上匯入即可。
* **單機網頁版（無多人即時連線）**\
  GitHub Pages 只能託管靜態網頁，所以朋友之間沒辦法出現在同一張地圖一起組隊；但很適合互相比較 **暗黑王座 Boss 評級（`D`～`S+`）與通關時間**。
* **需連網載入樣式與字體**\
  這份 HTML 有引用 Tailwind CSS 與 Google 字體（`Noto Sans TC`）的 CDN，放到網路上給朋友玩時只要有上網就能正常顯示。
  * *小提醒：瀏覽器開發者工具 Console 出現 Tailwind CDN 的黃色警告屬於正常現象，不影響遊玩。*
* **公開專案與版權／命名禮儀**\
  目前所有畫面、怪物與音效都是用程式原創繪製生成，沒有盜用 Nexon 官方圖片或音樂素材；不過公開在 GitHub 上時，建議：
  * 倉庫名稱與頁面說明**避免直接使用官方商標字眼**（例如改叫「橫向卷軸動作小遊戲」或「致敬經典風格原創作品」）。
  * **僅作非商業分享與練習用途**，不要拿去收費營利。