// 出題される単語リスト
        const questions = [
            { kanji: "りんご", romaji: ["ringo", "rinngo"]}, 
            { kanji: "すいか", romaji: "suika" },
            { kanji: "みかん", romaji: "mikann" }, // nn に固定
            { kanji: "めろん", romaji: "meronn" }, // nn に固定
            { kanji: "ばなな", romaji: "banana" },
            { kanji: "もも", romaji: "momo"},
            { kanji: "らーめん", romaji: "ra-menn"}
        ];

// ローマ字 ➔ ひらがな変換辞書
        const romajiDict = {
            "a":"あ","i":"い","u":"う","e":"え","o":"お",
            "ka":"か","ki":"き","ku":"く","ke":"け","ko":"こ",
            "sa":"さ","si":"し","su":"す","se":"せ","so":"そ",
            "ma":"ま","mi":"み","mu":"む","me":"め","mo":"も",
            "ra":"ら","ri":"り","ru":"る","re":"れ","ro":"ろ",
            "ba":"ば","bi":"び","bu":"ぶ","be":"べ","bo":"ぼ",
            "na":"な","ni":"に","nu":"ぬ","ne":"ね","no":"の",
            "ra":"ら","ri":"り","ru":"る","re":"れ","ro":"ろ",
            "nn":"ん"
        };