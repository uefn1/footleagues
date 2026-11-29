# footleagues

国別サッカーリーグ一覧。`countries/*.json` からすべてのリーグ情報を参照します。

## 構成

```
footleagues/
├── index.html          # メインUI
├── index.js            # countries/index.json と各国 JSON を読み込み表示
├── index.css           # スタイル
└── countries/
    ├── index.json      # 国一覧（code / ja / flag）
    ├── japan.json
    ├── england.json
    └── ...             # 国ごとのリーグ定義
```

## 国別 JSON 形式

```json
{
  "country": "日本",
  "flag": "🇯🇵",
  "leagues": [
    { "name": "J1リーグ", "tier": 1, "teams": 20 }
  ]
}
```

任意で `countries/{code}-teams.json` を置くと、リーグごとのチーム名チップを表示できます。

## 使い方

1. 国を追加する場合は `countries/{code}.json` を作成
2. `countries/index.json` に `{ "code": "...", "ja": "...", "flag": "..." }` を追加
3. GitHub Pages や任意の HTTP サーバーで `index.html` を開く（ローカル file:// では CORS で JSON が読めない場合があります）

## 収録国（例）

日本・イングランド・スペイン・イタリア・ドイツ・フランス・オランダ・ポルトガル・ベルギー・スコットランド・トルコ・スイス・オーストリア・デンマーク・スウェーデン・ノルウェー・ポーランド・ギリシャ・ウクライナ・ロシア・ブラジル・アルゼンチン・メキシコ・コロンビア・チリ・アメリカ・カナダ・韓国・中国・オーストラリア・サウジアラビア・エジプト・南アフリカ・インド
