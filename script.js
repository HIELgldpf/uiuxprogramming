const tabs = document.querySelectorAll(".speedrun-tab");
const panels = document.querySelectorAll(".tab-panel");

const speedrunType = document.querySelector("#speedrun-type");
const speedrunDescription = document.querySelector("#speedrun-description");
const minecraftVersion = document.querySelector("#minecraft-version");
const experienceInput = document.querySelector("#experience");

const flowStart = document.querySelector("#flow-start");
const flowSelect = document.querySelector("#flow-select");
const flowConfirm = document.querySelector("#flow-confirm");
const flowComplete = document.querySelector("#flow-complete");
const flowError = document.querySelector("#flow-error");

const savePlanButton = document.querySelector("#save-plan-button");
const savePlanMessage = document.querySelector("#save-plan-message");
const planList = document.querySelector("#plan-list");
const planCount = document.querySelector("#plan-count");
const planEmpty = document.querySelector("#plan-empty");
const planNoResults = document.querySelector("#plan-no-results");
const planMessage = document.querySelector("#plan-message");
const planFilterButtons = document.querySelectorAll(".plan-filter");

const navToggle = document.querySelector("#nav-toggle");
const sideNav = document.querySelector("#side-nav");
const navLinks = document.querySelectorAll("#side-nav a");

const typeNames = {
    "rsg-any": "RSG Any%",
    "ssg-any": "SSG Any%",
    "ssg-inventory": "SSG Full Inventory",
    "ssg-wool": "SSG All Wool",
    "rsg-advancements": "RSG All Advancements"
};

const versionOptions = {
    "rsg-any": ["1.16.1"],
    "ssg-any": ["1.16.1", "1.16.4", "1.21.1"],
    "ssg-inventory": ["1.16.1", "1.21.10", "26.1"],
    "ssg-wool": ["1.16.1"],
    "rsg-advancements": ["1.16.1", "1.21.1"]
};

const descriptions = {
    "rsg-any": "무작위 시드에서 엔더 드래곤을 처치하고 엔딩 크레딧을 띄우는 종목입니다.",
    "ssg-any": "정해진 시드에서 엔더 드래곤을 처치하고 엔딩 크레딧을 띄우는 종목입니다.",
    "ssg-inventory": "정해진 시드에서 인벤토리를 빠르게 채우는 종목입니다.",
    "ssg-wool": "정해진 시드에서 모든 색상의 양털을 모으는 종목입니다.",
    "rsg-advancements": "무작위 시드에서 모든 발전 과제를 달성하는 종목입니다."
};

const experienceNames = {
    beginner: "처음 시작함",
    practice: "기본적인 플레이 경험이 있음"
};

const STORAGE_KEY = "minecraftSpeedrunPracticePlans";
const DRAFT_STORAGE_KEY = "minecraftSpeedrunPracticeDraft";

let currentPlanFilter = "all";
let isRestoringPracticeDraft = false;

// ======================================
// 내비게이션 기능
// ======================================

// 현재 주소의 해시를 기준으로 메뉴 표시
function updateCurrentNav() {
    let currentHash = window.location.hash;

    if (!currentHash) {
        currentHash = "#about";
    }

    navLinks.forEach(function (link) {
        if (link.getAttribute("href") === currentHash) {
            link.classList.add("current");
            link.setAttribute("aria-current", "location");
        } else {
            link.classList.remove("current");
            link.removeAttribute("aria-current");
        }
    });
}

// 모바일 메뉴 열기 및 닫기
function updateNavForViewport() {
    const isMobile = window.innerWidth <= 650;

    if (isMobile) {
        sideNav.classList.remove("is-open");
        sideNav.hidden = true;
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.textContent = "목차 열기";
    } else {
        sideNav.classList.remove("is-open");
        sideNav.hidden = false;
        navToggle.setAttribute("aria-expanded", "true");
        navToggle.textContent = "목차 닫기";
    }
}

navToggle.addEventListener("click", function () {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";

    sideNav.hidden = isOpen;
    sideNav.classList.toggle("is-open", !isOpen);

    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.textContent = isOpen ? "목차 열기" : "목차 닫기";
});

// 메뉴를 선택하면 현재 위치를 갱신하고 모바일 메뉴 닫기
navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        updateCurrentNav();

        if (window.innerWidth <= 650) {
            sideNav.classList.remove("is-open");
            sideNav.hidden = true;
            navToggle.setAttribute("aria-expanded", "false");
            navToggle.textContent = "목차 열기";
        }
    });
});

