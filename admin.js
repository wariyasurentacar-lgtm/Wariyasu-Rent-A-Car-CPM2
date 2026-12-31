/* ワリヤスレンタカー 管理画面（独立ページ admin.html 用） v0.24
   Apps Script の doPost JSON API を呼ぶ。認証・保存は従来の管理関数を再利用。
   Code.gs v0.24 の貼り替え＋既存デプロイの新バージョン更新が必要（URL・ID/PW・設定は維持）。 */
"use strict";
var APPS_SCRIPT_ENDPOINT = "https://script.google.com/macros/s/AKfycbw-u9omAn6RkKscA33t9cuE8VikpOSXUWVyFk592k77xPxhV8VJMTaMpMFEMSZ8749aMg/exec";
var token = null;
try { token = sessionStorage.getItem("wariyasu-admin-token") || null; } catch (e) { token = null; }
var idCounter = 0;
var agreementVersion = "v1";
var agreementUpdatedAt = "";
var dirty = false;
var TITLE_LABELS = [
  ["plan", "プランセクション"], ["types", "タイプセクション"],
  ["cars", "車種セクション"], ["user", "ユーザー名セクション"],
  ["duration", "料金プランセクション"], ["coverage", "補償オプションセクション"],
  ["options", "オプションセクション"],
  ["place", "受け渡し場所セクション"],
  ["custom", "追加項目セクション"]
];
var STATUS_LABELS = { available:"空車（受付中）", rented:"貸出中",
  maintenance:"整備中", hidden:"非表示" };

function $(id){ return document.getElementById(id); }
function setStatus(id, msg, isErr){
  var el = $(id); if (!el) return;
  el.textContent = msg || "";
  el.className = "status" + (msg ? (isErr ? " err" : " ok") : "");
}
function errText(err){ return String(err && err.message ? err.message : err); }
function newId(prefix){
  idCounter++;
  return prefix + "-" + Date.now().toString(36) + "-" + idCounter;
}

/* ---- ロード表示・トースト・未保存表示 ---- */
var loadingCount = 0;
function showLoading(text){
  loadingCount++;
  $("loadingText").textContent = text || "読み込んでいます…";
  $("loadingOverlay").hidden = false;
}
function hideLoading(){
  loadingCount = Math.max(0, loadingCount - 1);
  if (!loadingCount) $("loadingOverlay").hidden = true;
}
var toastTimer = null;
function toast(msg, isErr){
  var el = $("toast");
  el.textContent = msg;
  el.className = isErr ? "err" : "";
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ el.hidden = true; }, isErr ? 6000 : 3500);
}
function setDirty(on){
  dirty = !!on;
  var label = $("dirtyLabel");
  label.textContent = dirty ? "未保存の変更があります" : "変更はありません";
  label.className = "dirty" + (dirty ? " on" : "");
}
document.addEventListener("input", function(ev){
  if (!$("editPane").hidden && ev.target.closest("#editPane")) setDirty(true);
});
document.addEventListener("change", function(ev){
  if (!$("editPane").hidden && ev.target.closest("#editPane")) setDirty(true);
});
window.addEventListener("beforeunload", function(ev){
  if (dirty) { ev.preventDefault(); ev.returnValue = ""; }
});

/* ---- Apps Script API ---- */
function api(action, payload){
  var body = Object.assign({ action: action, token: token }, payload || {});
  return fetch(APPS_SCRIPT_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(body)
  }).then(function(res){
    return res.text().then(function(text){
      var data;
      try { data = JSON.parse(text); }
      catch (e) { throw new Error("サーバー応答を読めませんでした（Code.gs v0.24適用済みか確認してください）"); }
      if (!data || data.ok !== true) {
        throw new Error((data && data.error) || "操作に失敗しました");
      }
      return data;
    });
  });
}
function saveToken(t){
  token = t || null;
  try {
    if (token) sessionStorage.setItem("wariyasu-admin-token", token);
    else sessionStorage.removeItem("wariyasu-admin-token");
  } catch (e) {}
}

