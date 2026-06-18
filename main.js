        initNextWord();
        updateDisplay();

        document.addEventListener('keydown', (event) => {
            if (event.key === ' ') { //スペースキーが押されてもミスにカウントされなくする。
                event.preventDefault();

                if (timerId === null) {
                    startTimer();
                    updateDisplay();
                }

                return;
            }

            // 🌟【追加】もし押されたのがEscキーだったら、以下のタイピング判定を「中断」してリセットへ直行！
            if (event.key === 'Escape') {
                init(); // ステップ1で作ったリセット処理を呼び出す
                return; // ここで処理を終了し、下のタイピング判定へ進ませない（Escをミス判定にしない）
            }



            if (timeLeft === 0) {
                return;
            }

            const pressedKey = event.key;
            const vowels = ["a", "i", "u", "e", "o"];

            // 単語の途中にある「ん」の自動確定ロジック
            if (inputBuffer === "n" && pressedKey !== "n" && !vowels.includes(pressedKey)) {
                let nextTargetIndex = correctCount + inputBuffer.length;
                if (activeRomaji[nextTargetIndex] === pressedKey) {
                    confirmedKanji += "ん";
                    correctCount += 1;
                    inputBuffer = "";
                }
            }

            // 複数ルート救済システム
            if (Array.isArray(currentQuestion.romaji)) {
                let currentTyped = activeRomaji.substring(0, correctCount + inputBuffer.length) + pressedKey;
                for (let pattern of currentQuestion.romaji) {
                    if (pattern.startsWith(currentTyped)) {
                        activeRomaji = pattern;
                        break;
                    }
                }
            }

            // 次に打つべきアルファベットの位置を特定
            let targetIndex = correctCount + inputBuffer.length;
            let targetChar = activeRomaji[targetIndex];

            if (pressedKey === targetChar) {
                inputBuffer += pressedKey;
                
                // 🎯 画面の表示と、裏側の通算カウントを両方＋1する
                globalCorrectCount++;
                document.getElementById('correct-count').textContent = globalCorrectCount;

                if (romajiDict[inputBuffer]) {
                    confirmedKanji += romajiDict[inputBuffer];
                    correctCount += inputBuffer.length; 
                    inputBuffer = ""; 
                } else if (inputBuffer === "-") { // ハイフンの特別な処理
                    confirmedKanji += "ー";
                    correctCount += 1;
                    inputBuffer = "";
                }

                // 🎯 正解したときも、正確率をリアルタイムに再計算して更新する！
                let accuracy = (globalCorrectCount / (globalCorrectCount + missCount)) * 100;
                document.getElementById('accuracy').textContent = accuracy.toFixed(1);

                // 単語クリア判定
                if (correctCount + inputBuffer.length === activeRomaji.length) {
                    wordIndex = (wordIndex + 1) % questions.length;
                    initNextWord(); 
                }

                updateDisplay();

            } else {
                if (pressedKey.length === 1) {

                    missCount++;
                    
                    // 🎯 裏側の確実な変数を使って、絶対にズレない正確率を計算！
                    let accuracy = (globalCorrectCount / (globalCorrectCount + missCount)) * 100;
                    
                    document.getElementById('miss-count').textContent = missCount;
                    document.getElementById('accuracy').textContent = accuracy.toFixed(1);
                }
            }
        });