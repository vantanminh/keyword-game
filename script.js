const QUESTIONS = [
  {
    id: 1,
    sentence: "Despite the heavy rain, the students continued practicing in the school hall.",
    correctKeywords: [
      "despite",
      "heavy rain",
      "students",
      "continued",
      "practicing",
      "school hall"
    ],
    fakeKeywords: [
      "canceled",
      "sunny weather"
    ]
  },
  {
    id: 2,
    sentence: "The enthusiastic volunteers distributed emergency supplies during the unexpected flood.",
    correctKeywords: [
      "enthusiastic",
      "volunteers",
      "distributed",
      "emergency supplies",
      "unexpected flood"
    ],
    fakeKeywords: [
      "lazy",
      "tourists"
    ]
  },
  {
    id: 3,
    sentence: "Benjamin Franklin became famous after conducting a dangerous experiment with a kite.",
    correctKeywords: [
      "Benjamin Franklin",
      "famous",
      "dangerous experiment",
      "kite"
    ],
    fakeKeywords: [
      "football",
      "chicken"
    ]
  },
  {
    id: 4,
    sentence: "Franklin started working in his brother\u2019s printing business when he was still very young.",
    correctKeywords: [
      "brother",
      "printing business",
      "young"
    ],
    fakeKeywords: [
      "dancing",
      "11B10"
    ]
  },
  {
    id: 5,
    sentence: "Some students feel more confident when they study together with friends before important exams.",
    correctKeywords: [
      "students",
      "confident",
      "friends",
      "important exams"
    ],
    fakeKeywords: [
      "dinosaurs",
      "Math"
    ]
  },
  {
    id: 6,
    sentence: "Regular exercise and enough sleep are important for maintaining a healthy lifestyle every day.",
    correctKeywords: [
      "exercise",
      "sleep",
      "healthy lifestyle",
      "every day"
    ],
    fakeKeywords: [
      "TikTok",
      "fried chicken"
    ]
  },
  {
    id: 7,
    sentence: "While waiting for the train, the woman in a black jacket left her suitcase behind.",
    correctKeywords: [
      "while",
      "train",
      "black",
      "jacket",
      "suitcase"
    ],
    fakeKeywords: [
      "backpack",
      "airport"
    ]
  },
  {
    id: 8,
    sentence: "A student wearing a gray hoodie dropped his keys while running to class.",
    correctKeywords: [
      "student",
      "hoodie",
      "dropped",
      "keys"
    ],
    fakeKeywords: [
      "camera",
      "supermarket"
    ]
  },
  {
    id: 9,
    sentence: "Because he was distracted by his phone, the tourist got on the wrong bus.",
    correctKeywords: [
      "distracted",
      "phone",
      "wrong",
      "bus"
    ],
    fakeKeywords: [
      "bicycle",
      "hospital"
    ]
  },
  {
    id: 10,
    sentence: "The little boy spilled milk on the table while eating breakfast.",
    correctKeywords: [
      "spilled",
      "milk",
      "table",
      "breakfast"
    ],
    fakeKeywords: [
      "spill",
      "lunch"
    ]
  }
];

let currentQuestionIndex = 0;
let totalScore = 0;
let totalCorrect = 0;
let totalWrong = 0;
let totalMissed = 0;
let totalAnswered = 0;
let totalKeywordsOverall = 0;
let selectedAnswers = {};
let hasSubmitted = false;
let isMemoryMode = false;
let memoryTimer = null;
let memoryCountdown = 8;
let sentenceHidden = false;
let revealPenaltyApplied = false;
let currentKeywords = [];

const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const resultScreen = document.getElementById("result-screen");
const sentenceText = document.getElementById("sentence-text");
const sentenceOverlay = document.getElementById("sentence-overlay");
const countdownDisplay = document.getElementById("countdown-display");
const keywordGrid = document.getElementById("keyword-grid");
const feedbackArea = document.getElementById("feedback-area");
const submitBtn = document.getElementById("submit-btn");
const nextBtn = document.getElementById("next-btn");
const revealSentenceBtn = document.getElementById("reveal-sentence-btn");
const roundNumEl = document.getElementById("round-num");
const scoreDisplay = document.getElementById("score-display");
const accuracyDisplay = document.getElementById("accuracy-display");