/* ---- 部品 ---- */
function makeInput(type, value, cls){
  var input = document.createElement(type === "textarea" ? "textarea" : "input");
  if (type !== "textarea") input.type = type;
  if (cls) input.className = cls;
  input.value = value == null ? "" : value;
  return input;
}
function field(labelText, input){
  var div = document.createElement("div");
  var label = document.createElement("label");
  label.textContent = labelText;
  div.appendChild(label);
  div.appendChild(input);
  return div;
}
function row2(a, b){
  var r = document.createElement("div"); r.className = "row";
  r.appendChild(a); r.appendChild(b); return r;
}
function card(title, itemId, canDelete){
  var box = document.createElement("div");
  box.className = "card";
  box.dataset.itemId = itemId;
  var head = document.createElement("div");
  head.className = "card-head";
  var b = document.createElement("b"); b.textContent = title;
  b.className = "card-title";
  var btns = document.createElement("div"); btns.className = "head-btns";
  var up = document.createElement("button");
  up.type = "button"; up.className = "move"; up.textContent = "↑";
  up.setAttribute("aria-label", "上へ移動");
  up.addEventListener("click", function(){
    var prev = box.previousElementSibling;
    if (prev) { box.parentNode.insertBefore(box, prev); setDirty(true); }
  });
  var down = document.createElement("button");
  down.type = "button"; down.className = "move"; down.textContent = "↓";
  down.setAttribute("aria-label", "下へ移動");
  down.addEventListener("click", function(){
    var next = box.nextElementSibling;
    if (next) { box.parentNode.insertBefore(next, box); setDirty(true); }
  });
  var del = document.createElement("button");
  del.type = "button"; del.className = "del"; del.textContent = "削除";
  del.addEventListener("click", function(){
    if (canDelete && canDelete() === false) return;
    box.parentNode.removeChild(box);
    setDirty(true);
    applyCarFilter();
  });
  btns.appendChild(up); btns.appendChild(down); btns.appendChild(del);
  head.appendChild(b); head.appendChild(btns);
  box.appendChild(head);
  return box;
}
function uploadImageFile(file, onDone, onError){
  var reader = new FileReader();
  reader.onload = function(){
    var img = new Image();
    img.onload = function(){
      var maxW = 1200;
      var scale = Math.min(1, maxW / img.naturalWidth);
      var canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      var dataUrl = canvas.toDataURL("image/jpeg", 0.82);
      showLoading("画像をアップロードしています…");
      api("upload", { dataUrl: dataUrl }).then(function(res){
        hideLoading(); onDone(res.url);
      }).catch(function(err){
        hideLoading(); onError(errText(err));
      });
    };
    img.onerror = function(){ onError("画像を読み込めませんでした"); };
    img.src = reader.result;
  };
  reader.onerror = function(){ onError("ファイルを読めませんでした"); };
  reader.readAsDataURL(file);
}

