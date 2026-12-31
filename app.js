/* ===== Apps Script 設定 =====
   デプロイ後に発行される本番URL（末尾 /exec）を下の "" の中へ貼ってください。
   テスト用URL（末尾 /dev）は本番ではありません。使わないでください。
   空のままだと仮設定の表示になり、受付と管理画面（STAFF LOGIN）は使えません。
   管理者ID・パスワードはHTMLへ書かないでください（照合はApps Script側で行います）。 */
var APPS_SCRIPT_ENDPOINT = "https://script.google.com/macros/s/AKfycbw-u9omAn6RkKscA33t9cuE8VikpOSXUWVyFk592k77xPxhV8VJMTaMpMFEMSZ8749aMg/exec";

/* ===== デフォルト設定（仮設定。Apps Script接続後は管理画面の設定が優先されます） ===== */
var DEFAULT_CONFIG = {
  notice: "準備中です。正式な受付開始までお待ちください。",
  accepting: false,
  heroImage: "",
  site: {
    catchcopy: "格安じゃない。でも、割安。",
    heroSub: "時間料金＋距離料金のタイムズ方式。距離上限なし、乗り放題オプションあり。おまかせプランならタイプだけ選んで気軽に借りられます。",
    storeHours: "営業時間：スタッフ対応時間内（予約文への返信で確定）",
    storeNote: "受け渡し場所は予約画面で選んでください。貸出時・返却時にオドメーターのスクリーンショットを残してください。",
    guideText: "料金は「時間料金＋距離料金」です。距離料金は返却時に、貸出時からの走行距離（オドメーターの差）×1kmあたりの単価で精算します。走行距離に上限はありません。\n\n距離乗り放題オプションを付けると、返却時の距離精算はありません。長距離を走る予定なら、乗り放題の方がお得になる場合があります。\n\n予約は、予約文をコピーしてスタッフへ送り、スタッフの「予約確定」の返信をもって成立します。延長したい場合は、返却予定時刻の前までにスタッフへ相談してください。",
    faqText: "Q: 料金はどうやって決まりますか？\nA: 時間料金（24時間プラン／日付指定プラン）に、返却時の距離料金を加えた金額です。補償オプションやタイヤ指定などのオプション料金は、予約画面の料金の目安に表示されます。\n\nQ: 走行距離に上限はありますか？\nA: 上限はありません。距離料金は走った分だけ返却時に精算します。距離乗り放題オプションを付けると距離精算はありません。\n\nQ: おまかせプランとは何ですか？\nA: タイプだけ選んで、実際の車種はスタッフが用意するプランです。車名で選びたい場合は指定車種プランを選んでください。\n\nQ: キャンセルはできますか？\nA: 利用開始前までに連絡いただければ、キャンセル料金はかかりません。"
  },
  plans: {
    omakase: { enabled:true, label:"おまかせプラン",
      slogan:"車種がおまかせの代わりにワリヤス！",
      desc:"タイプだけ選んで、実際の車種はスタッフにおまかせ。その分お得です（仮設定）。" },
    specified: { enabled:true, label:"指定車種プラン",
      slogan:"車種が選べるのにワリヤス！",
      desc:"乗りたい車を車名で指定できます（仮設定）。" }
  },
  categories: [
    { id:"cat-standard", cls:"おまかせタイプ", name:"普通車タイプ",
      spec:"同タイプの車両からスタッフが用意します（仮設定）。",
      price24:60000, distanceFee:250, unlimitedFee:12000, status:"available", image:"", images:[] },
    { id:"cat-suv", cls:"おまかせタイプ", name:"SUVタイプ",
      spec:"同タイプの車両からスタッフが用意します（仮設定）。",
      price24:90000, distanceFee:350, unlimitedFee:18000, status:"available", image:"", images:[] },
    { id:"cat-wagon", cls:"おまかせタイプ", name:"ワゴンタイプ",
      spec:"同タイプの車両からスタッフが用意します（仮設定）。",
      price24:80000, distanceFee:300, unlimitedFee:15000, status:"available", image:"", images:[] },
    { id:"cat-sports", cls:"おまかせタイプ", name:"スポーツタイプ",
      spec:"同タイプの車両からスタッフが用意します（仮設定）。",
      price24:140000, distanceFee:450, unlimitedFee:25000, status:"available", image:"", images:[] }
  ],
  cars: [
    { id:"easy", cls:"お手軽クラス", name:"お手軽クラス（車種未定）", spec:"仮設定の車両です。車種は準備中です。",
      price24:80000, distanceFee:300, unlimitedFee:15000, status:"available", image:"", images:[] },
    { id:"standard", cls:"スタンダードクラス", name:"スタンダードクラス（車種未定）", spec:"仮設定の車両です。車種は準備中です。",
      price24:120000, distanceFee:400, unlimitedFee:20000, status:"available", image:"", images:[] },
    { id:"sports", cls:"スポーツクラス", name:"スポーツクラス（車種未定）", spec:"仮設定の車両です。車種は準備中です。",
      price24:180000, distanceFee:500, unlimitedFee:30000, status:"maintenance", image:"", images:[] }
  ],
  coverages: [
    { id:"basic", label:"基本補償（料金込み）", feePerDay:0, note:"追加料金なし", desc:"補償の詳しい内容はスタッフが案内します（仮設定）。" }
  ],
  pricingPlans: {
    h24: { enabled:true, label:"24時間プラン",
      desc:"貸出時刻からちょうど24時間後が返却です。" },
    date: { enabled:true, label:"日付指定プラン",
      desc:"日数を選んで借りられます。返却は貸出と同じ時刻です。",
      minDays:2, maxDays:14 }
  },
  options: [
    { id:"opt-tire-spec", label:"タイヤ指定", fee:5000, feeType:"flat", enabled:true,
      note:"希望のタイヤ種別は予約文に追記するか、スタッフへ相談してください（仮設定）。" },
    { id:"opt-tire-new", label:"新品タイヤ", fee:20000, feeType:"flat", enabled:true,
      note:"新品タイヤに交換して貸し出します（仮設定）。" },
    { id:"opt-tire-snow", label:"スノータイヤ", fee:10000, feeType:"flat", enabled:true,
      note:"スノータイヤを装着して貸し出します（仮設定）。" },
    { id:"opt-fuel", label:"満タン・満充電返し不要", fee:8000, feeType:"flat", enabled:true,
      note:"返却時の給油・充電は不要です（仮設定）。" }
  ],
  places: ["マクド", "希望地点（要相談）"],
  customFields: [],
  titles: { plan:"プランを選ぶ", types:"タイプを選ぶ", cars:"車種を選ぶ",
            user:"ユーザー名・ID", duration:"料金プランと日時",
            coverage:"補償オプション", options:"オプション", place:"受け渡し場所",
            custom:"追加項目" },
  agreement: {
    title: "ワリヤスレンタカー 利用同意書",
    body: "第1条（サービスの性質）\n本同意書は、ゲーム（CPM2）内の架空レンタカー「ワリヤスレンタカー」のレンタルに関する取り決めです。料金はすべてゲーム内マネーで支払うものとし、現実のお金・個人情報は一切扱いません。予約は、予約文へのスタッフの「予約確定」の返信をもって成立します。\n\n第2条（料金と距離精算）\nレンタカー料金は「時間料金＋距離料金」です。距離料金は、返却時に貸出時からの走行距離（オドメーターの差）に1kmあたりの単価を掛けて精算します。走行距離に上限はありません。距離乗り放題オプションを付けた場合は、距離料金はかかりません。貸出時と返却時に、スタッフと一緒にオドメーターのスクリーンショットを残してください。おまかせプランでは、選んだタイプの中で実際に貸し出す車種はスタッフが決めます。\n\n第3条（返却遅延・延長）\n延長を希望する場合は、返却予定時刻の前までにスタッフへ相談してください。無断の返却遅延があった場合は、遅延した時間に応じた追加の時間料金（仮設定）が発生する場合があります。連絡が取れない状態が続く場合、次回以降の貸し出しをお断りすることがあります。\n\n第4条（事故・破損）\n利用中に事故・接触・破損が発生した場合は、その場でスタッフへ連絡してください。修理費の自己負担は、選択した補償オプションの内容によります。連絡のないまま返却された破損は、返却時の確認で発見された時点で自己負担の対象となります。\n\n第5条（禁止行為）\n借りた車両の無断転貸・売却、スタッフに無断での改造やバイナル・カラーの変更、故意の破損、他のプレイヤーへの迷惑行為への使用は禁止します。禁止行為が確認された場合、利用は即時終了となり、修理・原状回復の費用は自己負担となります。\n\n第6条（キャンセル）\n利用開始前までに連絡いただければ、キャンセル料金はかかりません。無断キャンセルが続く場合、次回以降の予約をお断りすることがあります。\n\n第7条（その他）\n車種・料金・各オプションの内容は仮設定であり、スタッフの確認により変更される場合があります。本同意書は、ゲームを楽しむための目安として、双方が気持ちよく遊べるよう運用します。",
    version: "v1",
    updatedAt: ""
  }
};

var CAR_STATUS_LABEL = { available:"空車あり", rented:"貸出中", maintenance:"整備中", hidden:"非表示" };
/* 返却予定日時 "YYYY-MM-DDTHH:MM"（管理画面で設定・空欄は未設定） */
function cleanReturnAt(v){
  var s = String(v == null ? "" : v).trim();
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!m) return "";
  var mo=+m[2], d=+m[3], h=+m[4], mi=+m[5];
  if (mo<1||mo>12||d<1||d>31||h>23||mi>59) return "";
  return s;
}
function returnAtText(car){
  if (!car || car.status !== "rented" || !car.returnAt) return "";
  var m = String(car.returnAt).match(/^\d{4}-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!m) return "";
  return (+m[1]) + "月" + (+m[2]) + "日 " + (+m[3]) + ":" + m[4] + "返却予定";
}
function statusText(car){
  var base = CAR_STATUS_LABEL[car.status] || car.status;
  var r = returnAtText(car);
  return r ? base + "（" + r + "）" : base;
}
function returnAtLine(car){
  var r = returnAtText(car);
  return r ? '<div class="return-at">' + escapeHtml(r) + '</div>' : "";
}
var USER_STORAGE_KEY = "wariyasuRentacarUser";

function cloneConfig(c){ return JSON.parse(JSON.stringify(c)); }
var CONFIG = cloneConfig(DEFAULT_CONFIG);
var state = { mode:"rental", planId:"omakase", carId:"", categoryId:"",
              pricingPlanId:"h24", rentalDays:2, coverageId:"", place:"",
              returnPlace:"", customValues:{}, optionIds:{}, configLoaded:false,
              wizardStep:1, maxStep:1, showcasePlan:"specified",
              unlimited:false, pickupDate:"", pickupTime:"", conditionsReady:false };
