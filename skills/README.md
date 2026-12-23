# HABUKU｜省く

**迷う時間は省く。味わう時間は残す。**

画面や文章を渡して、誰が、何のために使うかを一言添える。HABUKUは、作り手が先に考えておけることと、受け手に委ねたいことを分けて、一案に絞る。

[スキル本体](habuku/)　／　[指示を読む](habuku/SKILL.md)　／　[使い方と好みの調整](habuku/references/guide.md)

## まいにち真言で試すと

![二つの試作案。左は「玄関での身・口・意」。右は朝日の丸窓を残して「玄関で靴をそろえる」を前に出した。](../notes/assets/shingon.png)

朝、家を出る人に「玄関での身・口・意」をどう伝えるか。右の案では、教材の中にあった「玄関で靴をそろえる」を一行目に出した。これなら、すぐにスマホを閉じても玄関で試せる。

[山の絵を残した理由を読む](../notes/2026-12-23-shingon.md)

## インストール

[habuku フォルダ](habuku/)の中身を確認してから、使う環境に合わせて選んでください。参照資料やスクリプトも使うので、フォルダごと入れます。

### Codex

次の一行を Codex に送ります。

```text
$skill-installer https://github.com/nomuman/imperfection-and-taste/tree/main/skills/habuku から habuku をインストールして。
```

手動で入れる場合は、ダウンロードした `skills/habuku` をフォルダごと `~/.agents/skills/habuku` に置きます。一つのプロジェクトだけで使うなら、そのプロジェクトの `.agents/skills/habuku` に置きます。[Codex の公式ガイド](https://developers.openai.com/codex/skills/)

### ChatGPT

スキルの作成と GitHub の読み取りが使える環境では、**プラグイン → スキル → 追加 → チャットで作成** から、次のように頼めます。

```text
https://github.com/nomuman/imperfection-and-taste/tree/main/skills/habuku の内容を確認して、参照ファイル、表示設定、アイコン、スクリプトを含め、HABUKUを自分用のスキルとして追加して。
```

利用できる機能はアカウントやワークスペースの設定で異なります。共有を受けている場合は[利用ガイド](habuku/references/guide.md)へ。[ChatGPT の公式ヘルプ](https://help.openai.com/ja-jp/articles/20001066-skills-in-chatgpt)

## 最初の一回

画面や文章を添えて送ります。Codex では `$habuku`、ChatGPT では `@habuku` で呼び出します。

> @habuku この画面をもっと大胆に省いて。朝、家を出る前に使います。写真を見る時間は残して。ビフォーアフターを見たい。

> @habuku この随筆を、読者が続きを想像できるところで止めたい。完成稿だけください。

## 好みは個人のもの

好みを保存しなくても使えます。次の会話に引き継ぎたい場合は「@habuku 好みの学習を始めて」。この機能には、本人の ChatGPT Library の読み書きと Python 3.7 以上の実行環境が必要です。対応していない環境では、今回の会話で伝えた好みを使えます。

個人用の記録は配布物に含みません。[同梱スクリプト](habuku/scripts/preferences.py)は、渡されたデータを変換して結果を出力します。スクリプト自体は通信せず、元のファイルも上書きしません。[記録する条件と停止方法](habuku/references/learning.md)
