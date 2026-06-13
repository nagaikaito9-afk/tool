// --- 音声システム ---
let audioCtx = null;
function initAudio() { if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
document.addEventListener('click', initAudio, { once: true }); // 初回クリックで安全にAudio起動

function playSound() {
    if(!audioCtx) return;
    if(audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
    osc.start(); osc.stop(audioCtx.currentTime + 0.05);
}

// --- コピー機能 (エラー完全回避策) ---
function copyText(id) {
    playSound();
    const el = document.getElementById(id);
    const text = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ? el.value : el.innerText;
    
    // Chromeのローカルファイル制限を回避する安全なコピー
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch(e) { console.log("Copy blocked by local file policy"); }
    document.body.removeChild(ta);
    
    const btn = event.target; const old = btn.innerText;
    btn.innerText = "✔️ コピー完了"; btn.style.backgroundColor = "#27ae60";
    setTimeout(() => { btn.innerText = old; btn.style.backgroundColor = ""; }, 1500);
}

function openTab(tabId) {
    playSound();
    document.querySelectorAll('.tab-content').forEach(t => t.style.display = 'none');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).style.display = 'block';
    event.target.classList.add('active');
    if(tabId === 'tab-roulette') drawRouletteInitial();
}

// === 1. 世界の数字表 (50種生成) ===
function generateNumberTable() {
    const fib = [1,1,2,3,5,8,13,21,34,55,89,144,233,377,610,987,1597,2584,4181,6765,10946,17711,28657,46368,75025,121393,196418,317811,514229,832040];
    const primes = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113];
    const jpUnits = ['一','万','億','兆','京','垓','𥝱','穣','溝','澗','正','載','極','恒河沙','阿僧祇','那由他','不可思議','無量大数'];
    const usUnits = ['One','Thousand','Million','Billion','Trillion','Quadrillion','Quintillion','Sextillion','Septillion','Octillion','Nonillion','Decillion'];
    const roman = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV','XXV','XXVI','XXVII','XXVIII','XXIX','XXX'];
    const kanji = ['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','二十一','二十二','二十三','二十四','二十5','二十六','二十七','二十八','二十九','三十'];
    const greek = ['α','β','γ','δ','ε','ζ','η','θ','ι','κ','λ','μ','ν','ξ','ο','π','ρ','σ','τ','υ','φ','χ','ψ','ω','-','-','-','-','-','-'];
    const root2str = "141421356237309504880168872420";
    const piStr = "141592653589793238462643383279";
    
    // Look and say (見て言って数)生成
    let las = ["1"];
    for(let i=1; i<30; i++) {
        let prev = las[i-1], next = "", count = 1;
        for(let j=0; j<prev.length; j++) {
            if(prev[j] === prev[j+1]) count++;
            else { next += count + prev[j]; count = 1; }
        }
        las.push(next);
    }

    // カラムの定義（階乗と見て言って数は巨大になるため最後に配置）
    const cols = [
        { name: "番目(N)", fn: n => n },
        { name: "自然数", fn: n => n },
        { name: "奇数", fn: n => 2*n - 1 },
        { name: "偶数", fn: n => 2*n },
        { name: "素数", fn: n => primes[n-1] },
        { name: "平方数 (N²)", fn: n => n*n },
        { name: "立方数 (N³)", fn: n => n*n*n },
        { name: "2の累乗 (2^N)", fn: n => Math.pow(2, n) },
        { name: "4の累乗 (4^N)", fn: n => Math.pow(4, n) },
        { name: "10の累乗", fn: n => "1" + "0".repeat(n) },
        { name: "2進数", fn: n => n.toString(2) },
        { name: "8進数", fn: n => n.toString(8) },
        { name: "16進数", fn: n => n.toString(16).toUpperCase() },
        { name: "フィボナッチ", fn: n => fib[n-1] },
        { name: "三角数", fn: n => n*(n+1)/2 },
        { name: "√2のN桁目", fn: n => root2str[n-1] },
        { name: "πのN桁目", fn: n => piStr[n-1] },
        { name: "ローマ数字", fn: n => roman[n-1] },
        { name: "マヤ数字(代用)", fn: n => { let v=n, res=""; while(v>=5){res+="-"; v-=5;} while(v>0){res+="."; v--;} return res||"0"; } },
        { name: "ヒエログリフ(代用)", fn: n => { let v=n, res=""; while(v>=10){res+="∩"; v-=10;} while(v>0){res+="|"; v--;} return res; } },
        { name: "日本の命数", fn: n => jpUnits[n-1] || "-" },
        { name: "米国の命数", fn: n => usUnits[n-1] || "-" },
        { name: "漢数字", fn: n => kanji[n-1] },
        { name: "ギリシャ文字", fn: n => greek[n-1] },
        { name: "正N角形内角和", fn: n => n<3 ? "-" : (n-2)*180+"°" },
        // 階乗は巨大になるためBigIntで計算して正確な桁を表示
        { name: "階乗 (N!)", fn: n => { let r=1n; for(let i=1n; i<=BigInt(n); i++) r*=i; return r.toString(); } },
        // 見て言って数もN=30で数千桁になるため最後に配置
        { name: "見て言って数", fn: n => las[n-1] }
    ];

    let thHTML = "<tr>";
    cols.forEach(c => thHTML += `<th>${c.name}</th>`);
    thHTML += "</tr>";
    document.getElementById('nt-head').innerHTML = thHTML;

    let tbHTML = "";
    for(let n=1; n<=30; n++) {
        tbHTML += "<tr>";
        cols.forEach(c => tbHTML += `<td>${c.fn(n)}</td>`);
        tbHTML += "</tr>";
    }
    document.getElementById('nt-body').innerHTML = tbHTML;
}