/* ---- 各カード ---- */
function planCard(key, plan){
  var box = document.createElement("div");
  box.className = "card";
  box.dataset.planKey = key;
  var head = document.createElement("div");
  head.className = "card-head";
  var b = document.createElement("b");
  b.textContent = key === "omakase" ? "おまかせプラン" : "指定車種プラン";
  head.appendChild(b);
  box.appendChild(head);
  var enWrap = document.createElement("label");
  enWrap.className = "check";
  var en = document.createElement("input");
  en.type = "checkbox"; en.className = "f-enabled";
  en.checked = plan.enabled !== false;
  var enText = document.createElement("span");
  enText.textContent = "このプランを有効にする";
  enWrap.appendChild(en); enWrap.appendChild(enText);
  box.appendChild(enWrap);
  box.appendChild(field("プラン名", makeInput("text", plan.label, "f-label")));
  box.appendChild(field("キャッチコピー", makeInput("text", plan.slogan, "f-slogan")));
  var desc = makeInput("textarea", plan.desc, "f-desc"); desc.rows = 2;
  box.appendChild(field("説明", desc));
  return box;
}
function pricingPlanCard(key, plan){
  var box = document.createElement("div");
  box.className = "card";
  box.dataset.pricingPlanKey = key;
  var head = document.createElement("div");
  head.className = "card-head";
  var b = document.createElement("b");
  b.textContent = key === "h24" ? "24時間プラン" : "日付指定プラン";
  head.appendChild(b);
  box.appendChild(head);
  var enWrap = document.createElement("label");
  enWrap.className = "check";
  var en = document.createElement("input");
  en.type = "checkbox"; en.className = "f-enabled";
  en.checked = plan.enabled !== false;
  var enText = document.createElement("span");
  enText.textContent = "この料金プランを有効にする";
  enWrap.appendChild(en); enWrap.appendChild(enText);
  box.appendChild(enWrap);
  box.appendChild(field("料金プラン名", makeInput("text", plan.label, "f-label")));
  var desc = makeInput("textarea", plan.desc, "f-desc"); desc.rows = 2;
  box.appendChild(field("説明", desc));
  if (key === "date") {
    var minIn = makeInput("number", plan.minDays == null ? 2 : plan.minDays, "f-min-days");
    minIn.min = "1"; minIn.max = "90"; minIn.step = "1";
    var maxIn = makeInput("number", plan.maxDays == null ? 14 : plan.maxDays, "f-max-days");
    maxIn.min = "1"; maxIn.max = "90"; maxIn.step = "1";
    box.appendChild(row2(
      field("プルダウンの最小日数（1〜90）", minIn),
      field("プルダウンの最大日数（最小〜90）", maxIn)));
  }
  return box;
}
function carCard(car){ return vehicleCard(car, "car"); }
function categoryCard(cat){ return vehicleCard(cat, "category"); }
function vehicleCard(car, kind){
  var isCat = kind === "category";
  var listId = isCat ? "categoriesList" : "carsList";
  var noun = isCat ? "タイプ" : "車種";
  var box = card(noun, car.id, function(){
    if ($(listId).children.length <= 1){
      alert(noun + "は最低1件必要です。最後の1件は削除できません。");
      return false;
    }
    return true;
  });
  box.dataset.kind = kind;
  /* クイック行：状態切替＋返却予定（保存で確定） */
  var status = document.createElement("select");
  status.className = "f-status";
  status.setAttribute("aria-label", noun + "の状態");
  Object.keys(STATUS_LABELS).forEach(function(key){
    var o = document.createElement("option");
    o.value = key; o.textContent = STATUS_LABELS[key];
    if (car.status === key) o.selected = true;
    status.appendChild(o);
  });
  var returnAt = makeInput("datetime-local", car.returnAt || "", "f-return-at");
  returnAt.setAttribute("aria-label", "返却予定日時");
  var clearBtn = document.createElement("button");
  clearBtn.type = "button"; clearBtn.className = "btn btn-sub clear-btn";
  clearBtn.textContent = "返却予定を消す";
  clearBtn.addEventListener("click", function(){
    returnAt.value = ""; setDirty(true);
  });
  var quick = document.createElement("div");
  quick.className = "quick-row";
  quick.appendChild(field("状態（クイック切替）", status));
  quick.appendChild(field("返却予定日時（貸出中のみ表示）", returnAt));
  quick.appendChild(clearBtn);
  box.appendChild(quick);
  var pill = document.createElement("span");
  function syncPill(){
    pill.className = "status-pill " + status.value;
    pill.textContent = STATUS_LABELS[status.value] || status.value;
    returnAt.disabled = status.value !== "rented";
  }
  status.addEventListener("change", function(){ syncPill(); applyCarFilter(); });
  syncPill();
  box.querySelector(".card-head").insertBefore(pill, box.querySelector(".head-btns"));

  var nameInput = makeInput("text", car.name, "f-name");
  var clsInput = makeInput("text", car.cls, "f-cls");
  function syncTitle(){
    box.querySelector(".card-title").textContent =
      noun + (nameInput.value ? "：" + nameInput.value : "");
    box.dataset.searchText = (nameInput.value + " " + clsInput.value).toLowerCase();
  }
  nameInput.addEventListener("input", syncTitle);
  clsInput.addEventListener("input", syncTitle);
  box.appendChild(row2(
    field(isCat ? "タイプ名（例: 普通車タイプ）" : "車種名", nameInput),
    field("クラス表示（例: " + (isCat ? "おまかせタイプ" : "お手軽クラス") + "）", clsInput)));
  syncTitle();
  box.appendChild(field("説明", makeInput("text", car.spec, "f-spec")));
  var imgList = document.createElement("div");
  imgList.className = "f-images";
  function addImageRow(url){
    if (imgList.children.length >= 8) return;
    var row = document.createElement("div");
    row.className = "img-row";
    var thumb = document.createElement("img");
    thumb.alt = "";
    thumb.loading = "eager";
    if (url) thumb.src = url; else thumb.style.display = "none";
    thumb.addEventListener("error", function(){ thumb.style.display = "none"; });
    var input = makeInput("text", url || "", "f-image-item");
    input.placeholder = "https://…（アップロードすると自動入力）";
    input.addEventListener("change", function(){
      if (input.value){ thumb.src = input.value; thumb.style.display = "block"; }
      else thumb.style.display = "none";
    });
    var delBtn = document.createElement("button");
    delBtn.type = "button"; delBtn.className = "del"; delBtn.textContent = "削除";
    delBtn.addEventListener("click", function(){
      imgList.removeChild(row); setDirty(true);
    });
    row.appendChild(thumb); row.appendChild(input); row.appendChild(delBtn);
    imgList.appendChild(row);
  }
  var initialImages = (car.images && car.images.length) ? car.images : (car.image ? [car.image] : []);
  initialImages.forEach(addImageRow);
  var imgLabel = document.createElement("label");
  imgLabel.textContent = noun + "画像（最大8枚・1枚目がメイン、空欄なら「画像なし」表示）";
  box.appendChild(imgLabel);
  box.appendChild(imgList);
  var fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/jpeg,image/png,image/webp";
  fileInput.style.display = "none";
  var uploadBtn = document.createElement("button");
  uploadBtn.type = "button"; uploadBtn.className = "btn btn-sub";
  uploadBtn.textContent = "画像をアップロードして追加";
  var addUrlBtn = document.createElement("button");
  addUrlBtn.type = "button"; addUrlBtn.className = "btn btn-sub";
  addUrlBtn.textContent = "URL欄を追加";
  addUrlBtn.addEventListener("click", function(){ addImageRow(""); });
  var uploadStatus = document.createElement("span");
  uploadStatus.className = "upload-status";
  uploadBtn.addEventListener("click", function(){ fileInput.click(); });
  fileInput.addEventListener("change", function(){
    var file = fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    uploadBtn.disabled = true;
    uploadStatus.textContent = "アップロード中…";
    uploadImageFile(file, function(url){
      uploadBtn.disabled = false;
      addImageRow(url);
      setDirty(true);
      uploadStatus.textContent = "追加しました。「保存して反映」を押すと公開ページに出ます。";
      toast("画像を追加しました（未保存）");
    }, function(msg){
      uploadBtn.disabled = false;
      uploadStatus.textContent = "アップロード失敗: " + msg;
      toast("アップロード失敗: " + msg, true);
    });
  });
  var uploadRow = document.createElement("div");
  uploadRow.className = "upload-row";
  uploadRow.appendChild(uploadBtn);
  uploadRow.appendChild(addUrlBtn);
  uploadRow.appendChild(uploadStatus);
  uploadRow.appendChild(fileInput);
  box.appendChild(uploadRow);
  box.appendChild(field("24時間料金（円）", makeInput("number", car.price24, "f-price24")));
  box.appendChild(row2(
    field("距離料金（円/km・返却時精算）", makeInput("number", car.distanceFee, "f-distance-fee")),
    field("距離乗り放題料金（円/日）", makeInput("number", car.unlimitedFee, "f-unlimited-fee"))));
  return box;
}
function coverageCard(cov){
  var box = card("補償オプション", cov.id, function(){
    if ($("coveragesList").children.length <= 1){
      alert("補償オプションは最低1件必要です。最後の1件は削除できません。");
      return false;
    }
    return true;
  });
  box.appendChild(row2(
    field("オプション名", makeInput("text", cov.label, "f-label")),
    field("1日料金（円）", makeInput("number", cov.feePerDay, "f-fee"))));
  box.appendChild(field("補足（ボタン下の小さい文字）", makeInput("text", cov.note, "f-note")));
  var desc = makeInput("textarea", cov.desc, "f-desc"); desc.rows = 2;
  box.appendChild(field("説明", desc));
  return box;
}
function optionCard(opt){
  var box = card("オプション", opt.id, null);
  var enWrap = document.createElement("label");
  enWrap.className = "check";
  var en = document.createElement("input");
  en.type = "checkbox"; en.className = "f-enabled";
  en.checked = opt.enabled !== false;
  var enText = document.createElement("span");
  enText.textContent = "このオプションを有効にする（無効は公開ページに表示されない）";
  enWrap.appendChild(en); enWrap.appendChild(enText);
  box.appendChild(enWrap);
  var feeType = document.createElement("select");
  feeType.className = "f-fee-type";
  [["flat","一律（期間によらず1回分）"],["perDay","1日あたり（日数分）"]]
  .forEach(function(pair){
    var o = document.createElement("option");
    o.value = pair[0]; o.textContent = pair[1];
    if ((opt.feeType || "flat") === pair[0]) o.selected = true;
    feeType.appendChild(o);
  });
  box.appendChild(row2(
    field("オプション名（例: タイヤ指定）", makeInput("text", opt.label, "f-label")),
    field("料金（円）", makeInput("number", opt.fee == null ? 0 : opt.fee, "f-fee"))));
  box.appendChild(field("料金の種類", feeType));
  var note = makeInput("textarea", opt.note, "f-note"); note.rows = 2;
  box.appendChild(field("説明・補足（公開ページに表示）", note));
  return box;
}
function placeCard(name){
  var box = card("受け渡し場所", newId("place"), function(){
    if ($("placesList").children.length <= 1){
      alert("受け渡し場所は最低1件必要です。最後の1件は削除できません。");
      return false;
    }
    return true;
  });
  var input = makeInput("text", name, "f-name");
  input.maxLength = 40;
  box.appendChild(field("場所名", input));
  return box;
}
function customFieldCard(f){
  var box = card("追加項目", f.id, null);
  box.appendChild(field("項目名", makeInput("text", f.label, "f-label")));
  var typeSel = document.createElement("select");
  typeSel.className = "f-type";
  [["select","選択項目（料金を加算できる）"],["date","日付項目"],["datetime","日時項目（30分単位）"]]
  .forEach(function(pair){
    var o = document.createElement("option");
    o.value = pair[0]; o.textContent = pair[1];
    if (f.type === pair[0]) o.selected = true;
    typeSel.appendChild(o);
  });
  var reqWrap = document.createElement("label");
  reqWrap.className = "check";
  var req = document.createElement("input");
  req.type = "checkbox"; req.className = "f-required";
  req.checked = f.required === true;
  var reqText = document.createElement("span");
  reqText.textContent = "必須項目にする";
  reqWrap.appendChild(req); reqWrap.appendChild(reqText);
  box.appendChild(row2(field("種類", typeSel), reqWrap));
  var optWrap = document.createElement("div");
  optWrap.className = "f-options-wrap";
  var optLabel = document.createElement("label");
  optLabel.textContent = "選択肢（名前／補足／追加料金 円）";
  optWrap.appendChild(optLabel);
  var optList = document.createElement("div");
  optList.className = "f-options";
  optWrap.appendChild(optList);
  function addOptionRow(opt){
    if (optList.children.length >= 10) return;
    var row = document.createElement("div");
    row.className = "opt-row";
    row.dataset.optionId = opt.id || newId("customopt");
    row.appendChild(makeInput("text", opt.label || "", "f-opt-label"));
    row.appendChild(makeInput("text", opt.note || "", "f-opt-note"));
    row.appendChild(makeInput("number", opt.fee == null ? 0 : opt.fee, "f-opt-fee"));
    var delBtn = document.createElement("button");
    delBtn.type = "button"; delBtn.className = "del"; delBtn.textContent = "削除";
    delBtn.addEventListener("click", function(){
      if (optList.children.length <= 1){
        alert("選択肢は最低1件必要です。");
        return;
      }
      optList.removeChild(row);
      setDirty(true);
    });
    row.appendChild(delBtn);
    optList.appendChild(row);
  }
  (f.options && f.options.length ? f.options : [{ label:"", note:"", fee:0 }])
    .forEach(addOptionRow);
  var addOptBtn = document.createElement("button");
  addOptBtn.type = "button"; addOptBtn.className = "btn btn-sub";
  addOptBtn.textContent = "選択肢を追加";
  addOptBtn.addEventListener("click", function(){ addOptionRow({}); setDirty(true); });
  optWrap.appendChild(addOptBtn);
  box.appendChild(optWrap);
  function syncType(){
    optWrap.style.display = typeSel.value === "select" ? "" : "none";
  }
  typeSel.addEventListener("change", syncType);
  syncType();
  return box;
}

