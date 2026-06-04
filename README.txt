English Sound Contrast Trainer

日本語にない英語の母音・子音を重点的に練習するGitHub Pages対応Webアプリです。
弱形トレーニングは含めていません。

主な機能
・母音トレーニング
・子音トレーニング
・A/B聞き分けクイズ
・問題表示時の自動音声再生
・フリックで次の問題へ移動
・次の問題でも自動再生
・正答率の保存
・復習リスト
・CSVで問題追加
・PWA対応
・スマホ対応
・GitHub Pages対応

GitHub Pagesで公開する方法
1. zipを展開します。
2. GitHubのrepositoryを作ります。
3. 展開したファイルをすべてrepository直下にアップロードします。
4. Settings → Pages を開きます。
5. Branch を main、folder を /root に設定します。
6. 数分後、表示されたURLでアプリを開けます。

問題を追加する方法
training_items.csv に行を追加してください。

重要な列
mode: vowel または consonant
focus: 学習ポイント
choiceA: Aの単語
choiceB: Bの単語
ex: 解説

音声について
初期状態ではブラウザまたはiPhoneの英語読み上げを使います。
