/**
 * 《楓葉物語 DX》紙娃娃試衣間 UI (ES Module)
 * 根據 data/paperdoll.json 動態產生性別、髮型、五官與 6 大裝備切換選單
 */

export const PaperDollUI = {
    panelEl: null,

    /**
     * 建立並掛載試衣間面板到畫面上
     * @param {Object} paperdollConfig - data/paperdoll.json
     * @param {Object} appearance - GameState.player.appearance
     * @param {Function} [onChange] - 外觀變更時的回呼
     */
    init(paperdollConfig, appearance, onChange = null) {
        if (!paperdollConfig) {
            console.warn('[PaperDollUI] 尚未載入 paperdoll.json，略過 UI 初始化');
            return;
        }

        // 若已存在舊面板先移除
        if (this.panelEl && this.panelEl.parentNode) {
            this.panelEl.parentNode.removeChild(this.panelEl);
        }

        const panel = document.createElement('div');
        panel.id = 'paperdoll-ui-panel';
        Object.assign(panel.style, {
            position: 'fixed',
            top: '16px',
            right: '16px',
            width: '230px',
            maxHeight: '85vh',
            overflowY: 'auto',
            padding: '12px',
            background: 'rgba(15, 23, 42, 0.92)',
            color: '#f8fafc',
            border: '2px solid #475569',
            borderRadius: '10px',
            fontFamily: 'sans-serif',
            fontSize: '12px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
            zIndex: '100'
        });

        // 標題列
        const title = document.createElement('div');
        title.textContent = '👕 紙娃娃試衣間';
        Object.assign(title.style, {
            fontWeight: 'bold',
            fontSize: '14px',
            color: '#fde047',
            marginBottom: '10px',
            borderBottom: '1px solid #334155',
            paddingBottom: '6px'
        });
        panel.appendChild(title);

        // 1. 性別切換按鈕
        if (Array.isArray(paperdollConfig.gender)) {
            const gLabel = this._createLabel('性別素體 (body)');
            panel.appendChild(gLabel);

            const btnRow = document.createElement('div');
            Object.assign(btnRow.style, { display: 'flex', gap: '6px', marginBottom: '10px' });

            const buttons = [];
            const updateBtnStyles = () => {
                buttons.forEach(({ btn, id }) => {
                    const active = appearance.gender === id;
                    btn.style.background = active ? '#f59e0b' : '#334155';
                    btn.style.color = active ? '#0f172a' : '#f8fafc';
                    btn.style.fontWeight = active ? 'bold' : 'normal';
                });
            };

            paperdollConfig.gender.forEach((g) => {
                const btn = document.createElement('button');
                btn.textContent = g.name || g.id;
                Object.assign(btn.style, {
                    flex: '1',
                    padding: '6px',
                    borderRadius: '6px',
                    border: '1px solid #64748b',
                    cursor: 'pointer'
                });
                btn.addEventListener('click', () => {
                    appearance.gender = g.id;
                    updateBtnStyles();
                    if (onChange) onChange('gender', g.id);
                });
                btnRow.appendChild(btn);
                buttons.push({ btn, id: g.id });
            });
            updateBtnStyles();
            panel.appendChild(btnRow);
        }

        // 2. 外觀五官（頭髮 / 眼睛 / 嘴巴）
        this._appendSelect(panel, '髮型 (hair)', 'hair', paperdollConfig.hair, appearance, onChange);
        this._appendSelect(panel, '眼睛 (eyes)', 'eyes', paperdollConfig.eyes, appearance, onChange);
        this._appendSelect(panel, '嘴巴 (mouth)', 'mouth', paperdollConfig.mouth, appearance, onChange);

        // 分隔線
        const hr = document.createElement('hr');
        Object.assign(hr.style, { border: 'none', borderTop: '1px solid #334155', margin: '10px 0' });
        panel.appendChild(hr);

        // 3. 6 大防具部位
        const equipCfg = paperdollConfig.equipment || {};
        const slotLabels = {
            helmet: '頭盔 (helmet)',
            armor: '盔甲 (armor)',
            belt: '腰甲 (belt)',
            pants: '腿甲 (pants)',
            gloves: '手套 (gloves)',
            shoes: '鞋子 (shoes)'
        };

        Object.keys(slotLabels).forEach((slot) => {
            if (Array.isArray(equipCfg[slot])) {
                this._appendSelect(panel, slotLabels[slot], slot, equipCfg[slot], appearance, onChange);
            }
        });

        document.body.appendChild(panel);
        this.panelEl = panel;
    },

    /**
     * 建立標籤元素
     * @param {string} text
     * @returns {HTMLLabelElement}
     */
    _createLabel(text) {
        const label = document.createElement('label');
        label.textContent = text;
        Object.assign(label.style, {
            display: 'block',
            color: '#cbd5e1',
            marginBottom: '4px',
            fontWeight: 'bold'
        });
        return label;
    },

    /**
     * 動態產生下拉選單並綁定 appearance 狀態
     */
    _appendSelect(container, labelText, key, list, appearance, onChange) {
        if (!Array.isArray(list) || list.length === 0) return;

        const wrap = document.createElement('div');
        wrap.style.marginBottom = '8px';

        wrap.appendChild(this._createLabel(labelText));

        const select = document.createElement('select');
        Object.assign(select.style, {
            width: '100%',
            padding: '5px 6px',
            borderRadius: '5px',
            border: '1px solid #64748b',
            background: '#1e293b',
            color: '#f8fafc',
            cursor: 'pointer'
        });

        list.forEach((item) => {
            const opt = document.createElement('option');
            opt.value = item.id;
            opt.textContent = item.name || item.id;
            if (appearance[key] === item.id) opt.selected = true;
            select.appendChild(opt);
        });

        select.addEventListener('change', () => {
            appearance[key] = select.value;
            if (onChange) onChange(key, select.value);
        });

        wrap.appendChild(select);
        container.appendChild(wrap);
    }
};