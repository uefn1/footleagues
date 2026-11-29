# footleagues

世界の国・地域別サッカーリーグ一覧。**FIFA加盟協会をほぼ網羅（約211）**。

- **G Tier** (`gTier`) … 親グループ内の順位
- **N Tier** (`nTier`) … グループ内に序列なし
- 親グループはプルダウン表示

## 収録

| 連盟 | 例 |
|---|---|
| UEFA | 英・西・伊・独・仏ほか欧州全協会 |
| AFC | 日・韓・中・中東・東南アジア・グアム など |
| CAF | アフリカ54協会 |
| CONMEBOL | 南米10カ国 |
| CONCACAF | 北中米・カリブ全協会 |
| OFC | 豪・NZ・太平洋島嶼 |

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