var PAGE = (document.body && document.body.dataset && document.body.dataset.page) ||
  (/reserve\.html$/.test(location.pathname) ? "reserve" : "top");
var CONDITIONS_KEY = "wariyasuReserveConditions";
var gallery = { images:[], index:0, name:"" };
var agreementOpened = false;

function $(id){ return document.getElementById(id); }
function on(id, ev, fn){ var el = $(id); if (el) el.addEventListener(ev, fn); return el; }
function setText(id, text){ var el = $(id); if (el) el.textContent = text; }

/* --- 端末検知（スマホ／タブレット／PCでUIを切り替える） ---
   別HTML（mobile.html等）は作らず、bodyのクラスで見た目を変える。
   画面幅＋タッチ操作（pointer:coarse）＋UAのヒントを組み合わせる。 */
function detectDevice(){
  var w = window.innerWidth || document.documentElement.clientWidth || 0;
  var coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  var touch = (navigator.maxTouchPoints || 0) > 0;
  var ua = navigator.userAgent || "";
  var uaMobile = /Android.*Mobile|iPhone|iPod|Windows Phone/i.test(ua);
  var uaTablet = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ||
    (/Macintosh/i.test(ua) && touch);
  var kind;
  if (w <= 767 || (uaMobile && w <= 900)) kind = "mobile";
  else if (w <= 1024 || uaTablet || (coarse && w <= 1180)) kind = "tablet";
  else kind = "pc";
  var b = document.body;
  if (b) {
    b.classList.toggle("is-mobile", kind === "mobile");
    b.classList.toggle("is-tablet", kind === "tablet");
    b.classList.toggle("is-pc", kind === "pc");
    b.classList.toggle("is-touch", coarse || touch);
    b.dataset.device = kind;
  }
  return kind;
}
var deviceTimer = null;
function watchDevice(){
  detectDevice();
  function later(){
    clearTimeout(deviceTimer);
    deviceTimer = setTimeout(detectDevice, 120);
  }
  window.addEventListener("resize", later);
  window.addEventListener("orientationchange", later);
}

/* --- 予約条件の引き継ぎ（トップ⇔予約ページ） ---
   URLクエリを優先し、sessionStorageを予備にする。 */
