const STORAGE_KEY = "zeroClassroomGame";

const defaultState = {
  clues: {
    floor4: false,
    room0: false,
    student13: false,
    rememberSelf: false
  },
  archiveUnlocked: false,
  chosenEnding: ""
};

const clueMeta = {
  floor4: "樓層線索：4樓",
  room0: "教室線索：0號教室",
  student13: "人數線索：第13名學生",
  rememberSelf: "隱藏線索：我記得自己"
};

function getState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(defaultState);
  try {
    const data = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...data,
      clues: {
        ...structuredClone(defaultState).clues,
        ...(data.clues || {})
      }
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function collectClue(clueKey) {
  const state = getState();
  if (!state.clues[clueKey]) {
    state.clues[clueKey] = true;
    saveState(state);
    alert(`已取得線索：${clueMeta[clueKey]}`);
  } else {
    alert("這條線索你已經記下了。");
  }
  updateAllProgressDisplays();
  refreshArchiveUI();
  refreshEndingUI();
}

function resetGame() {
  if (!confirm("確定要重置所有遊戲進度嗎？")) return;
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}

function coreClueCount(state) {
  let count = 0;
  if (state.clues.room0) count++;
  if (state.clues.floor4) count++;
  if (state.clues.student13) count++;
  return count;
}

function hasAllCoreClues(state) {
  return state.clues.room0 && state.clues.floor4 && state.clues.student13;
}

function updateAllProgressDisplays() {
  const state = getState();
  const count = coreClueCount(state);

  const progressText = document.getElementById("progressText");
  const progressFill = document.getElementById("progressFill");
  const clueList = document.getElementById("clueList");
  const progressMini = document.getElementById("progressMini");

  if (progressText) progressText.textContent = `已找到線索：${count} / 3`;
  if (progressFill) progressFill.style.width = `${(count / 3) * 100}%`;

  if (clueList) {
    clueList.innerHTML = "";
    const entries = [
      state.clues.room0 ? "✔ 教室編號已取得" : "✘ 尚未找到教室編號",
      state.clues.floor4 ? "✔ 樓層線索已取得" : "✘ 尚未找到樓層線索",
      state.clues.student13 ? "✔ 學生人數已取得" : "✘ 尚未找到學生人數線索",
      state.clues.rememberSelf ? "✔ 已取得隱藏線索" : "✘ 尚未取得隱藏線索"
    ];
    entries.forEach(text => {
      const li = document.createElement("li");
      li.textContent = text;
      clueList.appendChild(li);
    });
  }

  if (progressMini) {
    progressMini.textContent = `核心線索 ${count}/3`;
  }
}

function setupClueButtons() {
  document.querySelectorAll("[data-clue]").forEach(btn => {
    btn.addEventListener("click", () => {
      const clue = btn.getAttribute("data-clue");
      collectClue(clue);
    });
  });
}

function setupResetButton() {
  const btn = document.getElementById("resetGameBtn");
  if (btn) btn.addEventListener("click", resetGame);
}

function setupNewsPage() {
  const btn = document.getElementById("openFloorNotice");
  const box = document.getElementById("floorNoticeBox");
  if (btn && box) {
    btn.addEventListener("click", () => {
      box.style.display = "block";
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

function setupMapPage() {
  const floorButtons = document.querySelectorAll(".floor-btn");
  const floorPanels = document.querySelectorAll(".floor-panel");
  const secretRoomBtn = document.getElementById("secretRoomBtn");
  const room0Box = document.getElementById("room0Box");

  floorButtons.forEach(button => {
    button.addEventListener("click", () => {
      floorButtons.forEach(b => b.classList.remove("active"));
      floorPanels.forEach(p => p.classList.remove("active"));
      button.classList.add("active");
      const target = button.dataset.floorTarget;
      const panel = document.getElementById(target);
      if (panel) panel.classList.add("active");
    });
  });

  if (secretRoomBtn && room0Box) {
    secretRoomBtn.addEventListener("click", () => {
      room0Box.style.display = "block";
      room0Box.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

function setupFacultyPage() {
  const btn = document.getElementById("openProfessorFile");
  const box = document.getElementById("professorFileBox");
  if (btn && box) {
    btn.addEventListener("click", () => {
      box.style.display = "block";
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

function setupArchiveSearch() {
  const searchInput = document.getElementById("archiveSearchInput");
  const searchBtn = document.getElementById("archiveSearchBtn");
  const resultBox = document.getElementById("archiveSearchResult");

  if (!searchInput || !searchBtn || !resultBox) return;

  const searchData = {
    "零號教室": "查詢結果：無正式教室建檔。備註紀錄顯示：該空間與舊教學大樓相關。",
    "0": "查詢結果：未標示空間，疑似為未公開教室編號。",
    "周啟文": "查詢結果：心理學系教授，研究主題涉及創傷記憶與群體心理。",
    "蘇婉寧": "查詢結果：心理學系舊生，檔案狀態異常，部分資料遭到封存。",
    "第十三名學生": "查詢結果：查無正式學籍。附註：觀察名單中存在異常編號。",
    "13": "查詢結果：部分計畫紀錄提到第13名觀察對象。"
  };

  searchBtn.addEventListener("click", () => {
    const key = searchInput.value.trim();
    if (!key) {
      resultBox.textContent = "請先輸入關鍵字。";
      return;
    }
    resultBox.textContent = searchData[key] || "查無相關資料。";
  });
}

function refreshArchiveUI() {
  const state = getState();

  const clueStatus = document.getElementById("archiveClueStatus");
  if (clueStatus) {
    clueStatus.innerHTML = `
      <div>${state.clues.room0 ? "✔" : "✘"} 教室編號</div>
      <div>${state.clues.floor4 ? "✔" : "✘"} 樓層</div>
      <div>${state.clues.student13 ? "✔" : "✘"} 學生人數</div>
      <div class="mt16">若三條都找到，正確密碼應為：<strong>0 + 4 + 13</strong></div>
    `;
  }

  const dossierBox = document.getElementById("dossierBox");
  if (dossierBox) {
    dossierBox.style.display = state.archiveUnlocked ? "block" : "none";
  }
}

function setupArchivePassword() {
  const form = document.getElementById("archivePasswordForm");
  const input = document.getElementById("archivePasswordInput");
  const msg = document.getElementById("archivePasswordMsg");

  if (!form || !input || !msg) return;

  form.addEventListener("submit", e => {
    e.preventDefault();
    const state = getState();
    const pwd = input.value.trim();

    if (!hasAllCoreClues(state)) {
      msg.textContent = "你尚未取得全部核心線索。";
      msg.className = "form-msg error";
      return;
    }

    if (pwd === "0413") {
      state.archiveUnlocked = true;
      saveState(state);
      msg.textContent = "解鎖成功，封存檔案已開啟。";
      msg.className = "form-msg success";
      refreshArchiveUI();
    } else {
      msg.textContent = "密碼錯誤。";
      msg.className = "form-msg error";
    }
  });
}

function getEndingText(type) {
  if (type === "truth") {
    return `
      <h3>結局一：公開真相</h3>
      <p>
        你將所有封存檔案上傳至網路。二十四年前的實驗真相終於曝光，
        校方刪改資料與非法研究的紀錄被全面追查。
      </p>
      <p>
        南陵大學被迫面對那間從未承認存在的零號教室。
        舊教學大樓最終封閉拆除，而那名不存在的第13名學生，
        也在所有檔案恢復後，第一次被世界承認曾經存在。
      </p>
      <p class="hint">真相結局：被抹去的人，重新留下名字。</p>
    `;
  }

  if (type === "memory") {
    return `
      <h3>結局二：保留記憶</h3>
      <p>
        你沒有公開任何資料。你關閉了封存頁面，也關上了那扇門。
        零號教室依然存在於校園深處，像一個被遺忘的夢。
      </p>
      <p>
        真相沒有被揭開，但那些被困在記憶裡的人，也沒有完全消失。
        每逢雨夜，仍會有人看見四樓盡頭那扇不存在的門。
      </p>
      <p class="hint">記憶結局：有些真相沒有被說出，卻仍被某些人記得。</p>
    `;
  }

  if (type === "self") {
    return `
      <h3>隱藏結局：第零人</h3>
      <p>
        你拒絕公開，也拒絕沉默。你選擇把所有記憶保留下來，
        但不再讓它們定義你是誰。
      </p>
      <p>
        你將零號教室改寫成一個只屬於自己的記憶檔案館。
        從此之後，進入那扇門的人不再被奪走身分，
        而是有機會找回他們曾失去的部分。
      </p>
      <p class="hint">隱藏結局：你不是第13人，你是第零人。</p>
    `;
  }

  return "尚未選擇結局。";
}

function refreshEndingUI() {
  const state = getState();

  const lockedBox = document.getElementById("endingLockedBox");
  const content = document.getElementById("endingContent");
  const hiddenOption = document.getElementById("hiddenEndingOption");
  const resultText = document.getElementById("endingResultText");

  if (!lockedBox || !content) return;

  if (!state.archiveUnlocked) {
    lockedBox.style.display = "block";
    content.style.display = "none";
    return;
  }

  lockedBox.style.display = "none";
  content.style.display = "block";

  if (hiddenOption) {
    if (state.clues.rememberSelf) {
      hiddenOption.classList.remove("hidden");
    } else {
      hiddenOption.classList.add("hidden");
    }
  }

  if (resultText) {
    resultText.innerHTML = state.chosenEnding
      ? getEndingText(state.chosenEnding)
      : "尚未選擇結局。";
  }
}

function setupEndingButtons() {
  document.querySelectorAll("[data-ending]").forEach(btn => {
    btn.addEventListener("click", () => {
      const state = getState();
      state.chosenEnding = btn.getAttribute("data-ending");
      saveState(state);
      refreshEndingUI();
      document.getElementById("endingResultBox")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupClueButtons();
  setupResetButton();
  setupNewsPage();
  setupMapPage();
  setupFacultyPage();
  setupArchiveSearch();
  setupArchivePassword();
  setupEndingButtons();
  updateAllProgressDisplays();
  refreshArchiveUI();
  refreshEndingUI();
});