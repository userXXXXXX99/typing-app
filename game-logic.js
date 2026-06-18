// 📊 グラフ（Chart.js）の設定エリア
        // ===================================================
        
        // 1. localStorageから過去のスコア配列を読み込む（なければ空の配列）
        let scores = JSON.parse(localStorage.getItem('typingScores')) || []; //[]は空の配列の時にエラー落ちを防ぐために設置
        //localStorageにconstとかletをつけてはだめ

        // 🎯【追加】正解数の履歴配列も、同じように保存庫から読み込む！
        let correctCounts = JSON.parse(localStorage.getItem('typingCorrectCounts')) || [];

        // 🌟【動的化】データの数（scores.length）に合わせて、自動で ['1回目', '2回目'...] を作る
        let chartLabels = scores.map((score, index) => `${index + 1}回目`); //リロードしたときにこれまでのスコアを表示

        // 2. グラフを初期化して画面に表示する（ここで初めて「myChart」が誕生します！）
        const ctx = document.getElementById('scoreChart').getContext('2d'); //2dは2次元のグラフを意味している
        //右辺はグラフを表示する
        const myChart = new Chart(ctx, { //以下はグラフの設計図
            data: {
                labels: chartLabels, // 自動生成した横軸をセット
                //ライブラリをインポートした時点で宣言されているので、ここでは宣言をしてはならない
                datasets: [{ //datasetsという名前は変えてはいけない
                    type: 'line', // 折れ線グラフ
                    label: '正確率 (%)',
                    data: scores,       // localStorageから読み込んだデータをセット
                    borderColor: '#4fc3f7', // ダークモードに映える水色
                    backgroundColor: 'rgba(79, 195, 247, 0.1)',
                    tension: 0.1,       // 線の少しのカーブ
                    borderWidth: 2, //グラフはjsの方で色とかを設定する
                    yAxisID: 'y', // 🌟左側の縦軸（y）を使う、今回は縦軸の値の識別に使う
                    order: 1 // 折れ線を手前に表示
                },
                {
                    // 🌟2本目：正解数の棒グラフ（新しく追加！）
                    type: 'bar', // 棒グラフに指定
                    label: '正解数 (回)',
                    data: correctCounts, // 🌟ここに正解数の配列をセットする
                    backgroundColor: 'rgba(102, 187, 106, 0.5)', // 綺麗な薄緑色
                    borderColor: '#66bb6a',
                    borderWidth: 1,
                    yAxisID: 'y1', // 🌟右側に新しく作る縦軸（y1）を使う
                    order: 2 // 棒グラフを奥に表示
                }]
            },
            options: {
                responsive: true, //ブラウザのサイズが変わってもグラフの大きさが自動で変化
                scales: {
                    // 左側の縦軸（正確率）
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        min: 0,   // 縦軸の最小値
                        max: 100,  // 縦軸の最大値（正確率は100%がMAXなので固定すると綺麗です）
                        title: { display: false } // HTML側で外出し表示するためOFF
                    },
                    
                    // 🌟右側の縦軸（正解数用を新しく追加！）
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        min: 0, // 最小値は0回
                        // maxはあえて固定せず、スコアが伸びたら自動で上限が伸びるようにするのがオススメです！
                        title: { display: false }, // HTML側で外出し表示するためOFF
                        grid: {
                            drawOnChartArea: false, // グリッド線が重なって見づらくなるのを防ぐ
                        }
                    }
                }
            }
        });