/* ---- 車両検索・絞り込み（表示だけ。保存対象は全件） ---- */
function applyCarFilter(){
  var q = ($("carSearch").value || "").trim().toLowerCase();
  var st = $("carStatusFilter").value;
  [["categoriesList", "categoriesNoHit"], ["carsList", "carsNoHit"]].forEach(function(pair){
    var list = $(pair[0]);
    var visible = 0;
    for (var i = 0; i < list.children.length; i++) {
      var box = list.children[i];
      var statusEl = box.querySelector(".f-status");
      var okQ = !q || (box.dataset.searchText || "").indexOf(q) !== -1;
      var okS = !st || (statusEl && statusEl.value === st);
      box.style.display = (okQ && okS) ? "" : "none";
      if (okQ && okS) visible++;
    }
    $(pair[1]).hidden = visible !== 0;
  });
}

/* ---- 描画・収集 ---- */
function renderConfig(cfg){
  $("notice").value = cfg.notice || "";
  $("accepting").checked = cfg.accepting === true;
  $("heroImage").value = cfg.heroImage || "";
  var site = cfg.site || {};
  $("siteCatchcopy").value = site.catchcopy || "";
  $("siteHeroSub").value = site.heroSub || "";
  $("siteStoreHours").value = site.storeHours || "";
  $("siteStoreNote").value = site.storeNote || "";
  $("siteGuideText").value = site.guideText || "";
  $("siteFaqText").value = site.faqText || "";
  var plans = cfg.plans || {
    omakase: { enabled:true, label:"おまかせプラン",
      slogan:"車種がおまかせの代わりにワリヤス！", desc:"" },
    specified: { enabled:true, label:"指定車種プラン",
      slogan:"車種が選べるのにワリヤス！", desc:"" } };
  var plansList = $("plansList"); plansList.innerHTML = "";
  plansList.appendChild(planCard("omakase", plans.omakase || {}));
  plansList.appendChild(planCard("specified", plans.specified || {}));
  var pricingPlans = cfg.pricingPlans || {
    h24: { enabled:true, label:"24時間プラン",
      desc:"貸出時刻からちょうど24時間後が返却です。" },
    date: { enabled:true, label:"日付指定プラン",
      desc:"日数を選んで借りられます。返却は貸出と同じ時刻です。",
      minDays:2, maxDays:14 } };
  var pricingList = $("pricingPlansList"); pricingList.innerHTML = "";
  pricingList.appendChild(pricingPlanCard("h24", pricingPlans.h24 || {}));
  pricingList.appendChild(pricingPlanCard("date", pricingPlans.date || {}));
  var catList = $("categoriesList"); catList.innerHTML = "";
  (cfg.categories && cfg.categories.length ? cfg.categories : []).forEach(function(cat){
    catList.appendChild(categoryCard(cat));
  });
  var carsList = $("carsList"); carsList.innerHTML = "";
  cfg.cars.forEach(function(car){ carsList.appendChild(carCard(car)); });
  var covList = $("coveragesList"); covList.innerHTML = "";
  cfg.coverages.forEach(function(cov){ covList.appendChild(coverageCard(cov)); });
  var optionsList = $("optionsList"); optionsList.innerHTML = "";
  (cfg.options || []).forEach(function(opt){
    optionsList.appendChild(optionCard(opt));
  });
  var placesList = $("placesList"); placesList.innerHTML = "";
  cfg.places.forEach(function(place){ placesList.appendChild(placeCard(place)); });
  var customList = $("customFieldsList"); customList.innerHTML = "";
  (cfg.customFields || []).forEach(function(f){ customList.appendChild(customFieldCard(f)); });
  var titlesCard = $("titlesCard"); titlesCard.innerHTML = "";
  TITLE_LABELS.forEach(function(pair){
    var input = makeInput("text", (cfg.titles && cfg.titles[pair[0]]) || "",
      "f-title-" + pair[0]);
    titlesCard.appendChild(field(pair[1], input));
  });
  $("agreementTitle").value = cfg.agreement.title;
  $("agreementBody").value = cfg.agreement.body;
  agreementVersion = cfg.agreement.version || "v1";
  agreementUpdatedAt = cfg.agreement.updatedAt || "";
  $("agreementMeta").textContent = "現在のバージョン: " + agreementVersion +
    (agreementUpdatedAt ? "（更新: " + agreementUpdatedAt + "）" : "");
  applyCarFilter();
  setDirty(false);
}
function val(box, cls){
  var el = box.querySelector("." + cls);
  return el ? el.value : "";
}
function collect(listId, fn){
  var out = [];
  var list = $(listId);
  for (var i = 0; i < list.children.length; i++) out.push(fn(list.children[i]));
  return out;
}
function collectVehicles(listId){
  return collect(listId, function(box){
    var images = [];
    var items = box.querySelectorAll(".f-image-item");
    for (var i = 0; i < items.length; i++){
      if (items[i].value.trim()) images.push(items[i].value.trim());
    }
    return {
      id: box.dataset.itemId,
      name: val(box, "f-name"),
      cls: val(box, "f-cls"),
      spec: val(box, "f-spec"),
      price24: Number(val(box, "f-price24")),
      distanceFee: Number(val(box, "f-distance-fee")),
      unlimitedFee: Number(val(box, "f-unlimited-fee")),
      status: val(box, "f-status"),
      returnAt: val(box, "f-status") === "rented" ? val(box, "f-return-at") : "",
      image: images[0] || "",
      images: images
    };
  });
}
function collectConfig(){
  var titles = {};
  TITLE_LABELS.forEach(function(pair){
    titles[pair[0]] = val($("titlesCard"), "f-title-" + pair[0]);
  });
  return {
    notice: $("notice").value,
    accepting: $("accepting").checked,
    heroImage: $("heroImage").value,
    site: {
      catchcopy: $("siteCatchcopy").value,
      heroSub: $("siteHeroSub").value,
      storeHours: $("siteStoreHours").value,
      storeNote: $("siteStoreNote").value,
      guideText: $("siteGuideText").value,
      faqText: $("siteFaqText").value
    },
    plans: (function(){
      var out = {};
      var list = $("plansList");
      for (var i = 0; i < list.children.length; i++) {
        var box = list.children[i];
        out[box.dataset.planKey] = {
          enabled: box.querySelector(".f-enabled").checked,
          label: val(box, "f-label"),
          slogan: val(box, "f-slogan"),
          desc: val(box, "f-desc")
        };
      }
      return out;
    })(),
    pricingPlans: (function(){
      var out = {};
      var list = $("pricingPlansList");
      for (var i = 0; i < list.children.length; i++) {
        var box = list.children[i];
        var key = box.dataset.pricingPlanKey;
        out[key] = {
          enabled: box.querySelector(".f-enabled").checked,
          label: val(box, "f-label"),
          desc: val(box, "f-desc")
        };
        if (key === "date") {
          out[key].minDays = Number(val(box, "f-min-days"));
          out[key].maxDays = Number(val(box, "f-max-days"));
        }
      }
      return out;
    })(),
    categories: collectVehicles("categoriesList"),
    cars: collectVehicles("carsList"),
    coverages: collect("coveragesList", function(box){
      return {
        id: box.dataset.itemId,
        label: val(box, "f-label"),
        feePerDay: Number(val(box, "f-fee")),
        note: val(box, "f-note"),
        desc: val(box, "f-desc")
      };
    }),
    options: collect("optionsList", function(box){
      return {
        id: box.dataset.itemId,
        label: val(box, "f-label"),
        note: val(box, "f-note"),
        fee: Number(val(box, "f-fee")),
        feeType: val(box, "f-fee-type"),
        enabled: box.querySelector(".f-enabled").checked
      };
    }),
    places: collect("placesList", function(box){ return val(box, "f-name"); }),
    customFields: collect("customFieldsList", function(box){
      var type = val(box, "f-type");
      var options = [];
      if (type === "select") {
        var rows = box.querySelectorAll(".opt-row");
        for (var i = 0; i < rows.length; i++) {
          options.push({
            id: rows[i].dataset.optionId,
            label: val(rows[i], "f-opt-label"),
            note: val(rows[i], "f-opt-note"),
            fee: Number(val(rows[i], "f-opt-fee"))
          });
        }
      }
      return {
        id: box.dataset.itemId,
        label: val(box, "f-label"),
        type: type,
        required: box.querySelector(".f-required").checked,
        options: options
      };
    }),
    titles: titles,
    agreement: {
      title: $("agreementTitle").value,
      body: $("agreementBody").value,
      version: agreementVersion,
      updatedAt: agreementUpdatedAt
    }
  };
}