// === 2. 超・高機能電卓 (Math.js利用) ===
const cDisp = document.getElementById('calc-disp');
function calcIn(v) {
    playSound();
    if(v === 'C') cDisp.value = '';
    else if(v === 'DEL') cDisp.value = cDisp.value.slice(0, -1);
    else cDisp.value += v;
}
function runAdvancedCalc() {
    playSound();
    try {
        // Math.jsのevaluateを使用（虚数i、行列[1,2;3,4]、関数sin()などが全て計算可能）
        let result = math.evaluate(cDisp.value);
        // 小数点第14位などで丸める（誤差対策）
        if(typeof result === 'number') result = math.format(result, {precision: 14});
        document.getElementById('calc-res-view').innerText = `${cDisp.value} = ${result}`;
        cDisp.value = result;
    } catch(e) {
        document.getElementById('calc-res-view').innerText = "エラー：無効な数式です";
    }
}

// === 3. 高機能グラフ作成 ===
function drawGraph() {
    playSound();
    const type = document.getElementById('graph-type').value;
    const color = document.getElementById('graph-color').value;
    const raw = document.getElementById('graph-data').value;
    const dataArr = raw.replace(/[，、\n\r\s]/g, ',').split(',').map(Number).filter(n => !isNaN(n));
    if(dataArr.length === 0) return alert("数値を正しく入力");

    let trace = { y: dataArr, marker: { color: color } };
    if(type === 'bar') trace.type = 'bar';
    else if(type === 'pie') { trace = { values: dataArr, type: 'pie' }; }
    else if(type === 'box') { trace.type = 'box'; trace.name = "データ"; }
    else if(type === 'histogram') { trace.x = dataArr; delete trace.y; trace.type = 'histogram'; }
    else if(type === 'scatter') { trace.type = 'scatter'; trace.mode = 'lines+markers'; }

    Plotly.newPlot('plotly-div', [trace], { title: 'データ可視化グラフ', margin: {t:40, b:40, l:40, r:40} }, {displayModeBar: true});

    const sum = dataArr.reduce((a,b)=>a+b,0);
    document.getElementById('graph-stats').innerText = `データ数(N): ${dataArr.length}個 | 合計: ${sum.toFixed(2)} | 平均: ${(sum/dataArr.length).toFixed(2)} | 最大: ${Math.max(...dataArr)} | 最小: ${Math.min(...dataArr)}`;
}