// 브라우저 뒤로 가기, 앞으로 가기, 해시 변경 처리
window.addEventListener("hashchange", updateCurrentNav);
window.addEventListener("resize", updateNavForViewport);

updateCurrentNav();
updateNavForViewport();

// ======================================
// 저장된 계획 불러오기 및 저장
// ======================================

function loadPlans() {
    try {
        const savedPlans = localStorage.getItem(STORAGE_KEY);

        if (!savedPlans) {
            return [];
        }

        const plans = JSON.parse(savedPlans);

        if (!Array.isArray(plans)) {
            return [];
        }

        return plans.filter(function (plan) {
            return plan &&
                typeof plan.id === "string" &&
                typeNames[plan.type] &&
                typeof plan.version === "string" &&
                (versionOptions[plan.type] || []).includes(plan.version) &&
                experienceNames[plan.experience];
        });
    } catch (error) {
        return [];
    }
}

let practicePlans = loadPlans();

// 저장된 계획을 브라우저에 기록
function savePlans() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(practicePlans));
        return true;
    } catch (error) {
        return false;
    }
}

// ======================================
// 탭 전환
// ======================================

function selectTab(selectedTab, moveFocus) {
    const selectedName = selectedTab.dataset.tab;

    tabs.forEach(function (item) {
        const isSelected = item === selectedTab;

        item.classList.toggle("active", isSelected);
        item.setAttribute("aria-selected", String(isSelected));
        item.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach(function (panel) {
        panel.hidden = panel.id !== "panel-" + selectedName;
    });

    if (moveFocus) {
        selectedTab.focus();
    }
}

tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
        selectTab(tab, false);
    });

    tab.addEventListener("keydown", function (event) {
        let nextIndex = index;

        if (event.key === "ArrowRight") {
            nextIndex = (index + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
            nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = tabs.length - 1;
        } else {
            return;
        }

        event.preventDefault();
        selectTab(tabs[nextIndex], true);
    });
});

// ======================================
// 스피드런 진행 과정 아코디언
// ======================================

const flowAccordion = document.querySelector("#speedrun-flow-accordion");

// 공통 상태 변경 함수: 버튼의 상태와 연결된 패널을 함께 갱신
function setAccordionState(button, isExpanded) {
    const panelId = button.getAttribute("aria-controls");
    const panel = document.getElementById(panelId);

    if (!panel) {
        return;
    }

    button.setAttribute("aria-expanded", String(isExpanded));
    const stateLabel = button.querySelector(".accordion-state");
    if (stateLabel) {
        stateLabel.textContent = isExpanded ? "접기" : "펼치기";
    }
    panel.hidden = !isExpanded;
    button.closest(".accordion-item").classList.toggle("is-expanded", isExpanded);
}

// 이벤트 위임으로 여러 아코디언 항목에 같은 동작을 재사용
flowAccordion.addEventListener("click", function (event) {
    const button = event.target.closest(".accordion-trigger");

    if (!button || !flowAccordion.contains(button)) {
        return;
    }

    const isExpanded = button.getAttribute("aria-expanded") === "true";
    setAccordionState(button, !isExpanded);
});

// ======================================
// 연습 준비 기능
// ======================================

// 버전 선택 목록 변경
function updateVersions() {
    const versions = versionOptions[speedrunType.value] || [];

    minecraftVersion.innerHTML = "";

    const firstOption = document.createElement("option");
    firstOption.value = "";
    firstOption.textContent = versions.length
        ? "버전을 선택하세요"
        : "먼저 종목을 선택하세요";
    firstOption.disabled = true;
    firstOption.selected = true;

    minecraftVersion.appendChild(firstOption);

    versions.forEach(function (version) {
        const option = document.createElement("option");
        option.value = version;
        option.textContent = version;
        minecraftVersion.appendChild(option);
    });

    minecraftVersion.disabled = versions.length === 0;
}

// 종목 선택 변경
speedrunType.addEventListener("change", function () {
    updateVersions();

    speedrunDescription.textContent =
        descriptions[speedrunType.value] || "스피드런 종목을 선택해 주세요.";

    flowError.textContent = "";
    savePracticeDraft();
});