/* ---- ログイン・読み込み・保存 ---- */
function enterEdit(){
  $("loginPane").hidden = true;
  $("skeletonPane").hidden = false;
  $("editPane").hidden = true;
  $("saveBar").hidden = true;
  showLoading("設定を読み込んでいます…");
  return api("load").then(function(res){
    renderConfig(res.config);
    $("skeletonPane").hidden = true;
    $("editPane").hidden = false;
    $("saveBar").hidden = false;
    setStatus("saveStatus", "読み込みました。", false);
  }).catch(function(err){
    $("skeletonPane").hidden = true;
    throw err;
  }).finally(hideLoading);
}
function toLogin(msg){
  saveToken(null);
  setDirty(false);
  $("editPane").hidden = true;
  $("saveBar").hidden = true;
  $("skeletonPane").hidden = true;
  $("loginPane").hidden = false;
  $("adminPassword").value = "";
  if (msg) setStatus("loginStatus", msg, false);
}
$("loginBtn").addEventListener("click", function(){
  var btn = $("loginBtn");
  btn.disabled = true;
  setStatus("loginStatus", "", false);
  showLoading("ログインしています…");
  api("login", { id: $("adminId").value, password: $("adminPassword").value })
    .then(function(res){
      saveToken(res.token);
      hideLoading();
      return enterEdit();
    })
    .then(function(){ toast("ログインしました"); })
    .catch(function(err){
      hideLoading();
      setStatus("loginStatus", errText(err), true);
      toast(errText(err), true);
    })
    .finally(function(){ btn.disabled = false; });
});
$("adminPassword").addEventListener("keydown", function(e){
  if (e.key === "Enter") $("loginBtn").click();
});
$("logoutBtn").addEventListener("click", function(){
  if (dirty && !confirm("未保存の変更があります。ログアウトしますか？")) return;
  showLoading("ログアウトしています…");
  api("logout").catch(function(){}).finally(function(){
    hideLoading();
    toLogin("ログアウトしました。");
  });
});
$("reloadBtn").addEventListener("click", function(){
  if (dirty && !confirm("未保存の変更は消えます。再読み込みしますか？")) return;
  enterEdit().then(function(){ toast("再読み込みしました"); })
    .catch(function(err){
      toast("読み込み失敗: " + errText(err), true);
      if (/セッション/.test(errText(err))) toLogin(errText(err));
    });
});
$("saveBtn").addEventListener("click", function(){
  var btn = $("saveBtn");
  btn.disabled = true;
  showLoading("保存しています…");
  api("save", { config: collectConfig() }).then(function(res){
    renderConfig(res.config);
    setStatus("saveStatus", "保存しました。公開ページへ反映されます。", false);
    toast("保存しました。公開ページへ反映されます");
  }).catch(function(err){
    setStatus("saveStatus", "保存失敗: " + errText(err), true);
    toast("保存失敗: " + errText(err), true);
    if (/セッション/.test(errText(err))) toLogin(errText(err));
  }).finally(function(){
    hideLoading();
    btn.disabled = false;
  });
});
$("regenBtn").addEventListener("click", function(){
  if (!confirm("管理者ID・パスワードを新しく生成します。今のID・パスワードは使えなくなります。続けますか？")) return;
  var btn = $("regenBtn");
  btn.disabled = true;
  showLoading("新しいID・パスワードを生成しています…");
  api("regenerate", { currentPassword: $("currentPassword").value }).then(function(res){
    saveToken(res.token);
    $("currentPassword").value = "";
    setStatus("regenStatus",
      "新しい管理者ID: " + res.id + " / パスワード: " + res.password +
      "（この表示は一度だけです。控えてください）", false);
    toast("新しいID・パスワードを生成しました");
  }).catch(function(err){
    setStatus("regenStatus", errText(err), true);
    toast(errText(err), true);
  }).finally(function(){
    hideLoading();
    btn.disabled = false;
  });
});
$("resetBtn").addEventListener("click", function(){
  if (!confirm("すべての設定を仮設定の初期値に戻します。続けますか？")) return;
  var btn = $("resetBtn");
  btn.disabled = true;
  showLoading("リセットしています…");
  api("reset").then(function(res){
    renderConfig(res.config);
    setStatus("resetStatus", "初期値に戻しました（受付OFF・仮設定）。", false);
    toast("初期値に戻しました");
  }).catch(function(err){
    setStatus("resetStatus", errText(err), true);
    toast(errText(err), true);
  }).finally(function(){
    hideLoading();
    btn.disabled = false;
  });
});