function currentConditions(step){
  var dateEl = $("startDate") || $("searchDate");
  var timeEl = $("startTime") || $("searchTime");
  return {
    plan: selectedPlanId(),
    pricing: selectedPricingPlanId(),
    days: clampedRentalDays(),
    car: selectedPlanId() === "omakase" ? state.categoryId : state.carId,
    place: state.place || "",
    returnPlace: state.returnPlace || state.place || "",
    date: (dateEl && dateEl.value) || state.pickupDate || "",
    time: (timeEl && timeEl.value) || state.pickupTime || "",
    step: step || state.wizardStep || 1
  };
}
function saveConditions(step){
  try { sessionStorage.setItem(CONDITIONS_KEY, JSON.stringify(currentConditions(step))); }
  catch (e) {}
}
function readSavedConditions(){
  try {
    var raw = sessionStorage.getItem(CONDITIONS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function readQueryConditions(){
  var q = new URLSearchParams(location.search);
  if (![...q.keys()].length) return null;
  return {
    plan: q.get("plan") || "", pricing: q.get("pricing") || "",
    days: Number(q.get("days")) || 0, car: q.get("car") || "",
    place: q.get("place") || "", returnPlace: q.get("returnPlace") || "",
    date: q.get("date") || "", time: q.get("time") || "",
    step: Number(q.get("step")) || 0
  };
}
function applyConditions(cond){
  if (!cond) return;
  if (cond.plan && enabledPlanIds().indexOf(cond.plan) !== -1) state.planId = cond.plan;
  if (cond.pricing && enabledPricingPlanIds().indexOf(cond.pricing) !== -1) {
    state.pricingPlanId = cond.pricing;
  }
  if (cond.days) state.rentalDays = cond.days;
  if (cond.car) {
    if (findById(CONFIG.categories || [], cond.car)) {
      state.categoryId = cond.car;
      if (!cond.plan && enabledPlanIds().indexOf("omakase") !== -1) state.planId = "omakase";
    } else if (findById(CONFIG.cars, cond.car)) {
      state.carId = cond.car;
      if (!cond.plan && enabledPlanIds().indexOf("specified") !== -1) state.planId = "specified";
    }
  }
  if (cond.place && CONFIG.places.indexOf(cond.place) !== -1) state.place = cond.place;
  if (cond.returnPlace && CONFIG.places.indexOf(cond.returnPlace) !== -1) {
    state.returnPlace = cond.returnPlace;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(cond.date || "") &&
      /^\d{2}:\d{2}$/.test(cond.time || "")) {
    var d = parseDateTimeValue(cond.date, cond.time);
    if (d) setPickupDateTime(d);
  }
  if (cond.step) {
    state.wizardStep = Math.min(5, Math.max(1, cond.step));
    state.maxStep = Math.max(state.maxStep, state.wizardStep);
  }
  state.showcasePlan = state.planId;
}
function goReserve(step){
  saveConditions(step || 1);
  var c = currentConditions(step || 1);
  var q = new URLSearchParams();
  Object.keys(c).forEach(function(k){
    if (c[k] !== "" && c[k] != null) q.set(k, c[k]);
  });
  location.href = "reserve.html?" + q.toString();
}
function yen(n){ return Math.round(Number(n) || 0).toLocaleString("ja-JP") + "円"; }
function pad(n){ return String(n).padStart(2, "0"); }
function escapeHtml(s){
  return String(s == null ? "" : s)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function findById(list, id){
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}
function fmtDT(d){
  var w = ["日","月","火","水","木","金","土"][d.getDay()];
  return d.getFullYear() + "年" + (d.getMonth()+1) + "月" + d.getDate() + "日（" + w + "）"
    + pad(d.getHours()) + ":" + pad(d.getMinutes());
}
function toISODate(d){
  return d.getFullYear() + "-" + pad(d.getMonth()+1) + "-" + pad(d.getDate());
}
function toTimeValue(d){
  return pad(d.getHours()) + ":" + pad(d.getMinutes());
}
function nowMinute(){
  var d = new Date();
  d.setSeconds(0, 0);
  return d;
}
function setPickupDateTime(d){
  var dateValue = toISODate(d), timeValue = toTimeValue(d);
  state.pickupDate = dateValue;
  state.pickupTime = timeValue;
  [["startDate", dateValue], ["startTime", timeValue],
   ["searchDate", dateValue], ["searchTime", timeValue]].forEach(function(pair){
    var el = $(pair[0]); if (el) el.value = pair[1];
  });
}
function setPickupFromNow(minutes){
  var d = nowMinute();
  d.setMinutes(d.getMinutes() + (Number(minutes) || 0));
  setPickupDateTime(d);
  clearFieldErrors();
  updateSummary();
}
function pickupIsPast(start){
  return !!start && start.getTime() < Date.now() - 60000;
}
function refreshPickupIfStale(){
  var start = parseDateTime("startDate", "startTime") ||
    parseDateTime("searchDate", "searchTime");
  if (!start || pickupIsPast(start)) setPickupFromNow(0);
}

/* --- 端末記憶（ユーザー名・ユーザーIDのみ） --- */
function loadSavedUser(){
  try {
    var raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return;
    var saved = JSON.parse(raw);
    if (saved.username && $("username")) $("username").value = saved.username;
    if (saved.userid && $("userid")) $("userid").value = saved.userid;
    if ($("rememberUser")) $("rememberUser").checked = true;
  } catch (e) {}
}
function saveUserIfNeeded(){
  try {
    if (!$("rememberUser") || !$("rememberUser").checked) {
      localStorage.removeItem(USER_STORAGE_KEY); return;
    }
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify({
      username: $("username").value.trim(),
      userid: $("userid").value.trim()
    }));
  } catch (e) {}
}

/* --- 設定の受け取り（表示側でも防御する） --- */
function cleanStr(v, max){ return String(v == null ? "" : v).trim().slice(0, max); }
function cleanNum(v, min, max){
  var n = Number(v);
  if (!isFinite(n)) return null;
  return Math.min(max, Math.max(min, n));
}
function cleanImage(v){
  var s = cleanStr(v, 500);
  if (!s) return "";
  var dm = s.match(/^https:\/\/drive\.google\.com\/thumbnail\?id=([A-Za-z0-9_-]+)/i);
  if (dm) return "https://lh3.googleusercontent.com/d/" + dm[1] + "=w1200";
  var dm2 = s.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i);
  if (dm2) return "https://lh3.googleusercontent.com/d/" + dm2[1] + "=w1200";
  if (/^https:\/\/[^\s"'<>]+$/i.test(s)) return s;
  if (/^[A-Za-z0-9_.\/-]+$/.test(s) && s.indexOf("..") === -1 && s.charAt(0) !== "/") return s;
  return "";
}
function sanitizeClientConfig(raw){
  if (!raw || typeof raw !== "object") return null;
  if (!Array.isArray(raw.cars) || !Array.isArray(raw.coverages)) return null;
  var seen = {};
  function idOf(v, prefix, i){
    var id = cleanStr(v, 40);
    if (!/^[A-Za-z0-9_-]+$/.test(id)) id = prefix + "-" + i;
    if (seen[prefix + ":" + id]) id = id + "-" + i;
    seen[prefix + ":" + id] = true;
    return id;
  }
  function sanitizeVehicles(list, prefix){
  var out = [];
  (Array.isArray(list) ? list : []).slice(0, 30).forEach(function(c, i){
    if (!c || typeof c !== "object") return;
    var name = cleanStr(c.name, 60); if (!name) return;
    var price24 = cleanNum(c.price24, 0, 10000000); if (price24 === null) return;
    var distanceFee = cleanNum(c.distanceFee, 0, 100000);
    var unlimitedFee = cleanNum(c.unlimitedFee, 0, 10000000);
    var status = CAR_STATUS_LABEL.hasOwnProperty(c.status) ? c.status : "available";
    var imgs = [];
    (Array.isArray(c.images) ? c.images : []).slice(0, 8).forEach(function(v){
      var s = cleanImage(v); if (s && imgs.indexOf(s) === -1) imgs.push(s);
    });
    if (!imgs.length && cleanImage(c.image)) imgs.push(cleanImage(c.image));
    out.push({ id:idOf(c.id,prefix,i), cls:cleanStr(c.cls,40), name:name,
      spec:cleanStr(c.spec,120), price24:Math.round(price24),
      distanceFee: distanceFee === null ? 0 : Math.round(distanceFee),
      unlimitedFee: unlimitedFee === null ? 0 : Math.round(unlimitedFee),
      status:status, returnAt:cleanReturnAt(c.returnAt),
      image:imgs[0] || "", images:imgs });
  });
  return out;
  }
  var cars = sanitizeVehicles(raw.cars, "car");
  var categories = sanitizeVehicles(
    Array.isArray(raw.categories) && raw.categories.length
      ? raw.categories : DEFAULT_CONFIG.categories, "category");
  function sanitizePlan(rawPlan, def){
    var p = (rawPlan && typeof rawPlan === "object") ? rawPlan : {};
    return { enabled: p.enabled == null ? def.enabled : p.enabled === true,
      label: cleanStr(p.label, 40) || def.label,
      slogan: cleanStr(p.slogan, 60) || def.slogan,
      desc: cleanStr(p.desc, 200) || def.desc };
  }
  var rawPlans = (raw.plans && typeof raw.plans === "object") ? raw.plans : {};
  var plans = {
    omakase: sanitizePlan(rawPlans.omakase, DEFAULT_CONFIG.plans.omakase),
    specified: sanitizePlan(rawPlans.specified, DEFAULT_CONFIG.plans.specified)
  };
  if (!plans.omakase.enabled && !plans.specified.enabled) plans.omakase.enabled = true;
  function sanitizePricingPlan(rawPlan, def){
    var pp = (rawPlan && typeof rawPlan === "object") ? rawPlan : {};
    return { enabled: pp.enabled == null ? def.enabled : pp.enabled === true,
      label: cleanStr(pp.label, 40) || def.label,
      desc: cleanStr(pp.desc, 200) || def.desc };
  }
  var rawPricing = (raw.pricingPlans && typeof raw.pricingPlans === "object")
    ? raw.pricingPlans : {};
  var pricingPlans = {
    h24: sanitizePricingPlan(rawPricing.h24, DEFAULT_CONFIG.pricingPlans.h24),
    date: sanitizePricingPlan(rawPricing.date, DEFAULT_CONFIG.pricingPlans.date)
  };
  var rawDate = (rawPricing.date && typeof rawPricing.date === "object")
    ? rawPricing.date : {};
  var minDays = cleanNum(rawDate.minDays, 1, 90);
  var maxDays = cleanNum(rawDate.maxDays, 1, 90);
  pricingPlans.date.minDays = minDays === null
    ? DEFAULT_CONFIG.pricingPlans.date.minDays : Math.round(minDays);
  pricingPlans.date.maxDays = maxDays === null
    ? DEFAULT_CONFIG.pricingPlans.date.maxDays : Math.round(maxDays);
  if (pricingPlans.date.maxDays < pricingPlans.date.minDays) {
    pricingPlans.date.maxDays = pricingPlans.date.minDays;
  }
  if (!pricingPlans.h24.enabled && !pricingPlans.date.enabled) {
    pricingPlans.h24.enabled = true;
  }
  var coverages = [];
  raw.coverages.slice(0, 10).forEach(function(p, i){
    if (!p || typeof p !== "object") return;
    var label = cleanStr(p.label, 40); if (!label) return;
    var fee = cleanNum(p.feePerDay, 0, 10000000); if (fee === null) return;
    coverages.push({ id:idOf(p.id,"coverage",i), label:label,
      feePerDay:Math.round(fee), note:cleanStr(p.note,80), desc:cleanStr(p.desc,300) });
  });
  if (!cars.length || !coverages.length) return null;
  var options;
  if (raw.options == null) {
    options = cloneConfig(DEFAULT_CONFIG.options);
  } else {
    options = [];
    (Array.isArray(raw.options) ? raw.options : []).slice(0, 20).forEach(function(o, i){
      if (!o || typeof o !== "object") return;
      var oLabel = cleanStr(o.label, 40); if (!oLabel) return;
      var oFee = cleanNum(o.fee, 0, 10000000); if (oFee === null) return;
      options.push({ id:idOf(o.id, "option", i), label:oLabel,
        note:cleanStr(o.note, 200), fee:Math.round(oFee),
        feeType: o.feeType === "perDay" ? "perDay" : "flat",
        enabled: o.enabled !== false });
    });
  }
  var places = [], seenPlace = {};
  (Array.isArray(raw.places) ? raw.places : []).slice(0, 20).forEach(function(v){
    var name = cleanStr(v, 40);
    if (!name || seenPlace[name]) return;
    seenPlace[name] = true; places.push(name);
  });
  if (!places.length) places = DEFAULT_CONFIG.places.slice();
  var customFields = [];
  (Array.isArray(raw.customFields) ? raw.customFields : []).slice(0, 10).forEach(function(f, i){
    if (!f || typeof f !== "object") return;
    var label = cleanStr(f.label, 40); if (!label) return;
    var type = (f.type === "date" || f.type === "datetime") ? f.type : "select";
    var options = [];
    if (type === "select") {
      (Array.isArray(f.options) ? f.options : []).slice(0, 10).forEach(function(o, j){
        if (!o || typeof o !== "object") return;
        var oLabel = cleanStr(o.label, 40); if (!oLabel) return;
        var fee = cleanNum(o.fee, 0, 10000000);
        options.push({ id:idOf(o.id, "customopt", i * 20 + j), label:oLabel,
          note:cleanStr(o.note, 80), fee: fee === null ? 0 : Math.round(fee) });
      });
      if (!options.length) return;
    }
    customFields.push({ id:idOf(f.id, "custom", i), label:label, type:type,
      required: f.required === true, options:options });
  });
  var rawTitles = (raw.titles && typeof raw.titles === "object") ? raw.titles : {};
  var titles = {};
  Object.keys(DEFAULT_CONFIG.titles).forEach(function(k){
    titles[k] = cleanStr(rawTitles[k], 40) || DEFAULT_CONFIG.titles[k];
  });
  var rawAgreement = (raw.agreement && typeof raw.agreement === "object") ? raw.agreement : {};
  var agreement = {
    title: cleanStr(rawAgreement.title, 80) || DEFAULT_CONFIG.agreement.title,
    body: cleanStr(rawAgreement.body, 8000) || DEFAULT_CONFIG.agreement.body,
    version: /^v\d+$/.test(cleanStr(rawAgreement.version, 10)) ? cleanStr(rawAgreement.version, 10) : "v1",
    updatedAt: cleanStr(rawAgreement.updatedAt, 40)
  };
  var rawSite = (raw.site && typeof raw.site === "object") ? raw.site : {};
  var site = {
    catchcopy: cleanStr(rawSite.catchcopy, 60) || DEFAULT_CONFIG.site.catchcopy,
    heroSub: cleanStr(rawSite.heroSub, 300) || DEFAULT_CONFIG.site.heroSub,
    storeHours: cleanStr(rawSite.storeHours, 200) || DEFAULT_CONFIG.site.storeHours,
    storeNote: cleanStr(rawSite.storeNote, 600) || DEFAULT_CONFIG.site.storeNote,
    guideText: cleanStr(rawSite.guideText, 4000) || DEFAULT_CONFIG.site.guideText,
    faqText: cleanStr(rawSite.faqText, 6000) || DEFAULT_CONFIG.site.faqText
  };
  return {
    notice: cleanStr(raw.notice, 200),
    accepting: raw.accepting === true,
    heroImage: cleanImage(raw.heroImage),
    site: site,
    plans: plans, pricingPlans: pricingPlans, categories: categories,
    cars: cars, coverages: coverages, options: options, places: places, customFields: customFields,
    titles: titles, agreement: agreement
  };
}

/* --- 料金計算 --- */
function enabledPlanIds(){
  return ["omakase", "specified"].filter(function(id){
    return CONFIG.plans && CONFIG.plans[id] && CONFIG.plans[id].enabled;
  });
}
function selectedPlanId(){
  var ids = enabledPlanIds();
  if (ids.indexOf(state.planId) !== -1) return state.planId;
  return ids[0] || "omakase";
}
function selectedPlan(){ return CONFIG.plans[selectedPlanId()]; }
function vehicleList(){
  return selectedPlanId() === "omakase" ? (CONFIG.categories || []) : CONFIG.cars;
}
/* お客さん向け表示の並び替え：空車を上に、貸出中・整備中を下に。
   各グループ内は管理画面で設定した順番のまま。保存済みの順番自体は変えない。 */
function sortedForDisplay(list){
  var available = [], unavailable = [];
  (list || []).forEach(function(car){
    if (car.status === "available") available.push(car);
    else unavailable.push(car);
  });
  return available.concat(unavailable);
}
function selectedCar(){
  return selectedPlanId() === "omakase"
    ? findById(CONFIG.categories || [], state.categoryId)
    : findById(CONFIG.cars, state.carId);
}
function enabledPricingPlanIds(){
  return ["h24", "date"].filter(function(id){
    return CONFIG.pricingPlans && CONFIG.pricingPlans[id] &&
      CONFIG.pricingPlans[id].enabled;
  });
}
function selectedPricingPlanId(){
  var ids = enabledPricingPlanIds();
  if (ids.indexOf(state.pricingPlanId) !== -1) return state.pricingPlanId;
  return ids[0] || "h24";
}
function selectedPricingPlan(){ return CONFIG.pricingPlans[selectedPricingPlanId()]; }
function clampedRentalDays(){
  var d = CONFIG.pricingPlans.date;
  var n = Math.round(Number(state.rentalDays) || d.minDays);
  return Math.min(d.maxDays, Math.max(d.minDays, n));
}
function billedDays(){
  return selectedPricingPlanId() === "date" ? clampedRentalDays() : 1;
}
function returnDateTime(start, days, pricingPlanId){
  if (!start) return null;
  if (pricingPlanId === "date") {
    var d = new Date(start.getTime());
    d.setDate(d.getDate() + days);
    return d;
  }
  return new Date(start.getTime() + 24 * 60 * 60 * 1000);
}
function periodLabel(){
  return selectedPricingPlanId() === "date" ? clampedRentalDays() + "日間" : "24時間";
}
function selectedCoverage(){ return findById(CONFIG.coverages, state.coverageId) || CONFIG.coverages[0]; }
function timeFee(car, days){ return car.price24 * days; }
function fmtDateOnly(v){
  var d = new Date(v + "T00:00:00");
  if (isNaN(d.getTime())) return "";
  var w = ["日","月","火","水","木","金","土"][d.getDay()];
  return d.getFullYear() + "年" + (d.getMonth()+1) + "月" + d.getDate() + "日（" + w + "）";
}
function customSelections(){
  return (CONFIG.customFields || []).map(function(f){
    var v = state.customValues[f.id];
    if (f.type === "select") {
      var opt = findById(f.options, v) || f.options[0];
      return { field:f, option:opt, fee:opt ? opt.fee : 0,
               text: opt ? opt.label + (opt.note ? "（" + opt.note + "）" : "") : "" };
    }
    if (f.type === "date") {
      return { field:f, option:null, fee:0, text: v ? fmtDateOnly(v) : "" };
    }
    var dt = (v && v.date && v.time) ? parseDateTimeValue(v.date, v.time) : null;
    return { field:f, option:null, fee:0, text: dt ? fmtDT(dt) : "" };
  });
}
function parseDateTimeValue(dateValue, timeValue){
  var d = new Date(dateValue + "T" + timeValue + ":00");
  return isNaN(d.getTime()) ? null : d;
}
function visibleOptions(){
  return (CONFIG.options || []).filter(function(o){ return o.enabled !== false; });
}
function selectedOptions(){
  return visibleOptions().filter(function(o){ return state.optionIds[o.id] === true; });
}
function optionFee(opt, days){
  return opt.feeType === "perDay" ? opt.fee * days : opt.fee;
}
function rentalCalc(){
  var car = selectedCar(); if (!car) return null;
  var days = billedDays();
  var cov = selectedCoverage();
  var tf = timeFee(car, days);
  var unlimitedEl = $("unlimited");
  var unlimited = unlimitedEl ? unlimitedEl.checked : !!state.unlimited;
  var unlimitedTotal = unlimited ? car.unlimitedFee * days : 0;
  var coverageTotal = cov ? cov.feePerDay * days : 0;
  var customs = customSelections();
  var customTotal = customs.reduce(function(sum, s){ return sum + s.fee; }, 0);
  var opts = selectedOptions().map(function(o){
    return { option:o, fee:optionFee(o, days) };
  });
  var optionsTotal = opts.reduce(function(sum, s){ return sum + s.fee; }, 0);
  return { planId:selectedPlanId(), plan:selectedPlan(), car:car,
           pricingPlanId:selectedPricingPlanId(), pricingPlan:selectedPricingPlan(),
           days:days, periodLabel:periodLabel(), cov:cov,
           timeFee:tf, unlimited:unlimited,
           unlimitedTotal:unlimitedTotal, coverageTotal:coverageTotal,
           customs:customs, customTotal:customTotal,
           options:opts, optionsTotal:optionsTotal,
           estimated: tf + unlimitedTotal + coverageTotal + customTotal + optionsTotal };
}
function parseDateTime(dateId, timeId){
  var dEl = $(dateId), tEl = $(timeId);
  var dv = dEl ? dEl.value : state.pickupDate;
  var tv = tEl ? tEl.value : state.pickupTime;
  if (!dv || !tv) return null;
  var d = new Date(dv + "T" + tv + ":00");
  return isNaN(d.getTime()) ? null : d;
}
/* --- 表示 --- */
function renderTitles(){
  setText("titleUser", CONFIG.titles.user);
  setText("titlePlan", CONFIG.titles.plan || "プランを選ぶ");
  setText("titleDuration", CONFIG.titles.duration);
  setText("titleCoverage", CONFIG.titles.coverage);
  setText("titleOptions", CONFIG.titles.options || "オプション");
  setText("titlePlace", CONFIG.titles.place);
  setText("titleCustom", CONFIG.titles.custom || "追加項目");
  var t = CONFIG.agreement.title;
  setText("agreementHeading", t);
  setText("openAgreementBtn", t + "を読む");
  setText("agreementDialogTitle", t + "（" + CONFIG.agreement.version + "）");
  setText("agreeLabel", t + "に同意します");
  setText("agreementBody", CONFIG.agreement.body);
}
function renderNotice(){
  var box = $("noticeBox"); if (!box) return;
  if (CONFIG.notice) { box.textContent = "お知らせ：" + CONFIG.notice; box.hidden = false; }
  else box.hidden = true;
  var hero = $("heroImg"); if (!hero) return;
  if (CONFIG.heroImage) { hero.src = CONFIG.heroImage; hero.hidden = false; }
  else { hero.removeAttribute("src"); hero.hidden = true; }
}
function renderPriceStrip(){
  var strip = $("priceStrip"); if (!strip) return;
  var cheapest = null, cheapestPlan = null;
  if (state.configLoaded) {
    enabledPlanIds().forEach(function(pid){
      var list = pid === "omakase" ? (CONFIG.categories || []) : CONFIG.cars;
      list.forEach(function(car){
        if (car.status !== "available") return;
        if (!cheapest || car.price24 < cheapest.price24) {
          cheapest = car; cheapestPlan = CONFIG.plans[pid];
        }
      });
    });
  }
  if (!cheapest) { strip.hidden = true; strip.innerHTML = ""; return; }
  strip.innerHTML =
    '<span class="ps-label">24時間料金</span>' +
    '<span class="ps-price">' + yen(cheapest.price24) + '〜</span>' +
    '<span class="ps-note">' + escapeHtml(cheapestPlan.label) + '・' +
    escapeHtml(cheapest.name) +
    '／距離料金は返却時精算・乗り放題オプションあり</span>';
  strip.hidden = false;
}
function openGallery(car, index){
  if (!car.images || !car.images.length) return;
  gallery.images = car.images.slice();
  gallery.index = index || 0;
  gallery.name = car.name;
  updateGallery();
  var dlg = $("imageDialog");
  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
}
function updateGallery(){
  var img = $("galleryImg");
  img.src = gallery.images[gallery.index] || "";
  img.alt = gallery.name;
  $("galleryName").textContent = gallery.name;
  $("galleryCount").textContent =
    (gallery.index + 1) + " / " + gallery.images.length + "枚";
  var multi = gallery.images.length > 1;
  $("galleryPrev").hidden = !multi;
  $("galleryNext").hidden = !multi;
}
function stepGallery(delta){
  var n = gallery.images.length;
  if (!n) return;
  gallery.index = (gallery.index + delta + n) % n;
  updateGallery();
}
var detailState = { car:null, onSelect:null };
function openCarDetail(car, omakase, onSelect, selectLabel){
  detailState.car = car; detailState.onSelect = onSelect;
  $("carDetailCls").textContent = car.cls || (omakase ? "おまかせタイプ" : "");
  $("carDetailName").textContent = car.name;
  $("carDetailSpec").textContent = car.spec || "";
  $("carDetailSpec").hidden = !car.spec;
  var wrap = $("carDetailImgWrap"), img = $("carDetailImg"), thumbs = $("carDetailThumbs");
  thumbs.innerHTML = "";
  if (car.images && car.images.length) {
    wrap.hidden = false;
    img.src = car.images[0]; img.alt = car.name;
    $("carDetailImgCount").textContent = car.images.length > 1 ? "画像" + car.images.length + "枚・タップで拡大" : "タップで拡大";
    car.images.forEach(function(src, i){
      var t = document.createElement("button");
      t.type = "button"; t.className = "detail-thumb" + (i === 0 ? " on" : "");
      var ti = document.createElement("img"); ti.src = src; ti.alt = ""; ti.loading = "eager";
      t.appendChild(ti);
      t.addEventListener("click", function(){
        img.src = src;
        thumbs.querySelectorAll(".detail-thumb").forEach(function(x){ x.classList.remove("on"); });
        t.classList.add("on");
      });
      thumbs.appendChild(t);
    });
    thumbs.hidden = car.images.length <= 1;
  } else { wrap.hidden = true; thumbs.hidden = true; }
  $("carDetailMeta").innerHTML =
    '<span class="status' + (car.status === "available" ? " available" : " off") + '">' +
      escapeHtml(statusText(car)) + '</span>' +
    '<div class="detail-prices"><span class="p24">24時間</span> <b>' + yen(car.price24) + '</b>〜<br>' +
    '距離料金 ' + yen(car.distanceFee) + '/km（返却時精算・上限なし）<br>' +
    '距離乗り放題 ' + yen(car.unlimitedFee) + '/日</div>';
  var btn = $("carDetailSelectBtn");
  btn.textContent = car.status === "available" ? (selectLabel || "この車を選ぶ")
    : statusText(car);
  btn.disabled = car.status !== "available" ||
    (document.body && document.body.getAttribute("data-page") === "top" && !CONFIG.accepting);
  if (btn.disabled && car.status === "available") btn.textContent = "現在受付停止中";
  var dlg = $("carDetailDialog");
  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
}
function closeCarDetail(){
  var dlg = $("carDetailDialog");
  if (typeof dlg.close === "function") dlg.close();
  else dlg.removeAttribute("open");
}
function detailButton(car, omakase, onSelect, selectLabel){
  var b = document.createElement("button");
  b.type = "button"; b.className = "detail-btn"; b.textContent = "詳細";
  b.setAttribute("aria-label", car.name + "の詳細を見る");
  b.addEventListener("click", function(ev){
    ev.stopPropagation();
    openCarDetail(car, omakase, onSelect, selectLabel);
  });
  return b;
}
function cheapestAvailable(list){
  var best = null;
  (list || []).forEach(function(car){
    if (car.status !== "available") return;
    if (!best || car.price24 < best.price24) best = car;
  });
  return best;
}
function renderPlans(){
  if (!$("planGrid")) return;
  var ids = enabledPlanIds();
  $("planSection").hidden = ids.length <= 1;
  var grid = $("planGrid");
  grid.innerHTML = "";
  ids.forEach(function(pid){
    var plan = CONFIG.plans[pid];
    var best = cheapestAvailable(pid === "omakase" ? CONFIG.categories : CONFIG.cars);
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "plan";
    btn.setAttribute("aria-pressed", selectedPlanId() === pid ? "true" : "false");
    btn.innerHTML =
      '<div class="pname">' + escapeHtml(plan.label) + '</div>' +
      '<div class="slogan">' + escapeHtml(plan.slogan) + '</div>' +
      '<div class="pdesc">' + escapeHtml(plan.desc) + '</div>' +
      (best ? '<div class="pfrom">24時間 <b>' + yen(best.price24) +
        '〜</b>（' + escapeHtml(best.name) + '）</div>' : "");
    btn.addEventListener("click", function(){
      state.planId = pid;
      renderPlans(); renderCars(); renderPricingPlans(); updateSummary();
    });
    grid.appendChild(btn);
  });
}
function specChips(spec){
  var parts = String(spec || "").split(/[・、,／\/]/).map(function(s){ return s.trim(); })
    .filter(function(s){ return !!s; });
  if (!parts.length) return '<div class="spec"></div>';
  return '<div class="spec-chips">' + parts.map(function(p){
    return '<span class="spec-chip">' + escapeHtml(p) + '</span>';
  }).join("") + '</div>';
}
function carPriceLines(car){
  return '<div class="prices price-lines">' +
    '<div class="price-line"><span>1km</span><b>' + yen(car.distanceFee) + '</b></div>' +
    '<div class="price-line"><span>24時間</span><b>' + yen(car.price24) + '</b></div></div>';
}
function statusOverlay(car){
  var b=document.createElement("span");
  b.className="status-overlay"+(car.status==="available"?" available":" off");
  b.textContent=CAR_STATUS_LABEL[car.status]||car.status;
  return b;
}
function renderCars(){
  if (!$("carGrid")) return;
  var omakase = selectedPlanId() === "omakase";
  $("titleCars").textContent = omakase
    ? (CONFIG.titles.types || "タイプを選ぶ") : CONFIG.titles.cars;
  $("vehicleHint").textContent = omakase
    ? "タイプを選んでください。実際の車種は同タイプの中からスタッフが用意します。料金はゲーム内マネー（仮設定）、距離料金は返却時精算・上限なしです。"
    : "乗りたい車を車名で選んでください。料金はゲーム内マネー（仮設定）、距離料金は返却時精算・上限なしです。";
  var grid = $("carGrid");
  grid.innerHTML = "";
  sortedForDisplay(vehicleList()).forEach(function(car){
    if (car.status === "hidden") return;
    var card = document.createElement("div");
    card.className = "car" + (car.status === "available" ? "" : " off");
    var selectedId = omakase ? state.categoryId : state.carId;
    card.setAttribute("aria-pressed", selectedId === car.id ? "true" : "false");
    if (car.status === "available") {
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", car.name + "を選ぶ");
    }
    var thumb = document.createElement("div");
    thumb.className = "thumb" + (car.image ? " has-img" : "");
    if (car.image) {
      var img = document.createElement("img");
      img.src = car.image; img.alt = ""; img.loading = "eager";
      thumb.appendChild(img);
      var badge = document.createElement("span");
      badge.className = "img-count";
      badge.textContent = car.images.length > 1 ? "画像" + car.images.length + "枚" : "拡大";
      thumb.appendChild(badge);
      thumb.addEventListener("click", function(ev){
        ev.stopPropagation();
        openGallery(car, 0);
      });
    } else {
      thumb.textContent = "画像なし";
    }
    thumb.appendChild(statusOverlay(car));
    if (selectedId === car.id) {
      var chk = document.createElement("span");
      chk.className = "selected-check"; chk.textContent = "✓";
      thumb.appendChild(chk);
    }
    card.appendChild(thumb);
    var body = document.createElement("div");
    body.className = "body";
    body.innerHTML =
      '<div class="name">' + escapeHtml(car.name) + '</div>' + returnAtLine(car) + carPriceLines(car);
    card.appendChild(body);
    function select(){
      if (car.status !== "available") return;
      if (omakase) state.categoryId = car.id; else state.carId = car.id;
      renderCars(); renderPricingPlans(); updateSummary();
    }
    body.appendChild(detailButton(car, omakase, function(){ select(); }, "この車を選ぶ"));
    card.addEventListener("click", select);
    card.addEventListener("keydown", function(ev){
      if (ev.target !== card) return;
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); select(); }
    });
    grid.appendChild(card);
  });
  if (!grid.children.length) grid.innerHTML = '<div class="empty-state">現在表示できる' +
    (omakase ? "タイプ" : "車種") + 'がありません。</div>';
}
function choiceButton(title, price, note, pressed, onClick){
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "choice";
  btn.setAttribute("aria-pressed", pressed ? "true" : "false");
  btn.innerHTML = '<div class="t">' + escapeHtml(title) + '</div>' +
    (price ? '<div class="p">' + escapeHtml(price) + '</div>' : "") +
    (note ? '<div class="n">' + escapeHtml(note) + '</div>' : "");
  btn.addEventListener("click", onClick);
  return btn;
}
function renderPricingPlans(){
  if (!$("pricingPlanGrid")) return;
  var ids = enabledPricingPlanIds();
  var grid = $("pricingPlanGrid");
  grid.innerHTML = "";
  grid.hidden = ids.length <= 1;
  var car = selectedCar();
  ids.forEach(function(pid){
    var pp = CONFIG.pricingPlans[pid];
    var price = car
      ? (pid === "date" ? yen(car.price24) + "/日" : yen(car.price24))
      : "";
    grid.appendChild(choiceButton(pp.label, price, pp.desc,
      selectedPricingPlanId() === pid,
      function(){
        state.pricingPlanId = pid;
        renderPricingPlans(); renderOptions(); updateSummary();
      }));
  });
  var dateSelected = selectedPricingPlanId() === "date";
  $("rentalDaysWrap").hidden = !dateSelected;
  if (dateSelected) {
    var sel = $("rentalDays");
    var d = CONFIG.pricingPlans.date;
    var cur = clampedRentalDays();
    state.rentalDays = cur;
    sel.innerHTML = "";
    for (var n = d.minDays; n <= d.maxDays; n++) {
      var o = document.createElement("option");
      o.value = String(n);
      o.textContent = n + "日間" + (car ? "（" + yen(car.price24 * n) + "）" : "");
      if (n === cur) o.selected = true;
      sel.appendChild(o);
    }
  }
  setText("unlimitedLabel", car
    ? "距離乗り放題オプションを付ける（" + yen(car.unlimitedFee) + "/日・距離料金なし）"
    : "距離乗り放題オプションを付ける");
}
function updateStepNumbers(){ renderStepper(); }
var WIZARD_STEPS = ["条件", "車種", "オプション・補償", "お客様情報・同意", "確認"];
function renderStepper(){
  var box = $("stepper"); if (!box) return;
  box.innerHTML = "";
  WIZARD_STEPS.forEach(function(label, i){
    var n = i + 1;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = n === state.wizardStep ? "current" : (n < state.wizardStep || n <= state.maxStep ? "done" : "");
    btn.innerHTML = '<span class="sn">' + (n < state.wizardStep ? "✓ 完了" : "STEP " + n) +
      '</span>' + escapeHtml(label);
    if (n === state.wizardStep) btn.setAttribute("aria-current", "step");
    btn.disabled = !(n <= state.maxStep && n !== state.wizardStep);
    btn.addEventListener("click", function(){ goStep(n); });
    box.appendChild(btn);
  });
  document.querySelectorAll(".wizard-step").forEach(function(el){
    el.hidden = Number(el.dataset.step) !== state.wizardStep;
  });
  if ($("wizardBackBtn")) {
    $("wizardBackBtn").disabled = false;
    $("wizardBackBtn").textContent = state.wizardStep <= 1 ? "‹ トップへ戻る" : "‹ 戻る";
  }
  if ($("wizardNextBtn")) $("wizardNextBtn").hidden = state.wizardStep >= 5;
}
function renderOptions(){
  if (!$("optionGrid")) return;
  var opts = visibleOptions();
  $("optionsSection").hidden = !opts.length;
  var grid = $("optionGrid");
  grid.innerHTML = "";
  var days = billedDays();
  opts.forEach(function(opt){
    var label = document.createElement("label");
    label.className = "option-card" + (state.optionIds[opt.id] ? " selected" : "");
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = state.optionIds[opt.id] === true;
    cb.setAttribute("aria-label", opt.label);
    var body = document.createElement("span");
    var priceText = opt.feeType === "perDay"
      ? "+" + yen(opt.fee) + "/日（" + days + "日分 " + yen(opt.fee * days) + "）"
      : "+" + yen(opt.fee) + "（一律）";
    body.innerHTML =
      '<span class="o-label">' + escapeHtml(opt.label) + '</span><br>' +
      '<span class="o-price">' + escapeHtml(priceText) + '</span>' +
      (opt.note ? '<br><span class="o-note">' + escapeHtml(opt.note) + '</span>' : "");
    cb.addEventListener("change", function(){
      state.optionIds[opt.id] = cb.checked;
      label.classList.toggle("selected", cb.checked);
      updateSummary();
    });
    label.appendChild(cb);
    label.appendChild(body);
    grid.appendChild(label);
  });
  updateStepNumbers();
}
function renderCoverages(){
  var grid = $("coverageGrid"); if (!grid) return;
  grid.innerHTML = "";
  CONFIG.coverages.forEach(function(cov){
    grid.appendChild(choiceButton(cov.label,
      cov.feePerDay ? yen(cov.feePerDay) + "/日" : "0円",
      cov.note || cov.desc,
      state.coverageId === cov.id,
      function(){ state.coverageId = cov.id; renderCoverages(); updateSummary(); }));
  });
}
function renderPlaces(){
  [["placeGrid", "place"], ["returnPlaceGrid", "returnPlace"]].forEach(function(pair){
    var grid = $(pair[0]); if (!grid) return;
    grid.innerHTML = "";
    CONFIG.places.forEach(function(place){
      grid.appendChild(choiceButton(place, "", "", state[pair[1]] === place,
        function(){ state[pair[1]] = place; renderPlaces(); updateSummary(); }));
    });
  });
  [["searchPlace", "place"], ["searchReturnPlace", "returnPlace"]].forEach(function(pair){
    var sel = $(pair[0]); if (!sel) return;
    sel.innerHTML = "";
    CONFIG.places.forEach(function(place){
      var o = document.createElement("option");
      o.value = place; o.textContent = place;
      if (state[pair[1]] === place) o.selected = true;
      sel.appendChild(o);
    });
  });
}
function renderCustomFields(){
  if (!$("customFields")) return;
  var fields = CONFIG.customFields || [];
  var section = $("customSection");
  section.hidden = !fields.length;
  var wrap = $("customFields");
  wrap.innerHTML = "";
  fields.forEach(function(f){
    var box = document.createElement("div");
    box.className = "custom-field";
    var label = document.createElement("label");
    label.className = "flabel";
    label.textContent = f.label + (f.required ? "（必須）" : "");
    box.appendChild(label);
    if (f.type === "select") {
      var grid = document.createElement("div");
      grid.className = "choice-grid";
      f.options.forEach(function(opt){
        grid.appendChild(choiceButton(opt.label,
          opt.fee ? "+" + yen(opt.fee) : "0円", opt.note,
          (state.customValues[f.id] || (f.options[0] && f.options[0].id)) === opt.id,
          function(){
            state.customValues[f.id] = opt.id;
            renderCustomFields(); updateSummary();
          }));
      });
      box.appendChild(grid);
    } else if (f.type === "date") {
      var dateInput = document.createElement("input");
      dateInput.type = "date";
      dateInput.value = state.customValues[f.id] || "";
      dateInput.addEventListener("change", function(){
        state.customValues[f.id] = dateInput.value;
        updateSummary();
      });
      box.appendChild(dateInput);
    } else {
      var cur = state.customValues[f.id] || { date:"", time:toTimeValue(nowMinute()) };
      var row = document.createElement("div");
      row.className = "row2";
      var dWrap = document.createElement("div");
      var dInput = document.createElement("input");
      dInput.type = "date"; dInput.value = cur.date || "";
      dWrap.appendChild(dInput);
      var tWrap = document.createElement("div");
      var tSel = document.createElement("input");
      tSel.type = "time";
      tSel.step = "60";
      tSel.value = cur.time || toTimeValue(nowMinute());
      tWrap.appendChild(tSel);
      function sync(){
        state.customValues[f.id] = { date:dInput.value, time:tSel.value };
        updateSummary();
      }
      dInput.addEventListener("change", sync);
      tSel.addEventListener("change", sync);
      tSel.addEventListener("input", sync);
      row.appendChild(dWrap); row.appendChild(tWrap);
      box.appendChild(row);
      var hint = document.createElement("p");
      hint.className = "hint";
      hint.textContent = "時刻は1分単位で選べます。";
      box.appendChild(hint);
    }
    wrap.appendChild(box);
  });
  updateStepNumbers();
}
function renderSite(){
  if (!$("storeGrid")) return;
  var site = CONFIG.site || DEFAULT_CONFIG.site;
  setText("heroCatch", site.catchcopy);
  setText("heroSub", site.heroSub);
  var sg = $("storeGrid"); sg.innerHTML = "";
  CONFIG.places.forEach(function(place){
    var card = document.createElement("div");
    card.className = "store-card";
    card.innerHTML = "<h3>" + escapeHtml(place) + "</h3>" +
      "<p>" + escapeHtml(site.storeHours) + "</p>" +
      "<p>" + escapeHtml(site.storeNote) + "</p>";
    sg.appendChild(card);
  });
  $("guideBox").innerHTML = site.guideText.split(/\n\s*\n/).map(function(par){
    return "<p>" + escapeHtml(par) + "</p>";
  }).join("");
  var faq = $("faqList"); faq.innerHTML = "";
  site.faqText.split(/\n\s*\n/).forEach(function(block){
    var m = block.match(/^Q[:：]\s*([\s\S]*?)\nA[:：]\s*([\s\S]*)$/);
    if (!m) return;
    var d = document.createElement("details");
    d.className = "faq";
    d.innerHTML = "<summary>Q. " + escapeHtml(m[1].trim()) + "</summary><p>A. " +
      escapeHtml(m[2].trim()) + "</p>";
    faq.appendChild(d);
  });
}
function renderShowcase(){
  if (!$("showcaseGrid")) return;
  var omakase = state.showcasePlan === "omakase";
  $("showcaseSpecified").setAttribute("aria-pressed", omakase ? "false" : "true");
  $("showcaseOmakase").setAttribute("aria-pressed", omakase ? "true" : "false");
  $("showcaseSpecified").hidden = !CONFIG.plans.specified.enabled;
  $("showcaseOmakase").hidden = !CONFIG.plans.omakase.enabled;
  var list = sortedForDisplay(omakase ? (CONFIG.categories || []) : CONFIG.cars);
  var grid = $("showcaseGrid"); grid.innerHTML = "";
  list.forEach(function(car){
    if (car.status === "hidden") return;
    var card = document.createElement("div");
    card.className = "car" + (car.status === "available" ? "" : " off");
    var thumb = document.createElement("div");
    thumb.className = "thumb" + (car.image ? " has-img" : "");
    if (car.image) {
      var img = document.createElement("img");
      img.src = car.image; img.alt = ""; img.loading = "eager";
      thumb.appendChild(img);
      var badge = document.createElement("span");
      badge.className = "img-count";
      badge.textContent = car.images.length > 1 ? "画像" + car.images.length + "枚" : "拡大";
      thumb.appendChild(badge);
      thumb.addEventListener("click", function(){ openGallery(car, 0); });
    } else thumb.textContent = "画像なし";
    thumb.appendChild(statusOverlay(car));
    card.appendChild(thumb);
    var body = document.createElement("div");
    body.className = "body";
    body.innerHTML =
      '<div class="name">' + escapeHtml(car.name) + '</div>' + returnAtLine(car) + carPriceLines(car);
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "btn btn-main reserve-btn";
    btn.textContent = car.status === "available" ? "この車で予約する" : statusText(car);
    btn.disabled = car.status !== "available" || !CONFIG.accepting;
    if (!CONFIG.accepting && car.status === "available") btn.textContent = "現在受付停止中";
    function goThisCar(){
      state.planId = omakase ? "omakase" : "specified";
      if (omakase) state.categoryId = car.id; else state.carId = car.id;
      saveConditions(2);
      goReserve(2);
    }
    btn.addEventListener("click", goThisCar);
    body.appendChild(detailButton(car, omakase, goThisCar, "この車で予約する"));
    body.appendChild(btn);
    card.appendChild(body);
    grid.appendChild(card);
  });
  grid.removeAttribute("aria-busy");
  if (!grid.children.length) grid.innerHTML = '<div class="empty-state">現在表示できる車種がありません。' +
    '時間をおいて再読み込みしてください。</div>';
}
function renderSearch(){
  if (!$("searchPricingSeg")) return;
  var seg = $("searchPricingSeg"); seg.innerHTML = "";
  enabledPricingPlanIds().forEach(function(pid){
    var b = document.createElement("button");
    b.type = "button"; b.textContent = CONFIG.pricingPlans[pid].label;
    b.setAttribute("aria-pressed", selectedPricingPlanId() === pid ? "true" : "false");
    b.addEventListener("click", function(){
      state.pricingPlanId = pid;
      renderPricingPlans(); renderOptions(); renderSearch(); updateSummary();
    });
    seg.appendChild(b);
  });
  var dateSelected = selectedPricingPlanId() === "date";
  $("searchDaysWrap").hidden = !dateSelected;
  if (dateSelected) {
    var sel = $("searchDays"); sel.innerHTML = "";
    var d = CONFIG.pricingPlans.date;
    for (var n = d.minDays; n <= d.maxDays; n++) {
      var o = document.createElement("option");
      o.value = String(n); o.textContent = n + "日間";
      if (n === clampedRentalDays()) o.selected = true;
      sel.appendChild(o);
    }
  }
  var pseg = $("searchPlanSeg"); pseg.innerHTML = "";
  enabledPlanIds().forEach(function(pid){
    var b = document.createElement("button");
    b.type = "button"; b.textContent = CONFIG.plans[pid].label;
    b.setAttribute("aria-pressed", selectedPlanId() === pid ? "true" : "false");
    b.addEventListener("click", function(){
      state.planId = pid;
      renderPlans(); renderCars(); renderPricingPlans(); renderSearch(); updateSummary();
    });
    pseg.appendChild(b);
  });
  $("searchBtn").disabled = !CONFIG.accepting;
  $("searchBtn").textContent = CONFIG.accepting ? "検索する" : "現在受付停止中";
  var start = parseDateTime("searchDate", "searchTime");
  $("searchReturnInfo").textContent = start
    ? "返却予定：" + fmtDT(returnDateTime(start, billedDays(), selectedPricingPlanId())) +
      "（" + selectedPricingPlan().label + "・" + periodLabel() + "）"
    : "";
}
function updateReturnInfo(){
  if (!$("returnInfo")) return;
  var start = parseDateTime("startDate", "startTime");
  $("returnInfo").textContent = start
    ? "返却予定：" + fmtDT(returnDateTime(start, billedDays(), selectedPricingPlanId())) +
      "（" + selectedPricingPlan().label + "・" + periodLabel() + "）"
    : "貸出日と貸出時刻を選んでください。";
}
function summaryRow(label, value, cls){
  return '<tr' + (cls ? ' class="' + cls + '"' : "") + '><td>' + escapeHtml(label) +
    '</td><td class="r">' + escapeHtml(value) + '</td></tr>';
}
function updateSummary(){
  updateReturnInfo();
  var c = rentalCalc();
  var html = "";
  if (!c) {
    html = '<p class="note">' + (selectedPlanId() === "omakase" ? "タイプ" : "車種") +
      'を選んでください。</p>';
  } else {
    html = "<table>" +
      summaryRow("プラン", c.plan.label) +
      summaryRow("料金プラン", c.pricingPlan.label + "（" + c.periodLabel + "）") +
      summaryRow((c.planId === "omakase" ? "タイプ：" : "車種：") + c.car.name +
        "（" + c.periodLabel + "）時間料金", yen(c.timeFee)) +
      (c.unlimited
        ? summaryRow("距離乗り放題オプション（" + c.days + "日分）", yen(c.unlimitedTotal))
        : summaryRow("距離料金", yen(c.car.distanceFee) + "/km（返却時精算）")) +
      summaryRow((c.cov ? c.cov.label : "補償オプション") + "（" + c.days + "日分）", yen(c.coverageTotal)) +
      c.options.map(function(x){
        return summaryRow("オプション：" + x.option.label +
          (x.option.feeType === "perDay" ? "（" + c.days + "日分）" : "（一律）"),
          yen(x.fee));
      }).join("") +
      c.customs.map(function(x){
        return x.field.type === "select"
          ? summaryRow(x.field.label + "：" + x.text, yen(x.fee))
          : (x.text ? summaryRow(x.field.label, x.text) : "");
      }).join("") +
      summaryRow(c.unlimited ? "合計（距離料金込み）" : "合計の目安（距離料金を除く）", yen(c.estimated), "total") +
      "</table>" +
      (c.unlimited
        ? '<p class="note">距離乗り放題のため、返却時の距離精算はありません。</p>'
        : '<p class="note">距離料金は返却時に走行距離 × ' + yen(c.car.distanceFee) +
          '/km で精算します。距離上限はありません。貸出時・返却時にオドメーターのスクリーンショットを残してください。</p>');
  }
  if (!CONFIG.accepting) {
    html += '<p class="note"><b>現在は受付を停止しています（準備中）。</b></p>';
  }
  if ($("summaryBody")) $("summaryBody").innerHTML = html;
  if ($("summaryBarDetail")) {
    $("summaryBarDetail").innerHTML = '<div class="summary" style="margin:0">' + html + "</div>";
  }
  var start = parseDateTime("startDate", "startTime");
  if ($("summaryBarInfo")) $("summaryBarInfo").textContent = c
    ? (state.place || "場所未選択") + " → " + (state.returnPlace || state.place || "") +
      "／" + (start ? fmtDT(start) + " 貸出" : "日時未選択") +
      "／" + c.car.name + "／" + c.pricingPlan.label + "（" + c.periodLabel + "）"
    : "車種を選んでください";
  if ($("summaryBarTotal")) {
    $("summaryBarTotal").textContent = c ? yen(c.estimated) + (c.unlimited ? "" : "〜") : "";
  }
  var confirm = $("confirmBody");
  if (confirm) {
    if (!c) confirm.innerHTML = '<p class="hint">車種を選んでください。</p>';
    else {
      var ret = start ? returnDateTime(start, c.days, c.pricingPlanId) : null;
      function row(k, v){ return "<tr><th>" + escapeHtml(k) + "</th><td>" + escapeHtml(v) + "</td></tr>"; }
      confirm.innerHTML = '<table class="confirm-table">' +
        row("出発場所", state.place || "未選択") +
        row("返却場所", state.returnPlace || state.place || "未選択") +
        row("貸出日時", start ? fmtDT(start) : "未選択") +
        row("返却予定日時", ret ? fmtDT(ret) : "未選択") +
        row("プラン", c.plan.label) +
        row(c.planId === "omakase" ? "タイプ" : "車種", c.car.name) +
        row("料金プラン", c.pricingPlan.label + "（" + c.periodLabel + "）") +
        row("距離料金", c.unlimited ? "距離乗り放題オプション付き" : yen(c.car.distanceFee) + "/km（返却時精算・上限なし）") +
        row("補償オプション", c.cov ? c.cov.label : "なし") +
        row("オプション", c.options.length ? c.options.map(function(x){ return x.option.label; }).join("、") : "なし") +
        row("ユーザー名/ID", userLine() || "未入力") +
        "</table>";
    }
  }
  if ($("makeCopyBtn")) {
    $("makeCopyBtn").disabled = !CONFIG.accepting;
    $("makeCopyBtn").textContent = CONFIG.accepting ? "予約文を作る" : "現在受付停止中（準備中）";
  }
  renderSearch();
  if (PAGE === "reserve" && state.conditionsReady) saveConditions(state.wizardStep);
}
function renderAll(){
  renderTitles(); renderNotice(); renderSite(); renderPriceStrip();
  renderPlans(); renderCars(); renderShowcase(); renderPricingPlans();
  renderCoverages(); renderOptions(); renderPlaces(); renderCustomFields();
  renderSearch(); renderStepper(); updateSummary();
}
function closeDialogAnimated(dlg){
  if (!dlg || !dlg.open) return;
  dlg.classList.add("closing");
  setTimeout(function(){
    dlg.classList.remove("closing");
    if (typeof dlg.close === "function") dlg.close();
    else dlg.removeAttribute("open");
  }, 180);
}
function openReserve(step){
  /* 予約は別ページ（reserve.html）へ遷移する */
  refreshPickupIfStale();
  goReserve(step || 1);
}
function goStep(n, force){
  state.wizardStep = Math.min(5, Math.max(1, n));
  state.maxStep = Math.max(state.maxStep, state.wizardStep);
  setMsg("wizardMsg", "", "");
  clearFieldErrors();
  renderStepper();
  var wb = $("wizardBody"); if (wb) wb.scrollTop = 0;
  var wiz = $("reserveWizard");
  if (wiz && state.conditionsReady && !force) {
    window.scrollTo({ top: Math.max(0, wiz.offsetTop - 70), behavior: "smooth" });
  }
  updateSummary();
  if (PAGE === "reserve" && state.conditionsReady) saveConditions(state.wizardStep);
}
function validateStep(n){
  if (n === 1) {
    var pickup = parseDateTime("startDate", "startTime");
    if (!pickup) return "貸出日と貸出時刻を選んでください。";
    if (pickupIsPast(pickup)) return "貸出日時は現在時刻より後の時刻を選んでください。「現在時刻」ボタンで今の時刻を入れられます。";
    if (!state.place) return "出発場所を選んでください。";
    if (!state.returnPlace) return "返却場所を選んでください。";
  }
  if (n === 2 && !selectedCar()) {
    return (selectedPlanId() === "omakase" ? "タイプ" : "車種") + "を選んでください。";
  }
  if (n === 3) {
    var c = rentalCalc();
    if (c) for (var i = 0; i < c.customs.length; i++) {
      if (c.customs[i].field.required && !c.customs[i].text) {
        return "「" + c.customs[i].field.label + "」を入力してください。";
      }
    }
  }
  if (n === 4) {
    if (!userLine()) return "ユーザー名かユーザーIDを入力してください。";
    if (!$("agreeCheck").checked) return "同意書を開いて、同意にチェックしてください。";
  }
  return "";
}
var toastTimer = null;
function showToast(text){
  var t = $("toast"); if (!t) return;
  t.textContent = text; t.hidden = false;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){
    t.classList.remove("show");
    setTimeout(function(){ t.hidden = true; }, 250);
  }, 2600);
}
function clearFieldErrors(){
  ["errStep1Date","errStep1Place","errStep2Car","errStep3Custom",
   "errStep4User","errStep4Agree"].forEach(function(id){
    var el = $(id); if (el) { el.hidden = true; el.textContent = ""; }
  });
}
function showFieldError(step, msg){
  clearFieldErrors();
  var id = "";
  if (step === 1) {
    var pickup = parseDateTime("startDate", "startTime");
    id = (!pickup || pickupIsPast(pickup)) ? "errStep1Date" : "errStep1Place";
  }
  else if (step === 2) id = "errStep2Car";
  else if (step === 3) id = "errStep3Custom";
  else if (step === 4) id = !userLine() ? "errStep4User" : "errStep4Agree";
  var el = id ? $(id) : null;
  if (el) {
    el.textContent = msg; el.hidden = false;
    el.scrollIntoView({ behavior:"smooth", block:"center" });
  }
}
function setMsg(id, text, cls){
  var el = $(id); if (!el) return;
  el.textContent = text;
  el.className = "msg" + (cls ? " " + cls : "");
}