// 이용 흐름 화면 전환
function showFlowStep(step) {
    flowStart.hidden = step !== "start";
    flowSelect.hidden = step !== "select";
    flowConfirm.hidden = step !== "confirm";
    flowComplete.hidden = step !== "complete";

    savePracticeDraft();
}

// 임시 연습 계획 저장
function savePracticeDraft() {
    if (isRestoringPracticeDraft) {
        return;
    }

    let currentStep = "start";

    if (!flowSelect.hidden) {
        currentStep = "select";
    } else if (!flowConfirm.hidden) {
        currentStep = "confirm";
    } else if (!flowComplete.hidden) {
        currentStep = "complete";
    }

    if (currentStep === "start") {
        clearPracticeDraft();
        return;
    }

    const draft = {
        step: currentStep,
        type: speedrunType.value,
        version: minecraftVersion.value,
        experience: experienceInput.value,
        confirmType: document.querySelector("#confirm-type").textContent,
        confirmVersion: document.querySelector("#confirm-version").textContent,
        confirmExperience: document.querySelector("#confirm-experience").textContent,
        completeResult: document.querySelector("#complete-result").textContent,
        completeGuide: document.querySelector("#complete-guide").textContent
    };

    try {
        sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch (error) {
        // 임시 저장을 사용할 수 없는 경우에도 연습 기능은 계속 이용
    }
}

// 임시 연습 계획 삭제
function clearPracticeDraft() {
    try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (error) {
        // 저장 공간에 접근할 수 없는 경우 무시
    }
}

// 새로고침 후 임시 연습 계획 복원
function restorePracticeDraft() {
    let savedDraft;

    try {
        const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);

        if (!saved) {
            return;
        }

        savedDraft = JSON.parse(saved);
    } catch (error) {
        clearPracticeDraft();
        return;
    }

    if (!savedDraft ||
        !["select", "confirm", "complete"].includes(savedDraft.step)) {
        clearPracticeDraft();
        return;
    }

    isRestoringPracticeDraft = true;

    speedrunType.value = typeNames[savedDraft.type] ? savedDraft.type : "";
    updateVersions();

    const availableVersions = versionOptions[speedrunType.value] || [];
    minecraftVersion.value = availableVersions.includes(savedDraft.version)
        ? savedDraft.version
        : "";

    experienceInput.value = experienceNames[savedDraft.experience]
        ? savedDraft.experience
        : "";

    speedrunDescription.textContent =
        descriptions[speedrunType.value] || "스피드런 종목을 선택해 주세요.";

    document.querySelector("#confirm-type").textContent =
        typeof savedDraft.confirmType === "string" ? savedDraft.confirmType : "";

    document.querySelector("#confirm-version").textContent =
        typeof savedDraft.confirmVersion === "string" ? savedDraft.confirmVersion : "";

    document.querySelector("#confirm-experience").textContent =
        typeof savedDraft.confirmExperience === "string" ? savedDraft.confirmExperience : "";

    document.querySelector("#complete-result").textContent =
        typeof savedDraft.completeResult === "string" ? savedDraft.completeResult : "";

    document.querySelector("#complete-guide").textContent =
        typeof savedDraft.completeGuide === "string" ? savedDraft.completeGuide : "";

    let restoredStep = savedDraft.step;

    if (restoredStep !== "select" &&
        (!speedrunType.value || !minecraftVersion.value || !experienceInput.value)) {
        restoredStep = "select";
    }

    showFlowStep(restoredStep);
    isRestoringPracticeDraft = false;
}

// 버전 및 숙련도 선택 변경 시 임시 저장
minecraftVersion.addEventListener("change", savePracticeDraft);
experienceInput.addEventListener("change", savePracticeDraft);

// 연습 시작
document.querySelector("#flow-start-button").addEventListener("click", function () {
    showFlowStep("select");
    speedrunType.focus();
});

// 처음으로
document.querySelector("#flow-cancel-button").addEventListener("click", function () {
    speedrunType.value = "";
    updateVersions();

    experienceInput.value = "";
    speedrunDescription.textContent = "스피드런 종목을 선택해 주세요.";
    flowError.textContent = "";

    showFlowStep("start");
    document.querySelector("#flow-start-button").focus();
});

