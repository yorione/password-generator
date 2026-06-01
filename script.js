// ========================================
// 1. 文字セットの定義
// ========================================
const CHARSETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbolsBasic: '!@#$%^&*',
    symbolsExtra: '-_=+[]{}|;:,.<>?/~'
};

// ========================================
// 2. DOM要素の取得
// ========================================
const countInput = document.getElementById('count');
const lengthInput = document.getElementById('length');
const uppercaseCheckbox = document.getElementById('uppercase');
const lowercaseCheckbox = document.getElementById('lowercase');
const numbersCheckbox = document.getElementById('numbers');
const symbolsBasicCheckbox = document.getElementById('symbolsBasic');
const symbolsExtraCheckbox = document.getElementById('symbolsExtra');
const generateBtn = document.getElementById('generateBtn');
const output = document.getElementById('output');

// ========================================
// 3. パスワード生成関数（セキュア）
// ========================================
/**
 * セキュアな乱数を使ってパスワードを生成
 * @param {number} length - パスワードの長さ
 * @param {string} charset - 使用する文字セット
 * @returns {string} 生成されたパスワード
 */
function generatePassword(length, charset) {
    if (charset.length === 0) {
        throw new Error('文字種を最低1つ選択してください');
    }

    let password = '';
    // crypto.getRandomValues() を使用（Math.random()より安全）
    const randomValues = new Uint32Array(length);
    crypto.getRandomValues(randomValues);

    for (let i = 0; i < length; i++) {
        // 乱数を文字セットのインデックスに変換
        const randomIndex = randomValues[i] % charset.length;
        password += charset[randomIndex];
    }

    return password;
}

// ========================================
// 4. 選択された文字セットを結合
// ========================================
function getSelectedCharset() {
    let charset = '';

    if (uppercaseCheckbox.checked) charset += CHARSETS.uppercase;
    if (lowercaseCheckbox.checked) charset += CHARSETS.lowercase;
    if (numbersCheckbox.checked) charset += CHARSETS.numbers;
    if (symbolsBasicCheckbox.checked) charset += CHARSETS.symbolsBasic;
    if (symbolsExtraCheckbox.checked) charset += CHARSETS.symbolsExtra;

    return charset;
}

// ========================================
// 5. 複数パスワードを生成して表示
// ========================================
function generatePasswords() {
    try {
        // 設定を取得
        const count = parseInt(countInput.value);
        const length = parseInt(lengthInput.value);
        const charset = getSelectedCharset();

        // バリデーション
        if (!charset) {
            alert('文字種を最低1つ選択してください');
            return;
        }

        if (count < 1 || count > 50) {
            alert('生成個数は1〜50の範囲で指定してください');
            return;
        }

        if (length < 4 || length > 128) {
            alert('パスワード長は4〜128の範囲で指定してください');
            return;
        }

        // パスワードを複数生成
        const passwords = [];
        for (let i = 0; i < count; i++) {
            passwords.push(generatePassword(length, charset));
        }

        // 画面に表示
        displayPasswords(passwords);

        // 設定を保存（パスワードは保存しない）
        saveSettings();

    } catch (error) {
        alert('エラー: ' + error.message);
    }
}

// ========================================
// 6. パスワードを画面に表示
// ========================================
function displayPasswords(passwords) {
    const container = document.createElement('div');
    container.className = 'password-list';

    passwords.forEach(password => {
        const div = document.createElement('div');
        div.className = 'password-item';
        div.textContent = password;
        container.appendChild(div);
    });

    output.innerHTML = '';
    output.appendChild(container);
}

// ========================================
// 7. LocalStorage: 設定の保存
// ========================================
function saveSettings() {
    const settings = {
        count: countInput.value,
        length: lengthInput.value,
        uppercase: uppercaseCheckbox.checked,
        lowercase: lowercaseCheckbox.checked,
        numbers: numbersCheckbox.checked,
        symbolsBasic: symbolsBasicCheckbox.checked,
        symbolsExtra: symbolsExtraCheckbox.checked
    };

    localStorage.setItem('passwordGeneratorSettings', JSON.stringify(settings));
}

// ========================================
// 8. LocalStorage: 設定の読み込み
// ========================================
function loadSettings() {
    const saved = localStorage.getItem('passwordGeneratorSettings');

    if (saved) {
        try {
            const settings = JSON.parse(saved);

            // 保存された設定を復元
            countInput.value = settings.count || 5;
            lengthInput.value = settings.length || 16;
            uppercaseCheckbox.checked = settings.uppercase !== false;
            lowercaseCheckbox.checked = settings.lowercase !== false;
            numbersCheckbox.checked = settings.numbers !== false;
            symbolsBasicCheckbox.checked = settings.symbolsBasic !== false;
            symbolsExtraCheckbox.checked = settings.symbolsExtra || false;

        } catch (error) {
            console.error('設定の読み込みに失敗:', error);
        }
    }
}

// ========================================
// 9. イベントリスナー
// ========================================
generateBtn.addEventListener('click', generatePasswords);

// Enterキーでも生成できるように
[countInput, lengthInput].forEach(input => {
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            generatePasswords();
        }
    });
});

// ========================================
// 10. ページ読み込み時に設定を復元
// ========================================
window.addEventListener('DOMContentLoaded', loadSettings);
