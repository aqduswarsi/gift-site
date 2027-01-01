export const styles = `
*{box-sizing:border-box}
:root{--ink:#331d29;--muted:#765f69;--wine:#962443;--line:#eadfe0;--serif:Georgia,serif}
body{margin:0;color:var(--ink);background:#fcf8f5;font:15px/1.5 system-ui,sans-serif}
h1,h2,h3,p,dl,dd{margin:0}
h1,h2{font:normal clamp(36px,4vw,52px)/1.1 var(--serif);letter-spacing:-.045em}
h2{font-size:28px}
svg{width:21px;height:21px;flex:none;vertical-align:middle}
button,input{font:inherit}
button,a,summary{cursor:pointer}
:focus-visible{outline:3px solid #db7891;outline-offset:4px}
button,a{color:var(--wine);text-decoration:none;font-weight:600}
button,.refresh,.brand,.bar,.tools,.heading,.meta,.badge{display:flex;align-items:center;gap:10px}
button,.refresh{border:1px solid var(--line);padding:10px 16px;background:white;border-radius:12px;font-size:14px;justify-content:center}
button:hover,.refresh:hover{background:#fff1f4}
.brand{font:bold 32px var(--serif);letter-spacing:-.055em}
.brand img{width:40px;height:40px}
.brand small{font:600 10px system-ui;letter-spacing:.13em;border-left:1px solid #d6c4ca;padding:5px 0 5px 13px;margin-left:4px;color:var(--muted)}
.sub,small,time{color:var(--muted)}
.sub{margin-top:8px}
.login{min-height:100svh;display:grid;place-items:center;padding:30px 16px;background:radial-gradient(ellipse at 14% 30%,#f6e3de,transparent 50%),radial-gradient(ellipse at 94% 96%,#f8e2e7,transparent 44%),#fffaf6}
.panel{display:grid;grid-template-columns:44% 1fr;max-width:922px;width:100%;border:1px solid #efdfdf;border-radius:28px;overflow:hidden;background:white;box-shadow:0 22px 80px #65182c14}
.art{background:linear-gradient(180deg,#29122809 42%,#300f20d9),url('/garden-walk.webp') center/cover;display:flex;align-items:end;padding:38px;color:white}
.art p{font:italic 32px/1.18 var(--serif);letter-spacing:-.025em}
.signin{padding:clamp(32px,5vw,66px)}
.signin h1{margin-top:42px;font-size:40px}
label{display:block;margin:23px 0 7px;font-size:14px;font-weight:600}
.field{position:relative}
.field svg{position:absolute;top:16px;left:16px;color:#927780}
input{border:1px solid #deced2;border-radius:12px;width:100%;padding:13px 16px 13px 48px;background:#fffcfb;color:var(--ink);font-size:16px}
.submit{margin-top:28px;background:var(--wine);border:0;color:white;width:100%;padding:15px;font-size:16px}
.submit:hover{background:#731931}
.error{color:#95213c;margin:16px 0 0}
header{background:#fff;border-bottom:1px solid var(--line)}
.wrap{width:min(1140px,91%);margin:auto}
.bar,.heading{justify-content:space-between;flex-wrap:wrap}
.bar{min-height:82px}
.heading{margin:44px 0 26px}
.tools svg,.meta svg{width:17px;height:17px}
.cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.cards div,.inbox{background:#fff;border:1px solid var(--line);border-radius:20px;box-shadow:0 4px 14px #4d192504}
.cards div{padding:22px;overflow-wrap:anywhere}
.cards dt{display:flex;align-items:center;gap:10px;font-weight:550;color:var(--muted);font-size:14px}
.cards i,.empty i{display:grid;place-items:center;width:40px;height:40px;border-radius:13px;background:#e6f6ee;color:#236548;flex:none}
.cards div:nth-child(2) i{background:#fff1dc;color:#a96420}
.cards div:nth-child(3) i{background:#f0ecff;color:#644ba1}
.cards div:last-child{background:linear-gradient(120deg,#571833,#962443);border-color:transparent;color:white}
.cards div:last-child dt{color:#fff0f4}
.cards div:last-child i{background:#ffffff25;color:white}
dd{margin-top:22px;font:600 clamp(26px,3vw,38px)/1.1 system-ui;letter-spacing:-.045em;font-variant-numeric:tabular-nums}
.inbox{margin:26px 0 64px;overflow:hidden}
.inbox .heading{margin:0;padding:24px 28px}
.empty,details{border-top:1px solid var(--line)}
.empty{text-align:center;padding:44px 20px 54px}
.empty i{width:54px;height:54px;background:#fff0f2;color:var(--wine);margin:0 auto 14px;border-radius:18px}
.empty h3{font-size:17px}
summary{display:flex;align-items:center;gap:16px;padding:20px 28px;list-style:none}
summary::-webkit-details-marker{display:none}
summary:hover,details[open]{background:#fff9f7}
summary>span{overflow-wrap:anywhere;flex:1}
summary time{font-size:13px}
summary svg{color:var(--wine)}
details[open] summary svg{transform:rotate(180deg)}
.details{padding:0 28px 24px;overflow-wrap:anywhere}
.details p{white-space:pre-wrap;margin-top:12px}
.details a{text-decoration:underline}
@media(max-width:900px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}.panel{grid-template-columns:35% 1fr}}
@media(max-width:680px){
.panel{display:block;max-width:440px}.art{min-height:106px;background-position:center 48%}.art p{display:none}
.signin{padding:26px 24px 32px}.signin h1{margin-top:26px;font-size:34px}
.brand{font-size:26px;gap:6px}.brand img{width:32px;height:32px}.brand small{padding-left:8px}
.bar{min-height:70px}.bar button{padding:9px 12px}.heading{margin:28px 0 20px}.heading h1{font-size:34px}
.cards{gap:10px}.cards div{padding:15px 12px;border-radius:16px}.cards dt{align-items:start;flex-direction:column;gap:8px;font-size:13px}
dd{margin-top:10px;font-size:23px}.inbox .heading,summary,.details{padding:18px}summary{flex-wrap:wrap;gap:6px}summary time{order:3;width:100%}.details{padding-top:0}
}
`;