// 선택 확인
document.querySelector("#flow-next-button").addEventListener("click", function () {
    const type = speedrunType.value;
    const version = minecraftVersion.value;
    const experience = experienceInput.value;

    if (type === "" || version === "" || experience === "") {
        flowError.textContent = "종목, 버전, 숙련도를 모두 선택해 주세요.";

        if (type === "") {
            speedrunType.focus();
        } else if (version === "") {
            minecraftVersion.focus();
        } else {
            experienceInput.focus();
        }

        return;
    }

    document.querySelector("#confirm-type").textContent =
        "선택한 종목: " + typeNames[type];

    document.querySelector("#confirm-experience").textContent =
        "현재 숙련도: " + experienceNames[experience];

    document.querySelector("#confirm-version").textContent =
        "마인크래프트 버전: " + version;

    flowError.textContent = "";
    showFlowStep("confirm");
    document.querySelector("#flow-back-button").focus();
});

// 이전 단계
document.querySelector("#flow-back-button").addEventListener("click", function () {
    showFlowStep("select");
    speedrunType.focus();
});

// 선택 완료
document.querySelector("#flow-complete-button").addEventListener("click", function () {
    const type = speedrunType.value;
    const version = minecraftVersion.value;
    const experience = experienceInput.value;

    document.querySelector("#complete-result").textContent =
        "선택한 종목: " + typeNames[type] +
        " / 버전: " + version +
        " / 연습 준비 완료";

    let guide;

    if (type === "rsg-any" && experience === "beginner") {
        guide = "오버월드에서 재료 모으기와 네더 진입 방법부터 연습해 보세요.";
    } else if (type === "rsg-any") {
        guide = "바스티온 거래와 포트리스에서 블레이즈 막대 얻기를 연습해 보세요.";
    } else if (type === "ssg-any" && experience === "beginner") {
        guide = "정해진 시드의 진행 경로를 익히고 엔더 드래곤 처치까지 연습해 보세요.";
    } else if (type === "ssg-any") {
        guide = "정해진 시드에서 이동 경로와 엔더 드래곤 처치 시간을 줄여 보세요.";
    } else if (type === "ssg-inventory") {
        guide = "필요한 아이템과 제작법을 익히고 인벤토리를 채우는 순서를 연습해 보세요.";
    } else if (type === "ssg-wool") {
        guide = "양털 색상별 획득 방법과 아이템을 모으는 순서를 연습해 보세요.";
    } else {
        guide = "발전 과제의 조건을 확인하고 필요한 아이템과 진행 경로를 연습해 보세요.";
    }

    document.querySelector("#complete-guide").textContent = guide;
    savePlanMessage.textContent = "";
    showFlowStep("complete");
    savePlanButton.focus();
});

// 다시 시작
document.querySelector("#flow-restart-button").addEventListener("click", function () {
    speedrunType.value = "";
    updateVersions();

    experienceInput.value = "";
    speedrunDescription.textContent = "스피드런 종목을 선택해 주세요.";
    flowError.textContent = "";

    document.querySelector("#confirm-type").textContent = "";
    document.querySelector("#confirm-version").textContent = "";
    document.querySelector("#confirm-experience").textContent = "";
    document.querySelector("#complete-result").textContent = "";
    document.querySelector("#complete-guide").textContent = "";

    savePlanMessage.textContent = "";

    showFlowStep("start");
    document.querySelector("#flow-start-button").focus();
});

// ======================================
// 연습 목록 필터 및 표시
// ======================================

// 현재 필터에 맞는 계획만 가져오기
function getFilteredPlans() {
    if (currentPlanFilter === "all") {
        return practicePlans;
    }

    return practicePlans.filter(function (plan) {
        return plan.type.startsWith(currentPlanFilter);
    });
}

