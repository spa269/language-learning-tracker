import {useState} from 'react';
import WordEntryModal from './WordEntryModal';

function StudyModal({date, records, onSave, onUpdateRecord, onDeleteRecord, onClose, isSaving = false}){
    //여기서 onSave == saveRecords(App.jsx)
    const[language, setLanguage] = useState(null);
    const[minutes, setMinutes] = useState(0);
    const[hours, setHours] = useState(0);
    const[words, setWords] = useState([]);
    const [formError, setFormError] = useState("");
    const [editingRecordId, setEditingRecordId] = useState(null);
    const [showWordEntry, setShowWordEntry] = useState(false);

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
        const recordData = {language, time:totalMinutes, words};
        if(editingRecordId){
            onUpdateRecord(editingRecordId, recordData);
        } else {
            onSave(date, recordData);
        }
    }

    function startEditingRecord(record){
        setEditingRecordId(record.id);
        setLanguage(record.language);
        setHours(Math.floor(record.time / 60));
        setMinutes(record.time % 60);
        setWords(record.words || []);
        setFormError("");
    }

    async function deleteEditingRecord(){
        if(!editingRecordId) return;
        if(!window.confirm("Delete this study record? This cannot be undone.")) return;
        await onDeleteRecord(editingRecordId);
    }

    if(showWordEntry){
        return (
            <WordEntryModal
                language={language}
                words={words}
                onChangeWords={setWords}
                onClose={() => setShowWordEntry(false)}
            />
        );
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
                        <div className="record-list-item" key={record.id || index}>
                            {record.language} - {record.time} min
                            <button type="button" onClick={() => startEditingRecord(record)}>Edit record</button>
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

                <section className="word-entry-launch">
                    <h3>Vocabulary</h3>
                    <p>{words.length} of 5 words added</p>
                    <button type="button" className="word-save-button" onClick={() => setShowWordEntry(true)}>
                        {words.length ? "Manage words" : "Add vocabulary"}
                    </button>
                </section>

                {formError && <p className="form-error" role="alert">{formError}</p>}
                {editingRecordId && <button className="delete-record-button" onClick={deleteEditingRecord} disabled={isSaving}>Delete record</button>}
                <button className = "save-button" onClick = {handleSave} disabled={isSaving}>
                    {isSaving ? "Saving..." : editingRecordId ? "Save changes" : "Save"}
                </button>
            </div>
        </div>
    )
}

export default StudyModal;