function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showScreen(screen) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function updateStats() {
  roundNumEl.textContent = currentQuestionIndex + 1 + " / " + QUESTIONS.length;
  scoreDisplay.textContent = totalScore;
  if (totalAnswered > 0) {
    accuracyDisplay.textContent = Math.round((totalCorrect / (totalCorrect + totalWrong + totalMissed)) * 100) + "%";
  } else {
    accuracyDisplay.textContent = "--%";
  }
}

function clearMemoryTimer() {
  if (memoryTimer) {
    clearInterval(memoryTimer);
    memoryTimer = null;
  }
}

function resetRoundState() {
  selectedAnswers = {};
  hasSubmitted = false;
  sentenceHidden = false;
  revealPenaltyApplied = false;
  currentKeywords = [];
  clearMemoryTimer();
  memoryCountdown = 8;
  feedbackArea.classList.add("hidden");
  feedbackArea.innerHTML = "";
  nextBtn.classList.add("hidden");
  submitBtn.classList.remove("hidden");
  revealSentenceBtn.classList.add("hidden");
  sentenceOverlay.classList.add("hidden");
  countdownDisplay.textContent = "";
}

function startMemoryCountdown() {
  memoryCountdown = 8;
  countdownDisplay.textContent = memoryCountdown;
  sentenceOverlay.classList.remove("hidden");
  sentenceHidden = true;

  memoryTimer = setInterval(function () {
    memoryCountdown--;
    countdownDisplay.textContent = memoryCountdown;
    if (memoryCountdown <= 0) {
      clearMemoryTimer();
      memoryTimer = null;
      countdownDisplay.textContent = "";
      sentenceOverlay.classList.add("hidden");
      sentenceHidden = false;
      revealSentenceBtn.classList.remove("hidden");
      revealSentenceBtn.textContent = "Show Sentence (-5)";
      revealPenaltyApplied = false;
    }
  }, 1000);
}

function buildKeywords(question) {
  const mixed = [
    ...question.correctKeywords.map(function (text) {
      return { text: text, type: "correct" };
    }),
    ...question.fakeKeywords.map(function (text) {
      return { text: text, type: "fake" };
    })
  ];
  return shuffleArray(mixed);
}

function renderKeywords(keywords) {
  keywordGrid.innerHTML = "";

  keywords.forEach(function (kw) {
    const card = document.createElement("div");
    card.className = "keyword-card";
    card.setAttribute("data-keyword", kw.text);

    const textEl = document.createElement("div");
    textEl.className = "keyword-text";
    textEl.textContent = kw.text;

    const actions = document.createElement("div");
    actions.className = "keyword-actions";

    const correctBtn = document.createElement("button");
    correctBtn.className = "keyword-btn correct-btn";
    correctBtn.textContent = "Correct";
    correctBtn.addEventListener("click", function () {
      if (hasSubmitted) return;
      selectedAnswers[kw.text] = "correct";
      updateCardSelection(card);
    });

    const fakeBtn = document.createElement("button");
    fakeBtn.className = "keyword-btn fake-btn";
    fakeBtn.textContent = "Fake";
    fakeBtn.addEventListener("click", function () {
      if (hasSubmitted) return;
      selectedAnswers[kw.text] = "fake";
      updateCardSelection(card);
    });

    actions.appendChild(correctBtn);
    actions.appendChild(fakeBtn);
    card.appendChild(textEl);
    card.appendChild(actions);
    keywordGrid.appendChild(card);
  });
}

