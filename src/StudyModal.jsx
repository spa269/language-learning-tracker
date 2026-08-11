import {useState} from 'react';

function StudyModal({date, records, onSave,onClose}){ //onSave : saveRecords함수가 들어온다 
    console.log("records prop:", records);
    //여기서 onSave == saveRecords(App.jsx)
    const[language, setLanguage] = useState(null);
    const[minutes, setMinutes] = useState(0);
    const[hours, setHours] = useState(0);
    const[word, setWord] = useState("");
    const[meaning, setMeaning] = useState("");
    const[words, setWords] = useState([]);

    function handleSave(){ //save버튼을 눌렀을떄 실행될 함수 
        console.log("BUTTON CLICKED");
        const totalMinutes = Number(hours)*60+Number(minutes);
        const newRecord = {language:language, time:totalMinutes, words:words};
        //새로운 공부Object를 하나 만들어서 onSave로 넣은거임 

        //새로운 공부 객체를 만듬 , input값은 기본적으로 문자열이라 Number()로 감싸줌
        console.log(newRecord);
        onSave(date, newRecord);

        //App으로 데이터를 내보내는 부분 
        //이 날짜에 내가 저장한 {language:, time:}저장해줘! 하고 보내는것 
        
    }


    function addWord(){
        if(!language){
            alert("Please select a language first!");
            return ;
        }

        setWords([
            ...words,
            {
                language:language,
                word:word,
                meaning:meaning
            }
        ]);
        //clear the input box
        setWord("");
        setMeaning("");
    }
// [
//     {
//         language: "French",
//         word: "Bonjour",
//         meaning: "Hello"
//     },
//     {
//         language: "French",
//         word: "Merci",
//         meaning: "Thank you"
//     },
//     {
//         language: "Chinese",
//         word: "你好",
//         meaning: "Hello"
//     }
// ]


        
    //이 리턴이 화면에 무엇을 보여줄지 반환!
    return(
        //모달 전체 박스 하나 만든거임 
        <div className = "modal-overlay">
            <div className = "modal"> 
                <h2 className = "modal-date">{date}</h2>
                <button className = "close-button" onClick = {onClose}>
                    X
                </button>
                <div className = "modal-content-row">
                    <div className = "saved-records">
                        <h3>📚Study Records</h3>
                        {records.map((record, index) => (
                        <div key={index}>
                            {record.language} - {record.time} min
                        </div>
                    ))}
                    </div>

                    <div className="language-options">
                        <h3>Select a language that you learned today!</h3>
                        <label>
                            <input
                            type="radio"
                            value="Chinese"
                            checked={language === "Chinese"}
                            onChange={(e)=>setLanguage(e.target.value)}
                            />
                            🇨🇳Chinese
                        </label>

                        <label>
                            <input
                            type="radio"
                            value="French"
                            checked={language === "French"}
                            onChange={(e)=>setLanguage(e.target.value)}
                            />
                            🇫🇷French
                        </label>

                        <label>
                            <input
                            type="radio"
                            value="Korean"
                            checked={language === "Korean"}
                            onChange={(e)=>setLanguage(e.target.value)}
                            />
                            🇰🇷Korean
                        </label>

                        <label>
                            <input
                            type="radio"
                            value="English"
                            checked={language === "English"}
                            onChange={(e)=>setLanguage(e.target.value)}
                            />
                            🇺🇸English
                        </label>

                        <label>
                            <input
                            type="radio"
                            value="Japanese"
                            checked={language === "Japanese"}
                            onChange={(e)=>setLanguage(e.target.value)}
                            />
                            🇯🇵Japanese
                        </label>
                        </div>
                    </div>
                
                <h3>How long did you study?</h3>
                    <div className="time-input">
                        <input //숫자입력창
                            type = "number"
                            min = '0' //minimum value 
                            value={hours}
                            onChange = {(e)=>setHours(e.target.value)}
                        />
                        <span>h</span>

                        <input
                            type = "number"
                            min='0'
                            max='59'
                            value={minutes}
                            onChange = {(e)=>setMinutes(e.target.value)}
                        />
                        <span>m</span>
                    </div>

                <h3>Top 5 words that you learned today!</h3>
                <div className = "words-content">
                    <div className = "word-input-section">
                        <div className = "word-input">
                            <input
                                type="text"
                                value={word}
                                onChange = {(e)=>setWord(e.target.value)}
                            />
                        </div>
                        <span>word</span>

                        <div className = "meaning-input">
                            <input
                                type="text"
                                value={meaning}
                                onChange = {(e)=>setMeaning(e.target.value)}
                            />
                        </div>
                        <span>meaning</span>
                    </div>

                    <div className ="word-save-center">
                        <button className="word-save-button" onClick = {addWord}>
                            Add Word
                        </button>
                    </div>

                    <div className = "saved-words">
                        <h4>{language}</h4>
                        {words.map((item)=>
                            <div className = "word-row">
                                <span>{item.word}</span>
                                
                                <span>{item.meaning}</span>
                            </div>
                        )}
                    </div>

                </div>

                <button className = "save-button" onClick = {handleSave}>
                    Save
                </button>
            </div>
        </div>
    )
}

export default StudyModal;
