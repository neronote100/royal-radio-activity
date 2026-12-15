# ROYAL RADIO Activities Edition / 検証版
既存Web版の公開曲32曲を引き継いだ、Discord内の個別リスニング用アクティビティ。ボイスチャンネルへの音声送信はしない。音源保存・抽出・再配信なし。Discordの外部iframe制限により、Suno公式埋め込みが動かない可能性が高い。その場合はSDKの openExternalLink からSuno公式プレイヤーを開く。バックグラウンド動作は端末依存。自動連続再生なし。

## 公開
新しい公開リポジトリ royal-radio-activity にソースを置く。既存Botや既存Web版は変更しない。Settings > Pages > Source > GitHub Actions を設定し、Actionsから Publish ROYAL RADIO Activity を実行。公開URLを確認する。

## Discord Developer Portal
既存 ROYAL RADIO アプリ > Activities > URL Mappings。下記の順で登録（短いルートを最後に置く）。
- `/covers` -> `cdn1.suno.ai`（画像のみ、任意）
- `/` -> `neronote100.github.io/royal-radio-activity/`（公開URLが異なる場合は実際のホストとディレクトリ）
Settingsで Enable Activities をON、Supported PlatformsでAndroidを選択。未認証のまま開発者としてテスト。Discordアプリで開発者モードON、専用VCのアプリランチャーから起動。

## 確認
Discord 接続済み表示、選曲、Suno iframe、公式リンク、Discord通話との同時再生を順に確認。公式iframeが制限された場合、音声の抽出やプロキシによる保護回避は行わない。SDK外部リンクが開けることだけを確認する。

## ローカル開発
npm install / npm test / npm run build / python -m http.server 8766 --directory dist --bind 127.0.0.1
公開情報だけを含み、Botトークン、Suno認証情報、非公開曲は入っていない。お気に入りは端末内に保存（環境によって利用できない場合あり）。
