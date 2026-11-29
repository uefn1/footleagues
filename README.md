# footleagues

世界の国別サッカーリーグ一覧（約130カ国）。

- **G Tier** (`gTier`) … 親グループ内の順位
- **N Tier** (`nTier`) … グループ内に序列なし
- 親グループはプルダウン表示

## 収録地域

| 地域 | 例 |
|---|---|
| アジア | 日本・韓国・中国・タイ・ベトナム・インド・サウジ・イラン・カタール など |
| 欧州 | 英・西・伊・独・仏・オランダ・バルカン・北欧・東欧・コーカサス など |
| 南米 | ブラジル・アルゼンチン・ウルグアイ・全CONMEBOL |
| 北中米 | 米国・メキシコ・コスタリカ・ジャマイカ など |
| アフリカ | モロッコ・エジプト・ナイジェリア・ガーナ・南ア など |
| オセアニア | オーストラリア・NZ・フィジー |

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
    }
  ]
}
```

1. `countries/{code}.json` を追加
2. `countries/index.json` に登録
3. HTTP サーバーで `index.html` を開く
