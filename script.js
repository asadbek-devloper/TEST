let allQuestions = []; 
let testQuestions = []; 
let currentQuestionIndex = 0;

// Testda nechta savol bo'lishi (30 ta)
const TOTAL_QUESTIONS_TO_PLAY = 30; 

const questionElement = document.getElementById("question");
const answerButtonsElement = document.getElementById("answer-buttons");
const nextButton = document.getElementById("next-button");

// 1. Matnli (.txt) faylni o'qish
async function loadQuestions() {
    try {
        questionElement.innerText = "Savollar yuklanmoqda...";
        
        const response = await fetch('questions.txt');
        if (!response.ok) throw new Error("Faylni o'qishda xatolik");
        
        const textData = await response.text();
        parseTextQuestions(textData);
        
        startQuiz();
    } catch (error) {
        questionElement.innerText = "Xatolik: questions.txt faylini yuklab bo'lmadi!";
        console.error(error);
    }
}

// 2. Matnni tahlil qilish va + hamda = belgilarini olib tashlash
function parseTextQuestions(text) {
    const lines = text.split('\n');
    let currentQuestion = null;

    lines.forEach(line => {
        let trimmed = line.trim();
        if (!trimmed) return; 

        if (trimmed.startsWith('*')) {
            if (currentQuestion) allQuestions.push(currentQuestion);
            currentQuestion = {
                question: trimmed.substring(1).trim(), // '*' belgisini olib tashlaydi
                answers: []
            };
        } else if (trimmed.startsWith('+') && currentQuestion) {
            // To'g'ri javob (+ belgisiz matn olinadi)
            currentQuestion.answers.push({ text: trimmed.substring(1).trim(), correct: true });
        } else if (trimmed.startsWith('=') && currentQuestion) {
            // Noto'g'ri javob (= belgisiz matn olinadi)
            currentQuestion.answers.push({ text: trimmed.substring(1).trim(), correct: false });
        }
    });

    if (currentQuestion) allQuestions.push(currentQuestion);
}

// 3. Testni 30 ta tasodifiy savol bilan boshlash
function startQuiz() {
    currentQuestionIndex = 0;
    
    // Savollarni aralashtirish
    let shuffledQuestions = [...allQuestions].sort(() => Math.random() - 0.5);
    
    // 30 tasini tanlab olish
    testQuestions = shuffledQuestions.slice(0, TOTAL_QUESTIONS_TO_PLAY);
    
    showQuestion();
}

// 4. Savolni va variantlarni aralashtirib ekranga chiqarish
function showQuestion() {
    resetState();
    let currentQuestion = testQuestions[currentQuestionIndex];
    questionElement.innerText = `${currentQuestionIndex + 1}/${testQuestions.length}. ${currentQuestion.question}`;

    // VARIANTLAR JOYINI ARALASHTIRISH (Har safar har xil tartibda chiqadi)
    let shuffledAnswers = [...currentQuestion.answers].sort(() => Math.random() - 0.5);

    shuffledAnswers.forEach(answer => {
        const button = document.createElement("button");
        // Matnda endi + yoki = belgilari ko'rinmaydi, faqat toza matn chiqadi
        button.innerText = answer.text; 
        button.classList.add("btn");
        
        if (answer.correct) {
            button.dataset.correct = answer.correct;
        }
        
        button.addEventListener("click", selectAnswer);
        answerButtonsElement.appendChild(button);
    });
}

function resetState() {
    nextButton.style.display = "none";
    while (answerButtonsElement.firstChild) {
        answerButtonsElement.removeChild(answerButtonsElement.firstChild);
    }
}

function selectAnswer(e) {
    const selectedButton = e.target;
    const isCorrect = selectedButton.dataset.correct === "true";

    if (isCorrect) {
        selectedButton.classList.add("correct");
    } else {
        selectedButton.classList.add("wrong");
    }

    Array.from(answerButtonsElement.children).forEach(button => {
        if (button.dataset.correct === "true") {
            button.classList.add("correct");
        }
        button.classList.add("disabled");
    });

    if (testQuestions.length > currentQuestionIndex + 1) {
        nextButton.style.display = "block";
    } else {
        nextButton.innerText = "Testni qayta boshlash";
        nextButton.style.display = "block";
    }
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < testQuestions.length) {
        showQuestion();
    } else {
        nextButton.innerText = "Keyingi savol";
        startQuiz();
    }
}

window.onload = loadQuestions;
