# footleagues

国別サッカーリーグ一覧。**上下関係のあるリーグは親グループのプルダウン**でまとめます。

## 表示の考え方

```
🇯🇵 日本
  ▸ Jリーグ          ← 階層1（親・プルダウン）
      J1リーグ       ← 階層2（子）
      J2リーグ
      J3リーグ
  ▸ JFL
  ▸ 地域リーグ
```

- 親（`group: true`）→ クリックで開閉するプルダウン
- 子（`children`）→ Tier・主要バッジ付きの各リーグ
- グループなしの単体リーグもそのまま表示可能（後方互換）

## ツールバー

- 検索（国名・リーグ名）
- 「主要リーグのみ」
- ティア絞り込み（全 / Tier1 / 2 / 3 / 4以下）

## JSON 形式

```json
{
  "country": "日本",
  "flag": "🇯🇵",
  "leagues": [
    {
      "name": "Jリーグ",
      "group": true,
      "children": [
        { "name": "J1リーグ", "tier": 1, "teams": 20, "major": true },
        { "name": "J2リーグ", "tier": 2, "teams": 20, "major": false },
        { "name": "J3リーグ", "tier": 3, "teams": 20, "major": false }
      ]
    },
    {
      "name": "地域リーグ",
      "group": true,
      "children": [
        { "name": "地域リーグ（関東）", "tier": 5, "teams": 12, "major": false }
      ]
    }
  ]
}
```

| フィールド | 意味 |
|---|---|
| `group: true` | 親（階層1）。`children` 必須 |
| `children` | 子リーグ配列（階層2） |
| `tier` | ピラミッド上の順位（1が最上位） |
| `major` | 主要リーグ（省略時は `tier === 1`） |

単体のまま書く場合:

```json
{ "name": "A-League Men", "tier": 1, "teams": 13, "major": true }
```

## グループ化済みの例

| 国 | 親グループ例 |
|---|---|
| 日本 | Jリーグ / JFL / 地域リーグ |
| イングランド | Premier League / EFL / National League System |
| ドイツ | Bundesliga / 3. Liga / Regionalliga |
| スペイン | LaLiga / RFEF |
| イタリア | Lega Serie A·B / Lega Pro·D |
| フランス | Ligue 1·2 / National |
| ブラジル | Brasileirão |
| 韓国 | K League / K3·K4 |
| スコットランド | SPFL |

## 使い方

1. `countries/{code}.json` を追加・編集
2. `countries/index.json` に国を登録
3. GitHub Pages 等の HTTP サーバーで開く
