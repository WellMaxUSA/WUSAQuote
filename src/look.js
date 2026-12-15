export const look=`
:root{--bg:#f4f7f5;--topbar:#123c35;--card:white;--inner:#f8faf9;--border:#cedbd6;--gold:#086957;--text:#123c35;--muted:#48625b;--gold-hover:#095545}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 "Segoe UI",sans-serif;background:var(--bg);color:var(--text)}
.topbar,nav{background:#123c35;color:white;padding:18px 5%;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
nav strong,.brand{letter-spacing:-.7px;font-size:23px}
a{color:inherit}h1,h2,h3{color:#123c35;letter-spacing:-.035em}h1{font-size:30px}
.btn,.tab-btn.active,.cta{border:0;display:inline-block;background:#096854;color:white;border-radius:10px;padding:13px 19px;font-weight:700;text-decoration:none;cursor:pointer}
.btn:hover,.cta:hover{background:#105449;color:white}.topbar .btn-ghost,nav .cta{background:#d7f790;color:#153a31}
.card{background:white;border:1px solid #dfe8e4;border-radius:18px;padding:23px;box-shadow:0 6px 22px #123c3506}
.card p,.card h1,.card h2,.card h3,.card label,.inner p{color:#19473d!important}
input,select,textarea,.btn-ghost,.tab-btn{font:inherit;font-size:15px;min-height:44px;border-radius:9px}
label{font-weight:600;letter-spacing:0;text-transform:none;font-size:14px}
input,select{margin:5px 0 12px}.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border-bottom:1px solid var(--border);padding:16px 0}.row span{flex:1 1 240px;white-space:pre-wrap;overflow-wrap:anywhere}
#queue,#today{margin-bottom:20px}.grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr))}
.hero{max-width:1220px;margin:auto;padding:8vw 5%;display:grid;grid-template-columns:1fr 1fr;gap:6%;align-items:center}
.hero h1{font-size:clamp(44px,5vw,78px);line-height:1.04;margin:20px 0}.hero p{font-size:19px;color:#45625b}.hero small{display:block;margin:18px 0}
.sample{background:#c9e6d9;padding:7%;border-radius:34px}.sample strong{font-size:36px;letter-spacing:-2px}
footer{padding:24px 5%;text-align:center}footer a{margin:8px}
@media(max-width:800px){.hero{display:block}.sample{margin-top:32px}.card{padding:16px}.tabs{gap:4px}.tab-btn{padding:9px}.brand{font-size:18px}}
`;
export {home} from "./storefront.js";
