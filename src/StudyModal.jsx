import {useState} from 'react';

function StudyModal({date, records, onSave, onClose, isSaving = false}){
    //여기서 onSave == saveRecords(App.jsx)
    const[language, setLanguage] = useState(null);
    const[minutes, setMinutes] = useState(0);
    const[hours, setHours] = useState(0);
    const[word, setWord] = useState("");
    const[meaning, setMeaning] = useState("");
    const[words, setWords] = useState([]);
    const [formError, setFormError] = useState("");

    function handleSave(){
        if(!language){
            setFormError("Please select a language.");
            return;
        }
        const hourValue = Number(hours);
        const minuteValue = Number(minutes);
        if(!Number.isInteger(hourValue) || hourValue < 0 || !Number.isInteger(minuteValue) || minuteValue < 0 || minuteValue > 59){
            setFormError("Enter a valid study time. Minutes must be between 0 and 59.");
            return;
        }
        const totalMinutes = hourValue * 60 + minuteValue;
        if(totalMinutes <= 0){
            setFormError("Study time must be at least one minute.");
            return;
        }
        setFormError("");
        onSave(date, {language, time:totalMinutes, words});
    }


    function addWord(){
        if(!language){
            setFormError("Please select a language before adding a word.");
            return ;
        }
        if(!word.trim() || !meaning.trim()){
            setFormError("Enter both a word and its meaning.");
            return;
        }
        if(words.length >= 5){
            setFormError("You can add up to five words per study session.");
            return;
        }

        setWords((currentWords) => [
            ...currentWords,
            {
                language:language,
                word:word.trim(),
                meaning:meaning.trim()
            }
        ]);
        setFormError("");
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
                <button className = "close-button" onClick = {onClose} aria-label="Close study record">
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
                            min = '0'
                            step="1"
                            aria-label="Study hours"
                            value={hours}
                            onChange = {(e)=>setHours(e.target.value)}
                        />
                        <span>h</span>

                        <input
                            type = "number"
                            min='0'
                            max='59'
                            step="1"
                            aria-label="Study minutes"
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
                                aria-label="Word"
                                value={word}
                                onChange = {(e)=>setWord(e.target.value)}
                            />
                        </div>
                        <span>word</span>

                        <div className = "meaning-input">
                            <input
                                type="text"
                                aria-label="Meaning"
                                value={meaning}
                                onChange = {(e)=>setMeaning(e.target.value)}
                            />
                        </div>
                        <span>meaning</span>
                    </div>

                    <div className ="word-save-center">
                        <button className="word-save-button" onClick = {addWord} disabled={words.length >= 5}>
                            Add Word
                        </button>
                    </div>

                    <div className = "saved-words">
                        <h4>{language}</h4>
                        {words.map((item, index)=>
                            <div className = "word-row" key={`${item.word}-${index}`}>
                                <span>{item.word}</span>
                                
                                <span>{item.meaning}</span>
                            </div>
                        )}
                    </div>

                </div>

                {formError && <p className="form-error" role="alert">{formError}</p>}
                <button className = "save-button" onClick = {handleSave} disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save"}
                </button>
            </div>
        </div>
    )
}

export default StudyModal;