// 연습 계획 목록 표시
function renderPlans() {
    planList.replaceChildren();

    const filteredPlans = getFilteredPlans();

    planCount.textContent =
        "표시된 계획: " + filteredPlans.length +
        "개 / 전체 " + practicePlans.length + "개";

    // 저장된 계획 자체가 없는 경우
    planEmpty.hidden = practicePlans.length !== 0;

    // 저장된 계획은 있지만 필터 결과가 없는 경우
    planNoResults.hidden =
        practicePlans.length === 0 || filteredPlans.length !== 0;

    filteredPlans.forEach(function (plan) {
        const card = document.createElement("article");
        card.className = "plan-card";

        const title = document.createElement("h4");
        title.textContent = typeNames[plan.type];

        const version = document.createElement("p");
        version.textContent = "마인크래프트 버전: " + plan.version;

        const experience = document.createElement("p");
        experience.textContent = "숙련도: " + experienceNames[plan.experience];

        const actions = document.createElement("div");
        actions.className = "plan-actions";

        const loadButton = document.createElement("button");
        loadButton.type = "button";
        loadButton.textContent = "불러오기";
        loadButton.className = "load-plan-button";
        loadButton.dataset.id = plan.id;
        loadButton.setAttribute("aria-label", typeNames[plan.type] + " 계획 불러오기");

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "삭제";
        deleteButton.className = "delete-plan-button";
        deleteButton.dataset.id = plan.id;
        deleteButton.setAttribute("aria-label", typeNames[plan.type] + " 계획 삭제");

        actions.append(loadButton, deleteButton);
        card.append(title, version, experience, actions);
        planList.appendChild(card);
    });
}

// 필터 버튼 선택
planFilterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        currentPlanFilter = button.dataset.filter;

        planFilterButtons.forEach(function (item) {
            const isSelected = item === button;

            item.classList.toggle("active", isSelected);
            item.setAttribute("aria-pressed", String(isSelected));

            item.textContent = isSelected
                ? item.dataset.label + " (선택됨)"
                : item.dataset.label;
        });

        planMessage.textContent = "";
        renderPlans();
    });
});

// 연습 계획 저장
savePlanButton.addEventListener("click", function () {
    const type = speedrunType.value;
    const version = minecraftVersion.value;
    const experience = experienceInput.value;

    if (!type || !version || !experience) {
        savePlanMessage.textContent = "저장할 연습 정보를 먼저 선택해 주세요.";
        savePlanMessage.className = "feedback-error";
        return;
    }

    const duplicate = practicePlans.some(function (plan) {
        return plan.type === type &&
            plan.version === version &&
            plan.experience === experience;
    });

    if (duplicate) {
        savePlanMessage.textContent =
            "같은 종목, 버전, 숙련도의 계획이 이미 저장되어 있습니다.";
        savePlanMessage.className = "feedback-error";
        return;
    }

    const newPlan = {
        id: Date.now().toString() + "-" + Math.random().toString(36).slice(2),
        type: type,
        version: version,
        experience: experience
    };

    practicePlans.push(newPlan);

    if (!savePlans()) {
        practicePlans.pop();
        savePlanMessage.textContent =
            "저장에 실패했습니다. 브라우저의 저장 공간을 확인해 주세요.";
        savePlanMessage.className = "feedback-error";
        return;
    }

    clearPracticeDraft();
    renderPlans();

    savePlanMessage.textContent = "연습 계획을 목록에 저장했습니다.";
    savePlanMessage.className = "feedback-success";
    planMessage.textContent = "";
});

// 목록에서 불러오기 및 삭제
planList.addEventListener("click", function (event) {
    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const planId = button.dataset.id;
    const plan = practicePlans.find(function (item) {
        return item.id === planId;
    });

    if (!plan) {
        planMessage.textContent =
            "해당 계획을 찾을 수 없습니다. 목록을 확인해 주세요.";
        planMessage.className = "feedback-error";
        return;
    }

    // 계획 불러오기
    if (button.classList.contains("load-plan-button")) {
        speedrunType.value = plan.type;
        updateVersions();

        minecraftVersion.value = plan.version;
        experienceInput.value = plan.experience;

        speedrunDescription.textContent = descriptions[plan.type];
        flowError.textContent = "";
        savePlanMessage.textContent = "";

        showFlowStep("select");

        document.querySelector("#steps").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        speedrunType.focus();

        planMessage.textContent =
            "저장한 계획을 불러왔습니다. 내용을 확인하거나 수정할 수 있습니다.";
        planMessage.className = "feedback-success";
        return;
    }

    // 계획 삭제
    if (button.classList.contains("delete-plan-button")) {
        const shouldDelete = window.confirm(
            typeNames[plan.type] + " 계획을 삭제하시겠습니까? 삭제하면 복구할 수 없습니다."
        );

        if (!shouldDelete) {
            planMessage.textContent = "삭제를 취소했습니다.";
            planMessage.className = "feedback-success";
            return;
        }

        const index = practicePlans.findIndex(function (item) {
            return item.id === planId;
        });

        const deletedPlan = practicePlans[index];

        practicePlans.splice(index, 1);

        if (!savePlans()) {
            practicePlans.splice(index, 0, deletedPlan);
            planMessage.textContent =
                "삭제 내용을 저장하지 못했습니다. 다시 시도해 주세요.";
            planMessage.className = "feedback-error";
            return;
        }

        renderPlans();

        planMessage.textContent = "연습 계획을 삭제했습니다.";
        planMessage.className = "feedback-success";
        savePlanMessage.textContent = "";
    }
});