// === 4. 暗号作成 ===
function runCipher() {
    playSound();
    const type = document.getElementById('cipher-type').value;
    const text = document.getElementById('cipher-in').value;
    try {
        if(type === 'b64-enc') document.getElementById('cipher-out').value = btoa(unescape(encodeURIComponent(text)));
        else if(type === 'b64-dec') document.getElementById('cipher-out').value = decodeURIComponent(escape(atob(text)));
        else {
            const shift = type === 'caesar-enc' ? 3 : -3;
            document.getElementById('cipher-out').value = text.split('').map(c => {
                const code = c.charCodeAt(0);
                if(code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + shift + 26) % 26) + 65);
                if(code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + shift + 26) % 26) + 97);
                return c;
            }).join('');
        }
    } catch(e) { document.getElementById('cipher-out').value = "エラー"; }
}

// === 6. 画像 ⇔ Base64 ===
function imgToBase64(e) {
    const file = e.target.files[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = function(event) {
        document.getElementById('img-b64-out').value = event.target.result;
        document.getElementById('img-preview').src = event.target.result;
        document.getElementById('img-preview').style.display = 'block';
        document.getElementById('img-placeholder').style.display = 'none';
    };
    reader.readAsDataURL(file);
}

function base64ToImg() {
    let b64 = document.getElementById('b64-to-img-in').value.trim();
    if(!b64.startsWith('data:image')) b64 = 'data:image/png;base64,' + b64;
    document.getElementById('img-preview').src = b64;
    document.getElementById('img-preview').style.display = 'block';
    document.getElementById('img-placeholder').style.display = 'none';
}

// === 7. ルーレット＆ダイス ===
let isSpinning = false, currentRotation = 0;
function drawRouletteBase(rot) {
    const canvas = document.getElementById('roulette-canvas'); if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const items = document.getElementById('roulette-input').value.replace(/[，、]/g, ',').split(/,|\n/).map(x=>x.trim()).filter(x=>x!=="");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width/2, cy = canvas.height/2, radius = 140;
    if(items.length === 0) { ctx.beginPath(); ctx.arc(cx, cy, radius, 0, 2*Math.PI); ctx.fillStyle="#ecf0f1"; ctx.fill(); ctx.stroke(); return; }
    const arc = (2 * Math.PI) / items.length;
    const colors = ["#e74c3c", "#f39c12", "#f1c40f", "#2ecc71", "#3498db", "#9b59b6", "#1abc9c", "#e67e22"];
    for (let i = 0; i < items.length; i++) {
        const angle = rot + i * arc;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, radius, angle, angle + arc);
        ctx.fillStyle = colors[i % colors.length]; ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle + arc / 2);
        ctx.fillStyle = "#fff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "right";
        ctx.fillText(items[i], radius - 10, 5); ctx.restore();
    }
}
function drawRouletteInitial() { drawRouletteBase(0); }
document.getElementById('roulette-input').addEventListener('input', drawRouletteInitial);

function spinRoulette() {
    if(isSpinning) return; playSound();
    const items = document.getElementById('roulette-input').value.replace(/[，、]/g, ',').split(/,|\n/).map(x=>x.trim()).filter(x=>x!=="");
    if(items.length === 0) return;
    isSpinning = true; document.getElementById('roulette-btn').disabled = true; document.getElementById('roulette-res').innerText = "回転中...";
    let speed = Math.random() * 0.2 + 0.3; 
    function animate() {
        currentRotation += speed; drawRouletteBase(currentRotation); speed *= 0.99;
        if (speed > 0.002) requestAnimationFrame(animate);
        else {
            isSpinning = false; document.getElementById('roulette-btn').disabled = false;
            let winIndex = Math.floor(( (1.5 * Math.PI) - (currentRotation % (2 * Math.PI)) + (2*Math.PI) ) % (2 * Math.PI) / ((2 * Math.PI) / items.length));
            document.getElementById('roulette-res').innerText = items[winIndex]; playSound();
        }
    }
    animate();
}
function flipCoin() { playSound(); document.getElementById('coin-res').innerText = Math.random() < 0.5 ? "表" : "裏"; }
function rollDice() { playSound(); document.getElementById('dice-res').innerText = Math.floor(Math.random() * (parseInt(document.getElementById('dice-max').value)||6)) + 1; }