function updateCardSelection(card) {
  const kwText = card.getAttribute("data-keyword");
  const selected = selectedAnswers[kwText];
  const correctBtn = card.querySelector(".correct-btn");
  const fakeBtn = card.querySelector(".fake-btn");

  correctBtn.classList.remove("selected-correct");
  fakeBtn.classList.remove("selected-fake");

  if (selected === "correct") {
    correctBtn.classList.add("selected-correct");
  } else if (selected === "fake") {
    fakeBtn.classList.add("selected-fake");
  }
}

function updateAllCardSelections() {
  const cards = keywordGrid.querySelectorAll(".keyword-card");
  cards.forEach(function (card) {
    updateCardSelection(card);
  });
}

function countUnanswered() {
  let count = 0;
  currentKeywords.forEach(function (kw) {
    if (!selectedAnswers[kw.text]) {
      count++;
    }
  });
  return count;
}

function submitAnswers() {
  if (hasSubmitted) return;
  hasSubmitted = true;
  clearMemoryTimer();

  const unanswered = countUnanswered();
  let roundScore = 0;
  let roundCorrect = 0;
  let roundWrong = 0;
  let roundMissed = 0;

  const keywordMap = {};
  currentKeywords.forEach(function (kw) {
    keywordMap[kw.text] = kw.type;
  });

  const cards = keywordGrid.querySelectorAll(".keyword-card");
  cards.forEach(function (card) {
    const kwText = card.getAttribute("data-keyword");
    const correctBtn = card.querySelector(".correct-btn");
    const fakeBtn = card.querySelector(".fake-btn");
    const feedbackEl = document.createElement("div");
    feedbackEl.className = "feedback-icon";

    correctBtn.disabled = true;
    fakeBtn.disabled = true;

    const playerAnswer = selectedAnswers[kwText];
    const realType = keywordMap[kwText];

    if (!playerAnswer) {
      card.classList.add("is-missed");
      feedbackEl.textContent = "Missed";
      feedbackEl.classList.add("missed");
      roundMissed++;
      totalMissed++;
    } else if (playerAnswer === realType) {
      card.classList.add("is-correct");
      feedbackEl.textContent = "Correct! +10";
      feedbackEl.classList.add("correct");
      roundScore += 10;
      totalScore += 10;
      roundCorrect++;
      totalCorrect++;
    } else {
      card.classList.add("is-wrong");
      feedbackEl.textContent = "Wrong! -5";
      feedbackEl.classList.add("wrong");
      roundScore -= 5;
      totalScore -= 5;
      roundWrong++;
      totalWrong++;
    }

    card.appendChild(feedbackEl);
  });

  totalAnswered += roundCorrect + roundWrong + roundMissed;
  totalKeywordsOverall += currentKeywords.length;

  updateStats();

  submitBtn.classList.add("hidden");
  nextBtn.classList.remove("hidden");
  revealSentenceBtn.classList.add("hidden");
  sentenceOverlay.classList.add("hidden");
  sentenceHidden = false;

  const correctList = currentKeywords
    .filter(function (kw) { return kw.type === "correct"; })
    .map(function (kw) { return kw.text; });
  const fakeList = currentKeywords
    .filter(function (kw) { return kw.type === "fake"; })
    .map(function (kw) { return kw.text; });

  feedbackArea.innerHTML = "";

  const roundScoreEl = document.createElement("div");
  roundScoreEl.className = "feedback-round-score";
  roundScoreEl.textContent = "Round Score: " + (roundScore >= 0 ? "+" : "") + roundScore;
  feedbackArea.appendChild(roundScoreEl);

  const correctExpl = document.createElement("div");
  correctExpl.className = "feedback-explanation";
  correctExpl.innerHTML = "<strong>Correct keywords:</strong> " + correctList.join(", ");
  feedbackArea.appendChild(correctExpl);

  const fakeExpl = document.createElement("div");
  fakeExpl.className = "feedback-explanation";
  fakeExpl.innerHTML = "<strong>Fake keywords:</strong> " + fakeList.join(", ");
  feedbackArea.appendChild(fakeExpl);

  if (unanswered > 0) {
    const warningEl = document.createElement("div");
    warningEl.className = "unanswered-warning";
    warningEl.textContent = "You left " + unanswered + " keyword(s) unanswered.";
    feedbackArea.appendChild(warningEl);
  }

  feedbackArea.classList.remove("hidden");

  if (currentQuestionIndex === QUESTIONS.length - 1) {
    nextBtn.textContent = "View Results";
  }
}