// ======================================
// 의견 남기기 폼 기능
// ======================================

const feedbackForm = document.querySelector("#feedback-form");
const feedbackCategory = document.querySelector("#feedback-category");
const opinionInput = document.querySelector("#opinion");
const replyCheck = document.querySelector("#reply-check");
const emailInput = document.querySelector("#feedback-email");
const emailGroup = document.querySelector("#email-group");

const opinionCount = document.querySelector("#opinion-count");
const feedbackMessage = document.querySelector("#feedback-message");
const submitButton = document.querySelector("#submit-button");

const categoryError = document.querySelector("#category-error");
const opinionError = document.querySelector("#opinion-error");
const emailError = document.querySelector("#email-error");

const feedbackList = document.querySelector("#feedback-list");
const feedbackCount = document.querySelector("#feedback-count");

const feedbackComplete = document.querySelector("#feedback-complete");
const feedbackCompleteContext = document.querySelector("#feedback-complete-context");

const FEEDBACK_STORAGE_KEY = "minecraftSpeedrunFeedback";

let isSubmittingFeedback = false;

// 저장된 의견 불러오기
function loadFeedbacks() {
    try {
        const saved = localStorage.getItem(FEEDBACK_STORAGE_KEY);

        if (!saved) {
            return [];
        }

        const feedbacks = JSON.parse(saved);

        return Array.isArray(feedbacks) ? feedbacks : [];
    } catch (error) {
        return [];
    }
}

// 오류 메시지 표시
function showError(input, errorElement, message) {
    errorElement.textContent = message;
    input.setAttribute("aria-invalid", "true");
}

// 오류 메시지 제거
function clearError(input, errorElement) {
    errorElement.textContent = "";
    input.removeAttribute("aria-invalid");
}

// 의견 글자 수 표시
opinionInput.addEventListener("input", function () {
    opinionCount.textContent = opinionInput.value.length + " / 300자";

    const length = opinionInput.value.trim().length;

    if (length >= 10 && length <= 300) {
        clearError(opinionInput, opinionError);
    }

    feedbackMessage.textContent = "";
});

// 의견 유형 변경 시 오류 제거
feedbackCategory.addEventListener("change", function () {
    if (feedbackCategory.value !== "") {
        clearError(feedbackCategory, categoryError);
    }

    feedbackMessage.textContent = "";
});

// 이메일 입력 시 오류 제거
emailInput.addEventListener("input", function () {
    if (emailInput.value.trim() !== "" && emailInput.validity.valid) {
        clearError(emailInput, emailError);
    }

    feedbackMessage.textContent = "";
});

// 체크박스에 따른 이메일 입력 영역 표시
replyCheck.addEventListener("change", function () {
    const isChecked = replyCheck.checked;

    emailGroup.hidden = !isChecked;
    emailInput.disabled = !isChecked;
    emailInput.required = isChecked;

    if (!isChecked) {
        emailInput.value = "";
        clearError(emailInput, emailError);
    } else {
        emailInput.focus();
    }

    feedbackMessage.textContent = "";
});

// 폼 입력값 검증
function validateFeedbackForm() {
    let isValid = true;

    if (feedbackCategory.value === "") {
        showError(
            feedbackCategory,
            categoryError,
            "의견 유형을 선택해주세요."
        );
        isValid = false;
    } else {
        clearError(feedbackCategory, categoryError);
    }

    const opinion = opinionInput.value.trim();

    if (opinion.length < 10) {
        showError(
            opinionInput,
            opinionError,
            "의견을 10자 이상 입력해주세요."
        );
        isValid = false;
    } else if (opinion.length > 300) {
        showError(
            opinionInput,
            opinionError,
            "의견은 300자 이하로 입력해주세요."
        );
        isValid = false;
    } else {
        clearError(opinionInput, opinionError);
    }

    if (replyCheck.checked) {
        if (emailInput.value.trim() === "") {
            showError(
                emailInput,
                emailError,
                "답변을 받을 이메일을 입력해주세요."
            );
            isValid = false;
        } else if (!emailInput.validity.valid) {
            showError(
                emailInput,
                emailError,
                "올바른 이메일 형식으로 입력해주세요."
            );
            isValid = false;
        } else {
            clearError(emailInput, emailError);
        }
    } else {
        clearError(emailInput, emailError);
    }

    return isValid;
}