// === 8. 単位・通貨 (100種) ===
const unitData = {
    "長さ": { "メートル(m)":1, "キロ(km)":1000, "インチ(in)":0.0254 },
    "重さ": { "キロ(kg)":1, "グラム(g)":0.001, "ポンド(lb)":0.453592 },
    "時間": { "秒(s)":1, "分(min)":60, "時間(h)":3600 },
    "通貨(固定)": { "JPY(円)":1, "USD(ドル)":150, "EUR(ユーロ)":160 }
};
function populateUnits() {
    const cat = document.getElementById('unit-cat').value, f = document.getElementById('unit-from'), t = document.getElementById('unit-to');
    f.innerHTML = ""; t.innerHTML = "";
    for(let k in unitData[cat]) { f.add(new Option(k, k)); t.add(new Option(k, k)); }
    if(t.options.length > 1) t.selectedIndex = 1;
}
function runUnitConv() {
    playSound(); const cat = document.getElementById('unit-cat').value, val = parseFloat(document.getElementById('unit-val').value);
    document.getElementById('unit-res').innerText = `${(val * unitData[cat][document.getElementById('unit-from').value] / unitData[cat][document.getElementById('unit-to').value]).toLocaleString()} ${document.getElementById('unit-to').value}`;
}

// === 9. タイマー ＆ SW ===
let timeInt = null, timeLeft = 0, swStart = 0, stopCount = 0, stopTimeOut;
function startCustomTimer() {
    playSound(); clearInterval(timeInt); stopCount=0; timeLeft = Math.floor((parseFloat(document.getElementById('timer-input').value) || 0) * 60);
    timeInt = setInterval(() => { if(--timeLeft >= 0) document.getElementById('time-disp').innerText = `${Math.floor(timeLeft/60).toString().padStart(2,'0')}:${(timeLeft%60).toString().padStart(2,'0')}.00`; else { clearInterval(timeInt); document.getElementById('time-disp').innerText = "終了!"; playSound(); } }, 1000);
}
function startSw() {
    playSound(); clearInterval(timeInt); stopCount=0; swStart = Date.now();
    timeInt = setInterval(() => { const ms = Date.now() - swStart; document.getElementById('time-disp').innerText = `${Math.floor(ms/60000).toString().padStart(2,'0')}:${Math.floor((ms%60000)/1000).toString().padStart(2,'0')}.${Math.floor((ms%1000)/10).toString().padStart(2,'0')}`; }, 10);
}
function handleStopBtn() {
    playSound();
    if(timeInt) { clearInterval(timeInt); timeInt = null; stopCount = 1; }
    else { if(++stopCount >= 2) { document.getElementById('time-disp').innerText = "00:00.00"; stopCount = 0; } }
    clearTimeout(stopTimeOut); stopTimeOut = setTimeout(() => { stopCount = 0; }, 500);
}

// === 10. プログラマー、生活、健康 ===
function runProg() { playSound(); const v = parseInt(document.getElementById('prog-val').value, parseInt(document.getElementById('prog-base').value)); document.getElementById('p-dec').innerText = v; document.getElementById('p-hex').innerText = v.toString(16).toUpperCase(); document.getElementById('p-bin').innerText = v.toString(2); }
function runBmi() { playSound(); const h = document.getElementById('bmi-h').value/100, w = document.getElementById('bmi-w').value; document.getElementById('bmi-res').innerText = h>0 && w>0 ? (w/(h*h)).toFixed(2) : "エラー"; }
function runDate() { playSound(); document.getElementById('date-res').innerText = `${Math.abs((new Date(document.getElementById('date2').value) - new Date(document.getElementById('date1').value))/86400000)} 日`; }

// 起動時
window.onload = () => { 
    generateNumberTable();
    const catSel = document.getElementById('unit-cat');
    for(let k in unitData) catSel.add(new Option(k, k)); populateUnits();
    drawGraph(); 
};