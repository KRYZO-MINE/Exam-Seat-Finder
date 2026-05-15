let allExamData = [];
let searchHistory = [];

const jsonFiles = [
    'ba4thsem.json',
    '2ndsem.json',
    'bba4thsem.json',
    'mscgeo2ndsem.json',
    'ug2ndsem-common.json',
    'llb6thsem.json',
    'ma2ndsem.json'
];

async function loadAllExamData() {
    allExamData = [];
    for (const file of jsonFiles) {
        try {
            const response = await fetch(file);
            const data = await response.json();
            allExamData.push(...data.exams.map(exam => ({
                ...exam,
                course: data.course,
                session: data.session
            })));
        } catch (error) {
            console.error(`Error loading ${file}:`, error);
        }
    }
}

document.getElementById('subjectCode').addEventListener('input', function(e) {
    this.value = this.value.toUpperCase();
});

document.getElementById('submitBtn').addEventListener('click', function() {
    const subjectCode = document.getElementById('subjectCode').value.trim();
    const resultSection = document.getElementById('result-section');
    const errorSection = document.getElementById('error-section');
    
    resultSection.classList.add('hidden');
    errorSection.classList.add('hidden');
    
    if (!subjectCode) {
        showError('Please enter a subject code!');
        return;
    }
    
    if (allExamData.length === 0) {
        showError('Error loading exam data. Please try again.');
        return;
    }
    
    const exam = allExamData.find(e => e['SUBJECT CODE'] === subjectCode);
    
    if (exam) {
        const result = {
            examTime: exam.session,
            date: exam.DATE,
            subjectCode: exam['SUBJECT CODE'],
            subjectName: exam['SUBJECT NAME']
        };
        
        addToHistory(result);
        
        document.getElementById('examTime').textContent = result.examTime;
        document.getElementById('examDate').textContent = result.date;
        document.getElementById('resultSubjectCode').textContent = result.subjectCode;
        document.getElementById('subjectName').textContent = result.subjectName;
        
        resultSection.classList.remove('hidden');
        renderHistory();
    } else {
        showError('Subject code not found! Please check and try again.');
    }
});

document.getElementById('downloadBtn').addEventListener('click', function() {
    if (searchHistory.length === 0) {
        showError('No search history to download!');
        return;
    }
    
    downloadHistory();
});

function addToHistory(result) {
    const exists = searchHistory.some(item => item.subjectCode === result.subjectCode);
    if (!exists) {
        searchHistory.unshift(result);
    }
}

function parseDate(dateStr) {
    const [day, month, year] = dateStr.split('.').map(Number);
    return new Date(year, month - 1, day);
}

function getSortedHistory() {
    return [...searchHistory].sort((a, b) => parseDate(a.date) - parseDate(b.date));
}

function renderHistory() {
    const historySection = document.getElementById('history-section');
    const historyList = document.getElementById('history-list');
    
    if (searchHistory.length === 0) {
        historySection.classList.add('hidden');
        return;
    }
    
    historySection.classList.remove('hidden');
    historyList.innerHTML = '';
    
    const sortedHistory = getSortedHistory();
    
    sortedHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        historyItem.innerHTML = `
            <div class="result-item">
                <span class="label">Exam Time:</span>
                <span class="value">${item.examTime}</span>
            </div>
            <div class="result-item">
                <span class="label">Date:</span>
                <span class="value">${item.date}</span>
            </div>
            <div class="result-item">
                <span class="label">Subject Code:</span>
                <span class="value">${item.subjectCode}</span>
            </div>
            <div class="result-item">
                <span class="label">Subject Name:</span>
                <span class="value">${item.subjectName}</span>
            </div>
        `;
        
        historyList.appendChild(historyItem);
    });
}

function downloadHistory() {
    let content = 'Exam Seat Finder - Search History\n';
    content += '================================\n\n';
    
    const sortedHistory = getSortedHistory();
    
    sortedHistory.forEach((item, index) => {
        content += `Search ${index + 1}:\n`;
        content += `Exam Time: ${item.examTime}\n`;
        content += `Date: ${item.date}\n`;
        content += `Subject Code: ${item.subjectCode}\n`;
        content += `Subject Name: ${item.subjectName}\n`;
        content += '\n';
    });
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'exam-history.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function showError(message) {
    const errorSection = document.getElementById('error-section');
    const errorMessage = document.getElementById('error-message');
    errorMessage.textContent = message;
    errorSection.classList.remove('hidden');
}

loadAllExamData();