/* ---- 追加ボタン・検索 ---- */
$("addCategoryBtn").addEventListener("click", function(){
  $("categoriesList").appendChild(categoryCard({
    id: newId("category"), cls: "おまかせタイプ", name: "", spec: "",
    price24: 60000, distanceFee: 250, unlimitedFee: 12000,
    status: "available", returnAt: "", image: "", images: []
  }));
  setDirty(true); applyCarFilter();
});
$("addCarBtn").addEventListener("click", function(){
  $("carsList").appendChild(carCard({
    id: newId("car"), cls: "", name: "", spec: "",
    price24: 80000, distanceFee: 300, unlimitedFee: 15000,
    status: "available", returnAt: "", image: "", images: []
  }));
  setDirty(true); applyCarFilter();
});
$("addCoverageBtn").addEventListener("click", function(){
  $("coveragesList").appendChild(coverageCard({
    id: newId("coverage"), label: "", feePerDay: 0, note: "", desc: ""
  }));
  setDirty(true);
});
$("addOptionBtn").addEventListener("click", function(){
  if ($("optionsList").children.length >= 20){
    alert("オプションは最大20件までです。");
    return;
  }
  $("optionsList").appendChild(optionCard({
    id: newId("option"), label: "", note: "", fee: 0, feeType: "flat", enabled: true
  }));
  setDirty(true);
});
$("addPlaceBtn").addEventListener("click", function(){
  $("placesList").appendChild(placeCard(""));
  setDirty(true);
});
function addCustomField(type){
  if ($("customFieldsList").children.length >= 10){
    alert("追加項目は最大10件までです。");
    return;
  }
  var defaults = {
    select: { label:"オプション", options:[
      { id:newId("customopt"), label:"なし", note:"", fee:0 },
      { id:newId("customopt"), label:"付ける", note:"", fee:0 } ] },
    date: { label:"希望日", options:[] },
    datetime: { label:"希望日時", options:[] }
  };
  var d = defaults[type];
  $("customFieldsList").appendChild(customFieldCard({
    id: newId("custom"), label: d.label, type: type,
    required: false, options: d.options
  }));
  setDirty(true);
}
$("addCustomSelectBtn").addEventListener("click", function(){ addCustomField("select"); });
$("addCustomDateBtn").addEventListener("click", function(){ addCustomField("date"); });
$("addCustomDatetimeBtn").addEventListener("click", function(){ addCustomField("datetime"); });
$("carSearch").addEventListener("input", applyCarFilter);
$("carStatusFilter").addEventListener("change", applyCarFilter);

/* ---- 初期化 ---- */
$("oldAdminLink").href = APPS_SCRIPT_ENDPOINT + "?action=admin";
if (token) {
  enterEdit().catch(function(){
    toLogin("セッションが切れました。もう一度ログインしてください");
  });
}