// 🎮 ゲームの変数設定エリア
        // ===================================================
        let wordIndex = 0;
        let missCount = 0;
        let timeLeft = 30;
        let timerId = null;

        let lastWordIndex = -1;

        // 状態管理用の箱
        let inputBuffer = "";      
        let confirmedKanji = "";   
        let correctCount = 0;      // 今のお題の中で進んだ文字数
        
        // 🎯【新設】ゲーム開始からの「通算の正しい入力数」を裏で確実に数える箱
        let globalCorrectCount = 0;

        let currentQuestion; //initNextWord()の中にcurrentQuestion = questions[randomIndex];があるから値を代入することができる
        let activeRomaji = "";

        // 🔄 【新設】ゲーム全体を最初からやり直すリセット処理
        // ===================================================
        function init() {
            // 1. 動いているタイマーを完全に止めて30秒に戻す
            clearInterval(timerId);
            timerId = null; // これをnullにしないと次回スタートできなくなる
            timeLeft = 30;
            document.getElementById('time-left').textContent = timeLeft; // 30に上書き

            // 2. スコア関連のデータをすべて0（初期値）に戻す
            missCount = 0;
            globalCorrectCount = 0;
            
            // 3. HTMLの表示もすべて0に塗り替える
            document.getElementById('correct-count').textContent = '0';
            document.getElementById('miss-count').textContent = '0';
            document.getElementById('accuracy').textContent = '0.0'; // 小数点表示に合わせて初期化

            // 4. お題の履歴やインデックス、入力中のバッファをクリア
            wordIndex = 0;
            lastWordIndex = -1;
            inputBuffer = "";      
            confirmedKanji = "";   
            correctCount = 0;      

            // 5. 新しい最初のお題を選び直して、画面をスタート前の表示に戻す
            initNextWord();
            
            // お題表示部分を「スペースキーでスタート！」のような初期メッセージにしたい場合はここを上書き
            document.getElementById('type-display').innerHTML = 
                `<div style="display: flex; flex-direction: column; align-items: center; width: 100%;">` +
                    `<div style="font-size: 2.2rem; color: #aaa; margin-bottom: 10px;">Escキーでリセットされました</div>` +
                    `<div style="font-size: 3.5rem; min-height: 4.5rem; display: flex; align-items: center; justify-content: center; color: #4fc3f7;">` +
                        `何かキーを押してスタート！` + 
                    `</div>` +
                `</div>`;
        }

        //お題の更新
        function initNextWord() {
            let randomIndex = lastWordIndex;

            while (randomIndex === lastWordIndex) { //新しいお題を出すたびに実行される
                randomIndex = Math.floor(Math.random() * questions.length);
            }

            lastWordIndex = randomIndex;
            currentQuestion = questions[randomIndex];

            if (Array.isArray(currentQuestion.romaji)) { //りんごのように、ringoとrinngoという2つのパターンを持つ単語を判定
                activeRomaji = currentQuestion.romaji[0];
            } else { //めろんのように、1つのパターンしか持たない単語を判定
                activeRomaji = currentQuestion.romaji;
            }
            correctCount = 0;
            inputBuffer = "";
            confirmedKanji = "";
        }

        //画面に表示する内容を変更
        function updateDisplay() {
            if (timeLeft === 0) {
                document.getElementById('type-display').textContent = "タイムアップ！"; //.textContentはHTMLで表示される部分に対して、上書きしたり内容を取得する機能
                return;
            }
            
// 🌟 タイマーが動いていない（スタート前）ときは全て「空っぽ」にする
    let japaneseTarget = (timerId === null) ? "" : currentQuestion.kanji;
    let typedRomaji = (timerId === null) ? "" : (confirmedKanji + inputBuffer);

            // 🌟【新設】スタート待ち状態（timerIdがnull）の時だけ案内文を作る
    let startGuide = "";
    if (timerId === null) {
        document.getElementById('type-display').innerHTML = `
                    <div style="font-size: 1.6rem; color: #ffb300; margin-top: 20px; font-weight: bold; text-align: center; animation: blink 1.2s infinite;">
                        【 スペースキーを押してスタート！ 】
                    </div>
                `;
                return;
    }

            // ③ ボックスのサイズを完全固定するレイアウトに組み立て！
            document.getElementById('type-display').innerHTML = 
                `<div style="display: flex; flex-direction: column; align-items: center; width: 100%;">` +
                    // 上段：お題の日本語
                    `<div style="font-size: 2.2rem; color: #4fc3f7; margin-bottom: 10px;">${japaneseTarget}</div>` +
                    // 下段：【対策】文字があってもなくても、常に高さ「4.5rem分」の座席をガチッと固定！
                    `<div style="font-size: 3.5rem; min-height: 4.5rem; display: flex; align-items: center; justify-content: center;">` +
                        `<span class="typed">${typedRomaji}</span>` +
                    `</div>` +
                `</div>`;
        }


        function startTimer() {
            timerId = setInterval(() => {
                timeLeft--;
                document.getElementById('time-left').textContent = timeLeft;
                if (timeLeft === 0) {
                    clearInterval(timerId);
                    updateDisplay();

                    // 🌟【追加】ゲーム終了時にスコアを保存してグラフを更新する処理
                    // 今回の正確率を計算（1回もタイプしてない時のエラー防止に、合計が0より大きい時だけ計算）
                    let finalAccuracy = 0;
                    if (globalCorrectCount + missCount > 0) {
                        // 小数点第一位までの数値にする
                        finalAccuracy = parseFloat((globalCorrectCount / (globalCorrectCount + missCount) * 100).toFixed(1));
                    }

                    // 配列に今回のスコアを追加して、localStorageに保存
                    scores.push(finalAccuracy); //配列の最後に新しいデータを追加
                    localStorage.setItem('typingScores', JSON.stringify(scores)); //JSON.stringify(scores)で配列を文字列に変換
                    //setItemで文字列をtypingScoresという保管庫の箱に上書き保存する、これによりブラウザを閉じてもデータは保持される

                    correctCounts.push(globalCorrectCount);
                    localStorage.setItem('typingCorrectCounts', JSON.stringify(correctCounts));

                    myChart.data.datasets[1].data = correctCounts;

                    // グラフの横軸とデータを最新状態に更新して、再描画！
                    myChart.data.labels = scores.map((score, index) => `${index + 1}回目`); //scores.map((score, index)はscoreの値とそれに対応するインデックス番号を取り出す
                    //左辺に何回目かという情報を代入している
                    //mapは配列の中身を順番に全て取り出す
                    //左辺に配列を代入している
                    //新たにプレイしたときのスコアを追加して、再度グラフを表示
                    myChart.data.datasets[0].data = scores; //追加するスコアは1本目の線の延長線上にあるから、ここでは1本の線を示す0が[]内にある
                    //これまでのデータの配列をもとに折れ線グラフを作る
                    myChart.update();
                }
            }, 1000);
        }