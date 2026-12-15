import { DiscordSDK } from '@discord/embedded-app-sdk';
const id = location.hostname.match(/^(\d+)\.discordsays\.com$/i)?.[1];
if (id) {
  const status = document.getElementById('activityStatus');
  const diagnostic = document.getElementById('diagnostic');
  async function connect() {
    let timer;
    try {
      const sdk = new DiscordSDK(id, {disableConsoleLogOverride:true});
      await Promise.race([sdk.ready(), new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('timeout')),15000)})]);
      window.royalDiscordSDK = sdk;
      status.textContent = 'Discord 接続済み';
      if (!diagnostic.textContent) diagnostic.textContent = '個別リスニングモード：他の参加者には音声を配信しません。';
    } catch (e) {
      status.textContent = 'Discord 接続未確認';
      diagnostic.textContent = 'SDKの接続に失敗しました。アクティビティを開き直してください。';
      console.warn('ROYAL RADIO SDK connection failed',e?.name);
    } finally { clearTimeout(timer); }
  }
  connect();
}
