# footleagues

国別サッカーリーグ一覧。主要リーグとその他（下位）リーグを分けて表示します。

## UI

- **主要リーグ** … 緑バッジ「主要」＋強調カードで常時表示
- **下位リーグ** … 国ごとに `<details>` プルダウンで開閉（明確な tier がある場合は Tier 2 / 3 / 4… とグループ化）
- ツールバー
  - 検索（国名・リーグ名）
  - 「主要リーグのみ」チェック
  - ティア絞り込みセレクト（全 / Tier1 / 2 / 3 / 4以下）

## 構成

```
footleagues/
├── index.html
├── index.js
├── index.css
└── countries/
    ├── index.json
    ├── japan.json
    └── …
```

## 国別 JSON 形式

```json
{
  "country": "日本",
  "flag": "🇯🇵",
  "leagues": [
    { "name": "J1リーグ", "tier": 1, "teams": 20, "major": true },
    { "name": "J2リーグ", "tier": 2, "teams": 20, "major": false },
    { "name": "JFL", "tier": 4, "teams": 16, "major": false }
  ]
}
```

- `major: true` … 主要リーグ（省略時は `tier === 1` を主要扱い）
- `tier` … ピラミッド上の階層（1が最上位）
- 任意で `countries/{code}-teams.json` を置くとチーム名チップを表示

## 下位リーグの拡充例

| 国 | 主な下位例 |
|---|---|
| 日本 | J2 / J3 / JFL / 地域リーグ |
| イングランド | Championship〜National League South |
| ドイツ | 2./3. Liga / Regionalliga 各地域 |
| スペイン | Hypermotion / Primera〜Tercera Federación |
| イタリア | Serie B / C / D |

## 使い方

1. `countries/{code}.json` を追加
2. `countries/index.json` にエントリ追加
3. GitHub Pages 等の HTTP サーバーで開く（`file://` は CORS で失敗しやすい）