function loadQuestion() {
  resetRoundState();

  if (currentQuestionIndex >= QUESTIONS.length) {
    showResults();
    return;
  }

  const question = QUESTIONS[currentQuestionIndex];
  currentKeywords = buildKeywords(question);
  sentenceText.textContent = question.sentence;
  renderKeywords(currentKeywords);
  updateStats();

  if (currentQuestionIndex === QUESTIONS.length - 1) {
    nextBtn.textContent = "View Results";
  } else {
    nextBtn.textContent = "Next Round";
  }

  if (isMemoryMode) {
    startMemoryCountdown();
  }
}

function nextRound() {
  currentQuestionIndex++;
  if (currentQuestionIndex >= QUESTIONS.length) {
    showResults();
    return;
  }
  loadQuestion();
}

function showResults() {
  showScreen(resultScreen);

  const totalAll = totalCorrect + totalWrong + totalMissed;
  const accuracy = totalAll > 0 ? Math.round((totalCorrect / totalAll) * 100) : 0;

  document.getElementById("final-score").textContent = totalScore;
  document.getElementById("final-correct").textContent = totalCorrect;
  document.getElementById("final-wrong").textContent = totalWrong;
  document.getElementById("final-missed").textContent = totalMissed;
  document.getElementById("final-accuracy").textContent = accuracy + "%";

  let message = "";
  if (accuracy >= 90) {
    message = "Excellent keyword memory!";
  } else if (accuracy >= 70) {
    message = "Good job! Keep practicing.";
  } else {
    message = "Review the sentences and try again.";
  }
  document.getElementById("result-message").textContent = message;
}

function restartGame() {
  currentQuestionIndex = 0;
  totalScore = 0;
  totalCorrect = 0;
  totalWrong = 0;
  totalMissed = 0;
  totalAnswered = 0;
  totalKeywordsOverall = 0;
  selectedAnswers = {};
  hasSubmitted = false;
  currentKeywords = [];
  clearMemoryTimer();
  memoryCountdown = 8;
  sentenceHidden = false;
  revealPenaltyApplied = false;
  loadQuestion();
  showScreen(gameScreen);
}

function startGame() {
  isMemoryMode = document.getElementById("memory-mode-toggle").checked;
  currentQuestionIndex = 0;
  totalScore = 0;
  totalCorrect = 0;
  totalWrong = 0;
  totalMissed = 0;
  totalAnswered = 0;
  totalKeywordsOverall = 0;
  selectedAnswers = {};
  hasSubmitted = false;
  currentKeywords = [];
  clearMemoryTimer();
  memoryCountdown = 8;
  sentenceHidden = false;
  revealPenaltyApplied = false;
  showScreen(gameScreen);
  loadQuestion();
}

document.getElementById("start-btn").addEventListener("click", startGame);

submitBtn.addEventListener("click", submitAnswers);

nextBtn.addEventListener("click", function () {
  if (currentQuestionIndex >= QUESTIONS.length - 1) {
    showResults();
  } else {
    nextRound();
  }
});

document.getElementById("restart-btn").addEventListener("click", function () {
  showScreen(startScreen);
});

revealSentenceBtn.addEventListener("click", function () {
  if (hasSubmitted) return;
  clearMemoryTimer();
  sentenceOverlay.classList.add("hidden");
  sentenceHidden = false;

  if (!revealPenaltyApplied) {
    revealPenaltyApplied = true;
    totalScore -= 5;
    updateStats();
    revealSentenceBtn.textContent = "Show Sentence (-5 applied)";
  }
  revealSentenceBtn.classList.add("hidden");
});