/* --- 予約文 --- */
function reservationNumber(text){
  var hash = 0;
  for (var i = 0; i < text.length; i++) hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  var alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  var suffix = "";
  var n = Math.abs(hash);
  for (var j = 0; j < 4; j++) { suffix += alphabet.charAt(n % alphabet.length); n = Math.floor(n / alphabet.length) + 7; }
  var now = new Date();
  return "WARIYASU-" + now.getFullYear() + pad(now.getMonth()+1) + pad(now.getDate()) + "-" + suffix;
}
function userLine(){
  var name = $("username") ? $("username").value.trim() : "";
  var id = $("userid") ? $("userid").value.trim() : "";
  if (name && id) return name + "（ID: " + id + "）";
  return name || id;
}
function buildCopyText(){
  if (!userLine()) return { error:"ユーザー名かユーザーIDを入力してください。" };
  if (!$("agreeCheck").checked) return { error:"同意書を開いて、同意にチェックしてください。" };
  var c = rentalCalc();
  if (!c) return { error:(selectedPlanId() === "omakase" ? "タイプ" : "車種") +
    "を選んでください。" };
  var start = parseDateTime("startDate", "startTime");
  if (!start) return { error:"貸出日と貸出時刻を選んでください。" };
  if (pickupIsPast(start)) return { error:"貸出日時は現在時刻より後の時刻を選んでください。「現在時刻」ボタンで今の時刻を入れられます。" };
  if (!state.place) return { error:"出発場所を選んでください。" };
  if (!state.returnPlace) return { error:"返却場所を選んでください。" };
  for (var ci = 0; ci < c.customs.length; ci++) {
    if (c.customs[ci].field.required && !c.customs[ci].text) {
      return { error:"「" + c.customs[ci].field.label + "」を入力してください。" };
    }
  }
  var ret = returnDateTime(start, c.days, c.pricingPlanId);
  var lines = [
    "【ワリヤスレンタカー 予約希望】",
    "ユーザー名/ID：" + userLine(),
    "プラン：" + c.plan.label + "（" + c.plan.slogan + "）",
    c.planId === "omakase"
      ? "タイプ：" + c.car.name + "（車種はスタッフおまかせ）"
      : "車種：" + c.car.name,
    "料金プラン：" + c.pricingPlan.label,
    "利用期間：" + c.periodLabel,
    "貸出日時：" + fmtDT(start),
    "返却予定日時：" + fmtDT(ret),
    "時間料金：" + yen(c.timeFee),
    c.unlimited
      ? "距離料金：距離乗り放題オプション付き（" + yen(c.car.unlimitedFee) + "/日 × " + c.days + "日 = " + yen(c.unlimitedTotal) + "）"
      : "距離料金：" + yen(c.car.distanceFee) + "/km（返却時に走行距離で精算・上限なし）",
    "補償オプション：" + (c.cov ? c.cov.label : "なし") + "（" + yen(c.coverageTotal) + "）",
    c.options.length
      ? c.options.map(function(x){
          return "オプション：" + x.option.label + "（+" +
            (x.option.feeType === "perDay"
              ? yen(x.option.fee) + "/日 × " + c.days + "日 = +" + yen(x.fee)
              : yen(x.fee)) + "）";
        }).join("\n")
      : "オプション：なし",
    (c.unlimited ? "合計：" : "合計の目安（距離料金を除く）：") + yen(c.estimated),
    "出発場所：" + state.place,
    "返却場所：" + state.returnPlace,
    "貸出時・返却時にオドメーターのスクリーンショットを残します。",
    CONFIG.agreement.title + "（" + CONFIG.agreement.version + "）に同意済みです。"
  ];
  var customLines = c.customs
    .filter(function(x){ return !!x.text; })
    .map(function(x){
      return x.field.label + "：" + x.text +
        (x.fee ? "（+" + yen(x.fee) + "）" : "");
    });
  lines.splice(lines.length - 5, 0, customLines.join("\n"));
  lines = lines.filter(function(l){ return l !== ""; });
  var body = lines.join("\n");
  return { text: body + "\n予約番号：" + reservationNumber(body) };
}
/* --- 初期化・イベント --- */
function applyConfig(cfg, loaded){
  CONFIG = cfg;
  state.configLoaded = loaded === true;
  state.customValues = {};
  state.optionIds = {};
  (CONFIG.customFields || []).forEach(function(f){
    if (f.type === "select") state.customValues[f.id] = f.options[0] ? f.options[0].id : "";
    else if (f.type === "date") state.customValues[f.id] = "";
    else state.customValues[f.id] = { date:"", time:toTimeValue(nowMinute()) };
  });
  state.planId = enabledPlanIds().indexOf("omakase") !== -1 ? "omakase" : "specified";
  state.pricingPlanId = enabledPricingPlanIds().indexOf("h24") !== -1 ? "h24" : "date";
  state.rentalDays = CONFIG.pricingPlans.date.minDays;
  var firstCar = cheapestAvailable(CONFIG.cars);
  state.carId = firstCar ? firstCar.id : "";
  var firstCat = cheapestAvailable(CONFIG.categories || []);
  state.categoryId = firstCat ? firstCat.id : "";
  state.coverageId = CONFIG.coverages.length ? CONFIG.coverages[0].id : "";
  state.place = CONFIG.places[0] || "";
  state.returnPlace = CONFIG.places[0] || "";
  state.showcasePlan = CONFIG.plans.specified.enabled ? "specified" : "omakase";
  /* トップ⇔予約ページの条件引き継ぎ（クエリ優先、なければ保存分） */
  applyConditions(readQueryConditions() || readSavedConditions());
  refreshPickupIfStale();
  state.conditionsReady = true;
  renderAll();
  if (PAGE === "reserve") goStep(state.wizardStep, true);
}
function hideLoading(){ if ($("loading")) $("loading").hidden = true; }
function loadRemoteConfig(){
  if (!APPS_SCRIPT_ENDPOINT) {
    var b = $("setupBanner");
    b.textContent = "【設定未完了】Apps Scriptの本番URL（/exec）が未設定のため、仮設定を表示しています。" +
      "受付と管理画面はまだ使えません。";
    b.hidden = false;
    applyConfig(cloneConfig(DEFAULT_CONFIG));
    hideLoading();
    return;
  }
  var callbackName = "wariyasuConfigCallback" + Date.now();
  var done = false;
  var timer = setTimeout(function(){
    if (done) return;
    done = true;
    var b = $("errorBanner");
    $("errorBannerText").textContent = "料金・車種の読み込みに失敗しました。時間をおいて再読み込みしてください。" +
      "（仮設定を表示しています。予約はできません）";
    b.hidden = false;
    var cfg = cloneConfig(DEFAULT_CONFIG);
    cfg.accepting = false;
    applyConfig(cfg);
    hideLoading();
  }, 12000);
  window[callbackName] = function(payload){
    if (done) return;
    done = true;
    clearTimeout(timer);
    var cfg = payload && payload.ok ? sanitizeClientConfig(payload.config) : null;
    if (cfg) {
      applyConfig(cfg, true);
    } else {
      var b = $("errorBanner");
      $("errorBannerText").textContent = "料金・車種の読み込みに失敗しました。時間をおいて再読み込みしてください。" +
        "（仮設定を表示しています。予約はできません）";
      b.hidden = false;
      var fallback = cloneConfig(DEFAULT_CONFIG);
      fallback.accepting = false;
      applyConfig(fallback);
    }
    hideLoading();
  };
  var script = document.createElement("script");
  script.src = APPS_SCRIPT_ENDPOINT +
    (APPS_SCRIPT_ENDPOINT.indexOf("?") === -1 ? "?" : "&") +
    "action=config&callback=" + encodeURIComponent(callbackName) + "&_=" + Date.now();
  script.onerror = function(){
    if (window[callbackName]) window[callbackName](null);
  };
  document.head.appendChild(script);
}
function init(){
  watchDevice();
  setPickupDateTime(nowMinute());
  loadSavedUser();

  /* 共通：予約ページへの遷移ボタン（ヘッダー・フッター・スマホ下部バー） */
  document.querySelectorAll("[data-open-reserve]").forEach(function(btn){
    btn.addEventListener("click", function(){ openReserve(1); });
  });

  /* スマホ用メニュー（ボタン数を減らすためリンクを集約） */
  on("menuBtn", "click", function(){
    var menu = $("mobileMenu");
    if (!menu) return;
    menu.hidden = !menu.hidden;
    $("menuBtn").setAttribute("aria-expanded", menu.hidden ? "false" : "true");
  });
  document.querySelectorAll("#mobileMenu a").forEach(function(a){
    a.addEventListener("click", function(){
      if ($("mobileMenu")) $("mobileMenu").hidden = true;
      if ($("menuBtn")) $("menuBtn").setAttribute("aria-expanded", "false");
    });
  });

  /* クイック時刻：スマホでは現在時刻／10分後だけ見せ、残りは「もっと見る」 */
  document.querySelectorAll("[data-quick-minutes]").forEach(function(btn){
    btn.addEventListener("click", function(){
      setPickupFromNow(Number(btn.dataset.quickMinutes) || 0);
    });
  });
  document.querySelectorAll(".quick-more").forEach(function(btn){
    btn.addEventListener("click", function(){
      var wrap = btn.closest(".quick-time");
      if (!wrap) return;
      var open = wrap.classList.toggle("expanded");
      btn.textContent = open ? "閉じる" : "もっと見る";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  on("retryLoadBtn", "click", function(){ location.reload(); });
  window.addEventListener("scroll", function(){
    var bar = document.querySelector(".topbar");
    if (bar) bar.classList.toggle("scrolled", window.scrollY > 8);
  }, { passive:true });

  /* --- トップページ --- */
  on("showcaseSpecified", "click", function(){
    state.showcasePlan = "specified"; renderShowcase();
  });
  on("showcaseOmakase", "click", function(){
    state.showcasePlan = "omakase"; renderShowcase();
  });
  on("searchPlace", "change", function(){
    state.place = $("searchPlace").value; renderPlaces(); updateSummary();
  });
  on("searchReturnPlace", "change", function(){
    state.returnPlace = $("searchReturnPlace").value; renderPlaces(); updateSummary();
  });
  ["searchDate", "searchTime"].forEach(function(id){
    function syncSearch(){
      state.pickupDate = $("searchDate").value;
      state.pickupTime = $("searchTime").value;
      updateSummary();
    }
    on(id, "change", syncSearch);
    on(id, "input", syncSearch);
  });
  on("searchDays", "change", function(){
    state.rentalDays = Number($("searchDays").value) || CONFIG.pricingPlans.date.minDays;
    renderPricingPlans(); renderOptions(); updateSummary();
  });
  on("searchBtn", "click", function(){
    state.place = $("searchPlace").value || state.place;
    state.returnPlace = $("searchReturnPlace").value || state.returnPlace;
    state.pickupDate = $("searchDate").value || state.pickupDate;
    state.pickupTime = $("searchTime").value || state.pickupTime;
    refreshPickupIfStale();
    goReserve(2);
  });
  on("staffLoginBtn", "click", function(){
    location.href = "admin.html";
  });

  /* --- 予約ページ --- */
  on("wizardBackBtn", "click", function(){
    if (state.wizardStep <= 1) {
      saveConditions(1);
      location.href = "index.html";
      return;
    }
    goStep(state.wizardStep - 1);
  });
  on("wizardNextBtn", "click", function(){
    var err = validateStep(state.wizardStep);
    if (err) { setMsg("wizardMsg", err, "err"); showFieldError(state.wizardStep, err); return; }
    clearFieldErrors();
    goStep(state.wizardStep + 1);
  });
  on("summaryBarToggle", "click", function(){
    var detail = $("summaryBarDetail");
    detail.hidden = !detail.hidden;
    $("summaryBarToggle").setAttribute("aria-expanded", detail.hidden ? "false" : "true");
    $("summaryBarToggle").textContent = detail.hidden ? "内訳" : "閉じる";
  });
  ["username", "userid"].forEach(function(id){
    on(id, "input", updateSummary);
  });
  ["startDate", "startTime"].forEach(function(id){
    function syncPickup(){
      state.pickupDate = $("startDate").value;
      state.pickupTime = $("startTime").value;
      updateSummary();
    }
    on(id, "change", syncPickup);
    on(id, "input", syncPickup);
  });
  on("unlimited", "change", function(){
    state.unlimited = $("unlimited").checked;
    updateSummary();
  });
  on("rentalDays", "change", function(){
    state.rentalDays = Number($("rentalDays").value) || CONFIG.pricingPlans.date.minDays;
    renderOptions(); updateSummary();
  });
  on("openAgreementBtn", "click", function(){
    agreementOpened = true;
    $("agreeCheck").disabled = false;
    var dlg = $("agreementDialog");
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
  });
  on("agreementCloseBtn", "click", function(){
    var dlg = $("agreementDialog");
    if (typeof dlg.close === "function") dlg.close();
    else dlg.removeAttribute("open");
  });
  on("makeCopyBtn", "click", function(){
    saveUserIfNeeded();
    var result = buildCopyText();
    if (result.error) {
      setMsg("formMsg", result.error, "err");
      $("copySection").hidden = true;
      return;
    }
    setMsg("formMsg", "", "");
    $("copyText").value = result.text;
    $("copySection").hidden = false;
    setMsg("copyMsg", "", "");
    /* スマホでは主ボタンを1つに絞る（作る→コピーする） */
    if (document.body.classList.contains("is-mobile")) $("makeCopyBtn").hidden = true;
    $("copySection").scrollIntoView({ behavior:"smooth", block:"nearest" });
  });
  on("copyBtn", "click", function(){
    var text = $("copyText").value;
    function fallback(){
      $("copyText").focus();
      $("copyText").select();
      try {
        document.execCommand("copy");
        setMsg("copyMsg", "コピーしました。スタッフへ送ってください。", "ok");
        showToast("予約文をコピーしました");
      } catch (e) {
        setMsg("copyMsg", "コピーできませんでした。長押しで全選択してコピーしてください。", "err");
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function(){
        setMsg("copyMsg", "コピーしました。スタッフへ送ってください。", "ok");
        showToast("予約文をコピーしました");
      }, fallback);
    } else fallback();
  });

  on("lineShareBtn", "click", function(){
    var text = $("copyText") ? $("copyText").value : "";
    if (!text) {
      var result = buildCopyText();
      if (result.error) { setMsg("formMsg", result.error, "err"); return; }
      text = result.text;
      $("copyText").value = text;
      $("copySection").hidden = false;
    }
    /* LINE共有：宛先はLINE側で選ぶ。ログイン・APIキーは不要。
       長文でもそのまま渡し、うまくいかない場合はコピーが予備になる。 */
    var url = "https://line.me/R/share?text=" + encodeURIComponent(text);
    var win = window.open(url, "_blank");
    if (!win) location.href = url;
  });

  /* 車種詳細ポップアップ（両ページ共通） */
  on("carDetailClose", "click", closeCarDetail);
  on("carDetailDialog", "click", function(ev){
    if (ev.target === $("carDetailDialog")) closeCarDetail();
  });
  on("carDetailSelectBtn", "click", function(){
    var fn = detailState.onSelect;
    closeCarDetail();
    if (fn) fn();
  });
  on("carDetailImgWrap", "click", function(){
    if (detailState.car) openGallery(detailState.car, 0);
  });

  /* 画像ギャラリー（両ページ共通） */
  on("galleryPrev", "click", function(){ stepGallery(-1); });
  on("galleryNext", "click", function(){ stepGallery(1); });
  on("galleryClose", "click", function(){
    var dlg = $("imageDialog");
    if (typeof dlg.close === "function") dlg.close();
    else dlg.removeAttribute("open");
  });
  on("imageDialog", "click", function(ev){
    if (ev.target === $("imageDialog")) $("galleryClose").click();
  });
  on("imageDialog", "keydown", function(ev){
    if (ev.key === "ArrowLeft") stepGallery(-1);
    if (ev.key === "ArrowRight") stepGallery(1);
  });

  loadRemoteConfig();
}
document.addEventListener("DOMContentLoaded", init);