// 저장된 의견 화면에 표시
function renderFeedbacks() {
    const feedbacks = loadFeedbacks();

    feedbackList.replaceChildren();
    feedbackCount.textContent = feedbacks.length;

    feedbacks.forEach(function (item) {
        const li = document.createElement("li");

        const category = document.createElement("strong");
        category.textContent = "[" + item.category + "] ";

        const opinion = document.createElement("span");
        opinion.textContent = item.opinion;

        const date = document.createElement("small");
        date.textContent = " (" + item.date + ")";

        li.append(category, opinion, date);
        feedbackList.appendChild(li);
    });
}

// 의견 제출
feedbackForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (isSubmittingFeedback) {
        return;
    }

    feedbackMessage.textContent = "";

    if (!validateFeedbackForm()) {
        feedbackMessage.textContent = "입력 내용을 확인해주세요.";
        feedbackMessage.className = "feedback-error";

        const firstInvalid = feedbackForm.querySelector(
            '[aria-invalid="true"]'
        );

        if (firstInvalid) {
            firstInvalid.focus();
        }

        return;
    }

    // 중복 제출 방지
    isSubmittingFeedback = true;
    submitButton.disabled = true;
    submitButton.textContent = "저장 중...";

    feedbackMessage.textContent = "의견을 저장하고 있습니다.";

    // 제출 시점의 연습 조건 저장
    const selectedType = speedrunType.value;
    const selectedVersion = minecraftVersion.value;

    const newFeedback = {
        category: feedbackCategory.value,
        opinion: opinionInput.value.trim(),
        email: replyCheck.checked ? emailInput.value.trim() : "",
        speedrunType: typeNames[selectedType] || "선택 정보 없음",
        version: selectedVersion || "선택 정보 없음",
        date: new Date().toLocaleString()
    };

    // 저장 처리
    setTimeout(function () {
        try {
            const feedbacks = loadFeedbacks();
            feedbacks.push(newFeedback);

            localStorage.setItem(
                FEEDBACK_STORAGE_KEY,
                JSON.stringify(feedbacks)
            );

            feedbackMessage.textContent =
                "의견이 성공적으로 저장되었습니다.";
            feedbackMessage.className = "feedback-success";

            // 의견 제출 완료 화면에 연습 조건 표시
            feedbackCompleteContext.textContent =
                "의견 대상 종목: " + newFeedback.speedrunType +
                " / 마인크래프트 버전: " + newFeedback.version;

            feedbackComplete.hidden = false;

            feedbackForm.reset();

            emailInput.disabled = true;
            emailInput.required = false;
            emailGroup.hidden = true;

            opinionCount.textContent = "0 / 300자";

            clearError(feedbackCategory, categoryError);
            clearError(opinionInput, opinionError);
            clearError(emailInput, emailError);

            renderFeedbacks();

            feedbackComplete.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });

        } catch (error) {
            feedbackMessage.textContent =
                "저장에 실패했습니다. 입력 내용을 유지했으니 다시 시도해주세요.";
            feedbackMessage.className = "feedback-error";

        } finally {
            isSubmittingFeedback = false;
            submitButton.disabled = false;
            submitButton.textContent = "의견 제출";
        }
    }, 500);
});

// 폼 초기화
feedbackForm.addEventListener("reset", function () {
    setTimeout(function () {
        opinionCount.textContent = "0 / 300자";
        feedbackMessage.textContent = "";
        feedbackMessage.className = "";

        clearError(feedbackCategory, categoryError);
        clearError(opinionInput, opinionError);
        clearError(emailInput, emailError);

        emailInput.disabled = true;
        emailInput.required = false;
        emailGroup.hidden = true;
    }, 0);
});

// 페이지를 열 때 저장된 계획과 의견 표시
restorePracticeDraft();
renderPlans();
renderFeedbacks();