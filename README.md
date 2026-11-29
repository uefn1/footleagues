# footleagues

国別サッカーリーグ一覧。**`tier` は廃止**し、次の2種を使います。

| 種別 | フィールド | 意味 | 表示 |
|---|---|---|---|
| **G Tier** | `gTier: 1, 2, 3…` | 親グループ内の順位 | `G Tier 1` など |
| **N Tier** | `nTier: true`（または `gTier` なし） | グループ内に序列なし | `N Tier` |

## 表示例

```
🇯🇵 日本
  ▸ Jリーグ
      G Tier 1  主要  J1リーグ
      G Tier 2        J2リーグ
      G Tier 3        J3リーグ
  ▸ 地域リーグ
      N Tier          地域リーグ（関東）
      N Tier          地域リーグ（関西）
```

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
        { "name": "J1リーグ", "gTier": 1, "teams": 20, "major": true },
        { "name": "J2リーグ", "gTier": 2, "teams": 20, "major": false }
      ]
    },
    {
      "name": "地域リーグ",
      "group": true,
      "children": [
        { "name": "地域リーグ（関東）", "nTier": true, "teams": 12, "major": false }
      ]
    }
  ]
}
```

- `group: true` + `children` … 親プルダウン
- `gTier` … その親の中だけの順位（国全体の絶対順位ではない）
- `nTier: true` … 同格・並列（地域リーグなど）
- `major` … 主要リーグ（省略時は `gTier === 1` を主要扱い）

## フィルタ

- 検索 / 主要リーグのみ
- G Tier 1 / 2 / 3 / 4+ / N Tier

## 使い方

1. `countries/{code}.json` を編集
2. `countries/index.json` に国を登録
3. HTTP サーバー上で `index.html` を開く
