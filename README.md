# ぷよクエ リーダースキル検索（初期版）

## 1. Google Apps Script
1. 対象のスプレッドシートを開く
2. 「拡張機能」→「Apps Script」
3. `Code.gs` の内容を貼り付ける
4. シート名が `シート1` でない場合、`SHEET_NAME` を変更
5. 「デプロイ」→「新しいデプロイ」→「ウェブアプリ」
6. 実行ユーザー：自分、アクセス：全員
7. 発行されたURLをコピー

## 2. フロント側
`script.js` の次の行を変更します。

```js
const API_URL = 'https://script.google.com/macros/s/AKfycbyMCVGoo5wttF6x-NHEhp_jNJ_dhV-H2a1VRDJXTO_UTABelcwwu0HPfCAJU6537Gjizg/exec';
```

## 3. 動作確認
`index.html` をブラウザで開きます。
ローカルでfetchが制限される場合は、VS CodeのLive ServerやNetlifyで公開してください。

## 現在実装済み
- 基本検索5項目
- 何も指定していない場合は全件表示しない
- 複数条件のAND検索
- 詳細検索
- 攻撃・体力・回復倍率の上下限
- 条件リセット
- 検索条件のURL保存・復元
- ヒット件数
- 詳細URLボタン
